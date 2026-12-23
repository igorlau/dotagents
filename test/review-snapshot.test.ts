import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, test } from "node:test";
import { git, sandbox, write, type Sandbox } from "./helpers.ts";

const REFERENCE = fileURLToPath(new URL("../skills/code-review/references/follow-up-review.md", import.meta.url));
const SNAPSHOT = fs.readFileSync(REFERENCE, "utf8").match(/## Snapshot[\s\S]*?```bash\n([\s\S]*?)```/)![1];

let box: Sandbox;
beforeEach(() => (box = sandbox()));
afterEach(() => box.cleanup());

test("the review snapshot holds ignored tracked files and untracked files, and keeps the index", () => {
  const repo = box.repo({ ".gitignore": "*.env\n" });
  write(`${repo}/tracked.env`, "before\n");
  git(repo, ["add", "--force", "tracked.env"]);
  const tree = () => spawnSync("sh", ["-c", SNAPSHOT], { cwd: repo, encoding: "utf8", env: box.env }).stdout.trim();
  const before = tree();

  write(`${repo}/tracked.env`, "after the edit\n");
  write(`${repo}/new.txt`, "new\n");
  const after = tree();

  const changed = spawnSync("git", ["diff", "--name-only", before, after], { cwd: repo, encoding: "utf8", env: box.env });
  assert.deepEqual(changed.stdout.trim().split("\n").sort(), ["new.txt", "tracked.env"]);
  const untracked = spawnSync("git", ["ls-files", "new.txt"], { cwd: repo, encoding: "utf8", env: box.env });
  assert.equal(untracked.stdout, "");
});
