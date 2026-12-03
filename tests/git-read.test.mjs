import assert from "node:assert/strict";
import test from "node:test";
import activate, { truncateGitOutput, validateGitReadArgs } from "../pi/extensions/git-read.ts";

test("validateGitReadArgs allows safe read-only subcommands and rejects write or helper flags", () => {
	assert.deepEqual(validateGitReadArgs("log", ["-n", "5", "--oneline"]), {
		ok: true,
		subcommand: "log",
		args: ["-n", "5", "--oneline"],
	});
	assert.deepEqual(validateGitReadArgs("diff", ["HEAD~1", "--", "--output=allowed-as-pathspec"]), {
		ok: true,
		subcommand: "diff",
		args: ["HEAD~1", "--", "--output=allowed-as-pathspec"],
	});

	for (const bad of ["commit", "checkout", "push", "reset", "config", "clean"]) {
		const res = validateGitReadArgs(bad, []);
		assert.equal(res.ok, false);
	}

	for (const badArg of ["-o", "-opatch.txt", "--output", "--output=/tmp/x", "--ext-diff", "--textconv", "--exec=sh"]) {
		const res = validateGitReadArgs("diff", [badArg]);
		assert.equal(res.ok, false, `expected ${badArg} to be rejected`);
	}
});

test("git_read registers as defaultActive: false, executes read-only git, and is idempotent", async () => {
	const registered = [];
	const mockPi = {
		getAllTools: () => registered,
		registerTool: (tool) => registered.push(tool),
	};

	activate(mockPi);
	activate(mockPi);
	assert.equal(registered.length, 1);

	const tool = registered[0];
	assert.equal(tool.name, "git_read");
	assert.equal(tool.defaultActive, false);

	const okResult = await tool.execute("call-1", { subcommand: "rev-parse", args: ["--is-inside-work-tree"] }, undefined, undefined, {
		cwd: process.cwd(),
	});
	assert.equal(okResult.isError, undefined);
	assert.match(okResult.content[0].text, /true/);

	const blocked = await tool.execute("call-2", { subcommand: "diff", args: ["--output=/tmp/nope"] }, undefined, undefined, {
		cwd: process.cwd(),
	});
	assert.equal(blocked.isError, true);
	assert.match(blocked.content[0].text, /Disallowed flag/);
});

test("truncateGitOutput bounds line count and byte length", () => {
	const manyLines = Array.from({ length: 2100 }, (_, i) => `line ${i}`).join("\n");
	const res = truncateGitOutput(manyLines);
	assert.equal(res.truncated, true);
	assert.match(res.text, /Output truncated/);
});
