import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, test } from "node:test";
import { read, sandbox, type Sandbox } from "./helpers.ts";

const GATE = fileURLToPath(new URL("../claude/skills/implement-spec/scripts/gate.mjs", import.meta.url));
const PASS = "node -e \"console.log('passed')\"";
const FAIL = "node -e \"console.error('failed'); process.exit(1)\"";

let box: Sandbox;
beforeEach(() => (box = sandbox()));
afterEach(() => box.cleanup());

function repoWithScripts(scripts: Record<string, string>): string {
  return box.repo({ "package.json": JSON.stringify({ scripts }) });
}

function runGate(repo: string, attempt = 1) {
  const log = path.join(box.home, "logs", `gate-01-${attempt}.log`);
  const result = spawnSync(process.execPath, [GATE, "--ticket", "01", "--attempt", String(attempt), "--log", log], { cwd: repo, encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, log: () => read(log) };
}

test("the gate passes when the check and the tests pass", () => {
  const repo = repoWithScripts({ check: PASS, test: PASS });

  const result = runGate(repo);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^gate pass ticket=01 attempt=1 log=\S+gate-01-1\.log\n$/);
});

test("the gate blocks the merge with reason check when the check fails", () => {
  const repo = repoWithScripts({ check: FAIL, test: PASS });

  const result = runGate(repo);

  assert.equal(result.status, 1);
  assert.match(result.stdout, /^gate fail ticket=01 attempt=1 log=\S+ reason=check\n$/);
});

test("the gate blocks the merge with reason test when a test fails", () => {
  const repo = repoWithScripts({ check: PASS, test: FAIL });

  const result = runGate(repo);

  assert.equal(result.status, 1);
  assert.match(result.stdout, / reason=test\n$/);
});

test("the gate stops with exit code 3 at the third failure", () => {
  const repo = repoWithScripts({ check: PASS, test: FAIL });

  const second = runGate(repo, 2);
  const third = runGate(repo, 3);

  assert.equal(second.status, 1);
  assert.equal(third.status, 3);
  assert.match(third.stdout, /^gate stop ticket=01 attempt=3 log=\S+ reason=test\n$/);
});

test("the gate passes at the third attempt when the tests pass", () => {
  const repo = repoWithScripts({ check: PASS, test: PASS });

  const result = runGate(repo, 3);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^gate pass ticket=01 attempt=3 /);
});

test("the gate fails with reason no-commands when the repository has neither command", () => {
  const repo = box.repo({ "README.md": "# No scripts\n" });

  const result = runGate(repo);

  assert.equal(result.status, 1);
  assert.match(result.stdout, / reason=no-commands\n$/);
});

test("the gate exits with code 2 when an argument is missing", () => {
  const repo = repoWithScripts({ check: PASS, test: PASS });

  const result = spawnSync(process.execPath, [GATE, "--ticket", "01"], { cwd: repo, encoding: "utf8" });

  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage:/);
});

test("the gate uses the test target of a Makefile when there is no package.json", () => {
  const repo = box.repo({ Makefile: "test:\n\t@echo make test ran\n" });

  const result = runGate(repo);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.log(), /make test ran/);
});

test("the gate writes the output of both commands to the log file", () => {
  const repo = repoWithScripts({ check: "node -e \"console.log('check output')\"", test: "node -e \"console.error('test output')\"" });

  const log = runGate(repo).log();

  assert.match(log, /npm run --silent check[\s\S]*check output/);
  assert.match(log, /npm run --silent test[\s\S]*test output/);
});

test("the gate passes when a command prints more than 1 MiB", () => {
  const repo = repoWithScripts({ check: PASS, test: "node -e \"process.stdout.write('x'.repeat(2 * 1024 * 1024))\"" });

  const result = runGate(repo);

  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /^gate pass/);
});
