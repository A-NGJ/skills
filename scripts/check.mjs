#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_AUTHORED_BYTES = 20_000;
const RETIRED_SKILL_PATTERN =
	/\b(?:grill-with-research|grill-me|wayfinding|wayfinder|to-tickets|feynman-explain)\b/;
const HARNESS_LOCKED_SKILL_CALL = /\bCall the Skill tool\b/i;

const errors = [];
function fail(message) {
	errors.push(message);
}

function walkFiles(dir, predicate = () => true) {
	const out = [];
	if (!fs.existsSync(dir)) return out;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "local") continue;
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			out.push(...walkFiles(full, predicate));
		} else if (entry.isFile() && predicate(full)) {
			out.push(full);
		}
	}
	return out;
}

function splitFrontmatter(content) {
	const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(content);
	if (!match) return null;
	return { frontmatter: match[1], body: match[2] };
}

function parseScalarFrontmatter(frontmatter) {
	const map = new Map();
	for (const line of frontmatter.split(/\r?\n/)) {
		const m = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line);
		if (!m) continue;
		let value = m[2].trim();
		if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
			value = value.slice(1, -1);
		}
		map.set(m[1], value);
	}
	return map;
}

function slugifyHeading(heading) {
	return heading
		.trim()
		.toLowerCase()
		.replace(/`/g, "")
		.replace(/[^\w\s-]/g, "")
		.replace(/\s+/g, "-");
}

function collectAnchors(markdown) {
	const anchors = new Set();
	const stripped = markdown.replace(/```[\s\S]*?```/g, "");
	for (const line of stripped.split(/\r?\n/)) {
		const m = /^#{1,6}\s+(.+)$/.exec(line);
		if (m) anchors.add(slugifyHeading(m[1]));
	}
	for (const m of stripped.matchAll(/\b(?:id|name)=["']([^"']+)["']/g)) {
		anchors.add(m[1].toLowerCase());
	}
	return anchors;
}

function stripFencedCode(markdown) {
	return markdown.replace(/```[\s\S]*?```/g, "");
}

// 1. Validate package.json Pi manifest paths
const pkgPath = path.join(ROOT, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const piManifestPaths = [
	...(pkg.pi?.extensions ?? []),
	...(pkg.pi?.skills ?? []),
	...(pkg.pi?.subagents?.agents ?? []),
];
for (const rel of piManifestPaths) {
	const target = path.resolve(ROOT, rel);
	if (!fs.existsSync(target)) {
		fail(`package.json pi path does not exist: ${rel}`);
	}
}

// 2. Validate skills frontmatter. Start with the declared upstream companions.
const skillNames = new Set(["grilling", "domain-modeling", "prototype", "grill-with-docs"]);
for (const group of ["engineering", "productivity", "in-progress"]) {
	const groupDir = path.join(ROOT, "skills", group);
	if (!fs.existsSync(groupDir)) continue;
	for (const entry of fs.readdirSync(groupDir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const skillFile = path.join(groupDir, entry.name, "SKILL.md");
		if (!fs.existsSync(skillFile)) {
			fail(`Missing SKILL.md in skills/${group}/${entry.name}`);
			continue;
		}
		const content = fs.readFileSync(skillFile, "utf8");
		const parsed = splitFrontmatter(content);
		if (!parsed) {
			fail(`Missing YAML frontmatter in ${path.relative(ROOT, skillFile)}`);
			continue;
		}
		const fields = parseScalarFrontmatter(parsed.frontmatter);
		if (fields.get("name") !== entry.name) {
			fail(
				`Skill frontmatter name "${fields.get("name") ?? ""}" does not match directory "${entry.name}" in ${path.relative(ROOT, skillFile)}`,
			);
		}
		if (!fields.get("description")) {
			fail(`Missing description in ${path.relative(ROOT, skillFile)}`);
		}
		if (skillNames.has(entry.name)) fail(`Duplicate skill name: ${entry.name}`);
		skillNames.add(entry.name);
	}
}

// 3. Validate agent profile parity across claude-code, opencode, and pi
const agentHarnessDirs = ["claude-code/agents", "opencode/agents", "pi/agents"];
const agentBodiesByHarness = new Map();
for (const relDir of agentHarnessDirs) {
	const dir = path.join(ROOT, relDir);
	const files = fs
		.readdirSync(dir)
		.filter((f) => f.endsWith(".md"))
		.sort();
	const bodies = new Map();
	for (const file of files) {
		const full = path.join(dir, file);
		const parsed = splitFrontmatter(fs.readFileSync(full, "utf8"));
		if (!parsed) {
			fail(`Missing frontmatter in ${relDir}/${file}`);
			continue;
		}
		bodies.set(file, parsed.body.trim());
	}
	agentBodiesByHarness.set(relDir, bodies);
}

const baselineHarness = agentHarnessDirs[0];
const baselineBodies = agentBodiesByHarness.get(baselineHarness);
for (const relDir of agentHarnessDirs.slice(1)) {
	const bodies = agentBodiesByHarness.get(relDir);
	const baseKeys = [...baselineBodies.keys()].join(", ");
	const curKeys = [...bodies.keys()].join(", ");
	if (baseKeys !== curKeys) {
		fail(`Agent profile set mismatch between ${baselineHarness} (${baseKeys}) and ${relDir} (${curKeys})`);
		continue;
	}
	for (const [file, baseBody] of baselineBodies.entries()) {
		if (bodies.get(file) !== baseBody) {
			fail(`Role instruction drift in ${file} between ${baselineHarness} and ${relDir}`);
		}
	}
}

// 4. Validate Markdown links, retired names, harness-locked calls, and 20KB size budget
const authoredFiles = walkFiles(ROOT, (file) => /\.(?:md|ts|mjs|js|json|ya?ml)$/.test(file));
const anchorCache = new Map();

for (const file of authoredFiles) {
	const rel = path.relative(ROOT, file);
	if (rel.startsWith("LICENSES/")) continue;
	const stat = fs.statSync(file);
	if (stat.size > MAX_AUTHORED_BYTES) {
		fail(`${rel} exceeds ${MAX_AUTHORED_BYTES} bytes (${stat.size} bytes)`);
	}

	const content = fs.readFileSync(file, "utf8");
	if (rel !== "scripts/check.mjs") {
		if (HARNESS_LOCKED_SKILL_CALL.test(content)) {
			fail(`${rel} contains harness-specific "Call the Skill tool" instruction`);
		}
		if (RETIRED_SKILL_PATTERN.test(content)) {
			fail(`${rel} references a retired skill name (${content.match(RETIRED_SKILL_PATTERN)[0]})`);
		}
	}

	if (!file.endsWith(".md")) continue;
	const stripped = stripFencedCode(content);
	for (const [, name] of stripped.matchAll(/\bload (?:the )?`([a-z][a-z0-9-]*)`/gi)) {
		if (!skillNames.has(name)) fail(`${rel}: loads unknown skill "${name}"`);
	}
	const linkRegex = /\[[^\]]*]\(([^)]+)\)/g;
	for (const match of stripped.matchAll(linkRegex)) {
		const rawTarget = match[1].trim().replace(/^<|>$/g, "");
		if (
			!rawTarget ||
			rawTarget.startsWith("http://") ||
			rawTarget.startsWith("https://") ||
			rawTarget.startsWith("mailto:")
		) {
			continue;
		}
		const [filePart, anchorPart] = rawTarget.split("#");
		const targetFile = filePart ? path.resolve(path.dirname(file), filePart) : file;
		if (!fs.existsSync(targetFile)) {
			fail(`${rel}: broken link target "${rawTarget}"`);
			continue;
		}
		if (anchorPart && targetFile.endsWith(".md")) {
			if (!anchorCache.has(targetFile)) {
				anchorCache.set(targetFile, collectAnchors(fs.readFileSync(targetFile, "utf8")));
			}
			const anchors = anchorCache.get(targetFile);
			if (!anchors.has(anchorPart.toLowerCase())) {
				fail(`${rel}: broken heading anchor "#${anchorPart}" in "${rawTarget}"`);
			}
		}
	}
}

if (errors.length > 0) {
	console.error(`skills check failed with ${errors.length} issue(s):`);
	for (const err of errors) {
		console.error(`  - ${err}`);
	}
	process.exit(1);
}

console.log(`OK: validated skills frontmatter, links, agent parity, and size budgets (${authoredFiles.length} files).`);
