import { execFile } from "node:child_process";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export const ALLOWED_SUBCOMMANDS = [
	"status",
	"log",
	"show",
	"blame",
	"diff",
	"rev-parse",
	"ls-files",
] as const;

export type GitReadSubcommand = (typeof ALLOWED_SUBCOMMANDS)[number];

const ALLOWED_SET = new Set<string>(ALLOWED_SUBCOMMANDS);
const BLOCKED_EXACT_FLAGS = new Set(["-o", "--output", "--ext-diff", "--textconv", "--exec"]);
const BLOCKED_PREFIX_FLAGS = ["--output=", "--exec=", "--upload-pack="];
const MAX_LINES = 2000;
const MAX_BYTES = 50 * 1024;
const DEFAULT_TIMEOUT_MS = 30_000;

export function validateGitReadArgs(
	subcommand: unknown,
	args: unknown = [],
): { ok: true; subcommand: GitReadSubcommand; args: string[] } | { ok: false; error: string } {
	if (typeof subcommand !== "string" || !ALLOWED_SET.has(subcommand)) {
		return {
			ok: false,
			error: `Unsupported git_read subcommand "${String(subcommand)}". Allowed: ${ALLOWED_SUBCOMMANDS.join(", ")}.`,
		};
	}
	if (!Array.isArray(args) || args.some((arg) => typeof arg !== "string")) {
		return { ok: false, error: "git_read args must be an array of strings." };
	}

	let afterDoubleDash = false;
	for (const arg of args) {
		if (arg === "--") {
			afterDoubleDash = true;
			continue;
		}
		if (afterDoubleDash) continue;
		if (
			BLOCKED_EXACT_FLAGS.has(arg) ||
			BLOCKED_PREFIX_FLAGS.some((prefix) => arg.startsWith(prefix)) ||
			(arg.startsWith("-o") && arg.length > 2)
		) {
			return { ok: false, error: `Disallowed flag "${arg}" in git_read.` };
		}
	}

	return { ok: true, subcommand: subcommand as GitReadSubcommand, args };
}

export function truncateGitOutput(text: string): { text: string; truncated: boolean } {
	const lines = text.split("\n");
	let truncated = false;
	let outLines = lines;
	if (outLines.length > MAX_LINES) {
		outLines = outLines.slice(0, MAX_LINES);
		truncated = true;
	}
	let out = outLines.join("\n");
	if (Buffer.byteLength(out, "utf8") > MAX_BYTES) {
		out = Buffer.from(out, "utf8").subarray(0, MAX_BYTES).toString("utf8");
		truncated = true;
	}
	if (truncated) {
		out = `${out}\n\n[Output truncated to ${MAX_LINES} lines / 50KB. Narrow the git_read range or pathspecs.]`;
	}
	return { text: out, truncated };
}

export function runGitRead(
	cwd: string,
	subcommand: GitReadSubcommand,
	args: string[],
	signal?: AbortSignal,
): Promise<{ stdout: string; stderr: string }> {
	return new Promise((resolve, reject) => {
		execFile(
			"git",
			["--no-pager", "--no-optional-locks", subcommand, ...args],
			{
				cwd,
				maxBuffer: 4 * 1024 * 1024,
				timeout: DEFAULT_TIMEOUT_MS,
				signal,
				env: {
					...process.env,
					GIT_OPTIONAL_LOCKS: "0",
					GIT_TERMINAL_PROMPT: "0",
					GIT_PAGER: "cat",
					GIT_EXTERNAL_DIFF: "",
				},
			},
			(error, stdout, stderr) => {
				if (error) {
					const detail = stderr?.trim() || error.message;
					reject(new Error(detail));
					return;
				}
				resolve({ stdout, stderr });
			},
		);
	});
}

export default function (pi: ExtensionAPI) {
	if (pi.getAllTools?.().some((tool) => tool.name === "git_read")) return;

	pi.registerTool({
		name: "git_read",
		label: "Git Read",
		description:
			"Run a read-only git command (status, log, show, blame, diff, rev-parse, or ls-files) in the current working directory without shell access.",
		defaultActive: false,
		annotations: { readOnlyHint: true },
		promptSnippet: "Inspect git status, history, commits, diffs, or blame read-only",
		promptGuidelines: [
			"Use git_read to inspect repository status, commit history, diffs, or blame when bash is unavailable.",
		],
		parameters: {
			type: "object",
			properties: {
				subcommand: {
					type: "string",
					enum: [...ALLOWED_SUBCOMMANDS],
					description: "Read-only git subcommand to execute.",
				},
				args: {
					type: "array",
					items: { type: "string" },
					description: 'Arguments passed directly to git without a shell (for example ["-n", "10", "--oneline"]).',
				},
			},
			required: ["subcommand"],
			additionalProperties: false,
		} as any,
		async execute(_toolCallId, params: any, signal, _onUpdate, ctx) {
			const validated = validateGitReadArgs(params?.subcommand, params?.args ?? []);
			if (!validated.ok) {
				return {
					content: [{ type: "text", text: validated.error }],
					details: { error: validated.error },
					isError: true,
				};
			}

			try {
				const { stdout, stderr } = await runGitRead(ctx.cwd, validated.subcommand, validated.args, signal);
				const combined = stdout || stderr || "(no output)";
				const { text, truncated } = truncateGitOutput(combined);
				return {
					content: [{ type: "text", text }],
					details: { subcommand: validated.subcommand, args: validated.args, truncated },
				};
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				return {
					content: [{ type: "text", text: `git ${validated.subcommand} failed: ${message}` }],
					details: { subcommand: validated.subcommand, args: validated.args, error: message },
					isError: true,
				};
			}
		},
	});
}
