import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, test } from "node:test";
import { exists, git, sandbox, write, type Sandbox } from "./helpers.ts";

const SCRIPT = fileURLToPath(new URL("../claude/skills/implement-spec/scripts/worktrees.mjs", import.meta.url));
const DIR = ".tmp/implement-spec/demo";
const PASS = "node -e \"process.exit(0)\"";
const FAIL = "node -e \"process.exit(1)\"";

let box: Sandbox;
beforeEach(() => (box = sandbox()));
afterEach(() => box.cleanup());

function repoWithTests(script = PASS): string {
  const repo = box.repo({ ".gitignore": ".tmp/\n", "package.json": JSON.stringify({ scripts: { test: script } }), "shared.txt": "base\n" });
  git(repo, ["config", "user.name", "test"]);
  git(repo, ["config", "user.email", "test@example.com"]);
  return repo;
}

function run(repo: string, ...args: string[]) {
  const result = spawnSync(process.execPath, [SCRIPT, ...args, "--slug", "demo"], { cwd: repo, encoding: "utf8", env: box.env });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

function started(script = PASS, ...tickets: string[]): string {
  const repo = repoWithTests(script);
  const results = [run(repo, "start", "--base", "HEAD")];
  if (tickets.length) results.push(run(repo, "add", ...tickets));
  for (const result of results) assert.equal(result.status, 0, result.stderr);
  return repo;
}

function commitFile(worktree: string, file: string, content: string): void {
  write(path.join(worktree, file), content);
  git(worktree, ["add", "-A"]);
  git(worktree, ["commit", "-q", "-m", `change ${file}`]);
}

const integration = (repo: string) => path.join(repo, DIR, "integration");
const ticket = (repo: string, id: string) => path.join(repo, DIR, id);

test("start creates the integration worktree on the spec branch", () => {
  const repo = repoWithTests();

  const result = run(repo, "start", "--base", "HEAD");

  assert.equal(result.status, 0, result.stderr);
  assert.equal(git(integration(repo), ["branch", "--show-current"]), "spec/demo");
});

test("add creates one worktree for each ticket, from the spec branch", () => {
  const repo = repoWithTests();
  run(repo, "start", "--base", "HEAD");
  commitFile(integration(repo), "merged.txt", "earlier ticket\n");

  const result = run(repo, "add", "01", "02");

  assert.equal(result.status, 0, result.stderr);
  assert.equal(git(ticket(repo, "01"), ["branch", "--show-current"]), "spec-ticket/demo/01");
  assert.ok(exists(path.join(ticket(repo, "02"), "merged.txt")));
});

test("merge runs the gate, merges the ticket, and removes its worktree", () => {
  const repo = started(PASS, "01");
  commitFile(ticket(repo, "01"), "one.txt", "one\n");

  const result = run(repo, "merge", "--ticket", "01");

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^gate pass ticket=01 attempt=1 log=\S+gate-01-1\.log\nmerged ticket=01\n$/);
  assert.equal(git(integration(repo), ["log", "-1", "--format=%s"]), "merge ticket 01");
  assert.ok(exists(path.join(integration(repo), "one.txt")));
  assert.ok(!exists(ticket(repo, "01")));
  assert.equal(git(repo, ["branch", "--list", "spec-ticket/demo/01", "--format=%(refname:short)"]), "spec-ticket/demo/01");
});

test("merge keeps the ticket unmerged when the gate fails, and returns the gate exit code", () => {
  const repo = started(FAIL, "01");
  commitFile(ticket(repo, "01"), "one.txt", "one\n");

  const first = run(repo, "merge", "--ticket", "01");
  const third = run(repo, "merge", "--ticket", "01", "--attempt", "3");

  assert.equal(first.status, 1);
  assert.equal(third.status, 3);
  assert.ok(exists(ticket(repo, "01")));
  assert.ok(!exists(path.join(integration(repo), "one.txt")));
});

test("merge does not merge a ticket whose worktree has an uncommitted file", () => {
  const repo = started(PASS, "01");
  commitFile(ticket(repo, "01"), "one.txt", "one\n");
  write(path.join(ticket(repo, "01"), "forgotten.txt"), "not committed\n");

  const result = run(repo, "merge", "--ticket", "01");

  assert.equal(result.status, 2);
  assert.match(result.stderr, /uncommitted.*forgotten\.txt/s);
  assert.ok(!exists(path.join(integration(repo), "one.txt")));
});

test("merge tests the ticket together with the tickets merged before it", () => {
  const repo = started("node -e \"process.exit(require('fs').existsSync('one.txt') ? 0 : 1)\"", "01", "02");
  commitFile(ticket(repo, "01"), "one.txt", "one\n");
  commitFile(ticket(repo, "02"), "two.txt", "two\n");
  run(repo, "merge", "--ticket", "01");

  const result = run(repo, "merge", "--ticket", "02");

  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test("merge exits with code 4 on a conflict, and finishes after the conflict is committed", () => {
  const repo = started(PASS, "01", "02");
  commitFile(ticket(repo, "01"), "shared.txt", "one\n");
  commitFile(ticket(repo, "02"), "shared.txt", "two\n");
  run(repo, "merge", "--ticket", "01");

  const conflict = run(repo, "merge", "--ticket", "02");
  const unresolved = run(repo, "merge", "--ticket", "02");
  commitFile(ticket(repo, "02"), "shared.txt", "one and two\n");
  const resolved = run(repo, "merge", "--ticket", "02");

  assert.equal(conflict.status, 4, conflict.stderr);
  assert.equal(conflict.stdout, "merge conflict ticket=02 files=shared.txt\n");
  assert.equal(unresolved.status, 4);
  assert.equal(resolved.status, 0, resolved.stdout + resolved.stderr);
});

test("merge exits with code 2 when the ticket has no worktree", () => {
  const repo = started(PASS);

  const result = run(repo, "merge", "--ticket", "09");

  assert.equal(result.status, 2);
  assert.match(result.stderr, /no worktree/);
});

test("remove removes the integration worktree and keeps the spec branch", () => {
  const repo = started(PASS);

  const result = run(repo, "remove");

  assert.equal(result.status, 0, result.stderr);
  assert.ok(!exists(integration(repo)));
  assert.equal(git(repo, ["branch", "--list", "spec/demo", "--format=%(refname:short)"]), "spec/demo");
});
