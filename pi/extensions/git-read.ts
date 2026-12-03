import { execFile } from "node:child_process";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

type Query = { operation?: string; revision?: string; base?: string; path?: string; limit?: number };
const revisionPattern = /^(?:HEAD|[a-f0-9]{7,64}|refs\/(?:heads|tags|remotes)\/[\w./-]+)$/;

export function gitReadArgs({ operation, revision = "HEAD", base, path, limit = 20 }: Query): string[] {
	if (!revisionPattern.test(revision) || (base !== undefined && !revisionPattern.test(base))) {
		throw new Error("Use HEAD, a commit hash, or a full ref (refs/heads/…, refs/tags/…, refs/remotes/…).");
	}
	if (path !== undefined && (!path || path.split("/").some((part) => !part || part === "." || part === ".."))) {
		throw new Error("Use a literal repository path without leading /, . or .. components.");
	}
	if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Limit must be 1–100.");
	const paths = path === undefined ? [] : [path];
	const commit = `${revision}^{commit}`;
	const safeDiff = ["--no-ext-diff", "--no-textconv", "--ignore-submodules=all"];
	switch (operation) {
		case "log": return ["log", "--no-show-signature", "--no-notes", "--format=%H %s", `--max-count=${limit}`, commit, "--", ...paths];
		case "show": return ["show", "--no-show-signature", "--no-notes", ...safeDiff, commit, "--", ...paths];
		case "diff":
			if (!base) throw new Error("Diff requires a base commit or ref.");
			return ["diff", ...safeDiff, `${base}^{commit}`, commit, "--", ...paths];
		case "blame":
			if (!path) throw new Error("Blame requires a file path.");
			return ["blame", "--no-textconv", "--no-progress", commit, "--", path];
		default: throw new Error("Use log, show, diff, or blame.");
	}
}

export default function (pi: ExtensionAPI) {
	pi.registerTool({
		name: "git_read",
		label: "Git Read",
		description: "Inspect committed Git history in this repository without a shell. Use log to find hashes, show for a commit and its patch, diff between commits, or blame for a committed file.",
		defaultActive: false,
		annotations: { readOnlyHint: true },
		parameters: {
			type: "object",
			properties: {
				operation: { type: "string", enum: ["log", "show", "diff", "blame"] },
				revision: { type: "string", description: "HEAD (default), commit hash, or full ref such as refs/heads/main" },
				base: { type: "string", description: "Base commit or full ref (required for diff)" },
				path: { type: "string", description: "Literal repository path; required for blame" },
				limit: { type: "integer", minimum: 1, maximum: 100, description: "Maximum commits for log; defaults to 20" },
			},
			required: ["operation"],
			additionalProperties: false,
		} as const,
		async execute(_id, params, signal, _update, ctx) {
			const args = gitReadArgs(params as Query);
			const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
			const { stdout, stderr } = await new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
				execFile("git", ["--no-pager", "--no-optional-locks", "--literal-pathspecs", "-c", "core.fsmonitor=false", ...args], {
					cwd: ctx.cwd,
					signal,
					timeout: 15_000,
					maxBuffer: 256 * 1024,
					env: { ...env, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "", GIT_TERMINAL_PROMPT: "0" },
				}, (error, stdout, stderr) => {
					if (error) reject(new Error(stderr.trim().slice(0, 4000) || `Git read failed (${error.code ?? error.name}); narrow the request.`));
					else resolve({ stdout, stderr });
				});
			});
			const output = Buffer.from(stdout || stderr || "(no output)");
			const limit = 32 * 1024;
			const text = output.subarray(0, limit).toString() + (output.length > limit ? "\n[Output truncated; narrow the request.]" : "");
			return { content: [{ type: "text", text }], details: {} };
		},
	});
}
