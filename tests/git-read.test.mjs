import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import activate, { gitReadArgs } from "../pi/extensions/git-read.ts";

test("Git reads accept only fixed operations and treat file names as literal operands", () => {
	assert.throws(() => gitReadArgs({ operation: "commit" }));
	assert.throws(() => gitReadArgs({ operation: "show", revision: "--output=file" }));
	assert.throws(() => gitReadArgs({ operation: "diff" }));
	assert.throws(() => gitReadArgs({ operation: "blame", path: "../file" }));
	assert.deepEqual(gitReadArgs({ operation: "show", path: "--output=file" }).slice(-2), ["--", "--output=file"]);
});

test("all four operations read committed data without running a configured diff helper", async (t) => {
	const cwd = mkdtempSync(join(tmpdir(), "git-read-"));
	t.after(() => rmSync(cwd, { recursive: true, force: true }));
	const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
	git("init", "-q");
	const commit = (message) => git("-c", "user.name=Test", "-c", "user.email=test@example.test", "-c", "commit.gpgsign=false", "commit", "-qm", message);
	writeFileSync(join(cwd, ".gitattributes"), "file diff=custom\n");
	writeFileSync(join(cwd, "file"), "first\n");
	git("add", ".");
	commit("first commit");
	const base = git("rev-parse", "HEAD");
	writeFileSync(join(cwd, "file"), "second\n");
	git("add", "file");
	commit("second commit");
	git("config", "diff.custom.command", "false");
	git("config", "diff.custom.textconv", "false");
	let tool;
	activate({ registerTool: (definition) => { tool = definition; } });
	assert.equal(tool.defaultActive, false);
	const read = async (params) => (await tool.execute("test", params, undefined, undefined, { cwd })).content[0].text;
	assert.match(await read({ operation: "log" }), /second commit/);
	assert.match(await read({ operation: "show", path: "file" }), /\+second/);
	assert.match(await read({ operation: "diff", base }), /\+second/);
	assert.match(await read({ operation: "blame", path: "file" }), /second/);
});
