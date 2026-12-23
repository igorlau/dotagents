import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";
import { findConfig } from "../shared/config.mjs";
import { git, sandbox, write, type Sandbox } from "./helpers.ts";

const HOOK = fileURLToPath(new URL("../claude/hooks/config.mjs", import.meta.url));

let box: Sandbox;
beforeEach(() => (box = sandbox()));
afterEach(() => box.cleanup());

const VALID = {
  "close-process.md": "Production: merge\n",
  "domain.md": "Domain docs: yes\n",
  "issue-tracker.md": "Mode: github\n",
};

function writeConfig(repo: string, files: Record<string, string> = VALID): void {
  for (const [name, content] of Object.entries(files)) write(path.join(repo, ".dotagents", name), content);
}

function exclude(repo: string, line = ".dotagents/"): void {
  fs.appendFileSync(path.join(repo, ".git", "info", "exclude"), `${line}\n`);
}

function hook(cwd: string, overrides: NodeJS.ProcessEnv = {}): { additionalContext?: string; systemMessage?: string } {
  const result = spawnSync(process.execPath, [HOOK], { cwd, env: { ...box.env, ...overrides }, encoding: "utf8", input: "{}" });
  const output = JSON.parse(result.stdout);
  return { additionalContext: output.hookSpecificOutput?.additionalContext, systemMessage: output.systemMessage };
}

test("finds the configuration in the checkout", () => {
  const repo = box.repo();
  writeConfig(repo);

  const config = findConfig(repo);

  assert.equal(config.dir, path.join(fs.realpathSync(repo), ".dotagents"));
  assert.equal(config.mode, "github");
  assert.deepEqual(config.problems, []);
  assert.match(hook(repo).additionalContext ?? "", /\.dotagents \(mode: github\)/);
});

test("finds the configuration from a linked worktree", () => {
  const repo = box.repo();
  writeConfig(repo, { ...VALID, "issue-tracker.md": "Mode: local\n" });
  exclude(repo);
  const linked = path.join(path.dirname(repo), "linked");
  git(repo, ["worktree", "add", "-q", linked, "-b", "feature"]);

  const config = findConfig(linked);

  assert.equal(config.dir, path.join(fs.realpathSync(repo), ".dotagents"));
  assert.deepEqual(config.problems, []);
  assert.match(hook(linked).additionalContext ?? "", /\.dotagents \(mode: local\)/);
});

test("reports an invalid configuration", () => {
  const repo = box.repo();
  writeConfig(repo, { "domain.md": "Domain docs: maybe\n", "issue-tracker.md": "Mode: github\n" });

  const config = findConfig(repo);

  assert.equal(config.problems.length, 2);
  assert.match(config.problems.join("\n"), /close-process\.md: missing/);
  assert.match(config.problems.join("\n"), /domain\.md: needs the line `Domain docs: yes`/);
  assert.match(hook(repo).systemMessage ?? "", /offer the setup skill/);
});

test("reports a deleted folder with the exclusion line", () => {
  const repo = box.repo();
  exclude(repo);

  const config = findConfig(repo);

  assert.match(config.problems.join("\n"), /Someone deleted it/);
  assert.match(hook(repo).systemMessage ?? "", /Someone deleted it/);
});

test("says nothing in a repository with no configuration", () => {
  const repo = box.repo();

  assert.deepEqual(findConfig(repo), { problems: [] });
  assert.deepEqual(hook(repo), { additionalContext: undefined, systemMessage: undefined });
});

test("reports local files that Git can see", () => {
  const repo = box.repo();
  writeConfig(repo, { ...VALID, "issue-tracker.md": "Mode: local\n" });

  assert.match(findConfig(repo).problems.join("\n"), /local mode, but Git can see/);

  exclude(repo);
  assert.deepEqual(findConfig(repo).problems, []);
});

test("reports GitHub mode with the configuration outside Git", () => {
  const repo = box.repo();
  writeConfig(repo);
  exclude(repo);

  assert.match(findConfig(repo).problems.join("\n"), /GitHub mode, but Git cannot track the configuration/);
});

test("reports GitHub mode with a nested repository in the configuration folder", () => {
  const repo = box.repo();
  writeConfig(repo);
  git(path.join(repo, ".dotagents"), ["init", "-q"]);

  assert.match(findConfig(repo).problems.join("\n"), /GitHub mode, but Git cannot track the configuration/);
});

test("the session hook reports local files that Git can see", () => {
  const repo = box.repo();
  writeConfig(repo, { ...VALID, "issue-tracker.md": "Mode: local\n" });

  const output = hook(repo);

  assert.match(output.systemMessage ?? "", /local mode, but Git can see \.dotagents\//);
  assert.equal(output.additionalContext, output.systemMessage);
});

test("the session hook reports GitHub mode with the configuration outside Git", () => {
  const repo = box.repo();
  writeConfig(repo);
  exclude(repo);

  const output = hook(repo);

  assert.match(output.systemMessage ?? "", /GitHub mode, but Git cannot track the configuration/);
  assert.equal(output.additionalContext, output.systemMessage);
});

test("the session hook and doctor print the same problem messages", () => {
  const missingFile = box.repo();
  writeConfig(missingFile, { "issue-tracker.md": "Mode: github\n" });
  const invalid = box.repo();
  writeConfig(invalid, { ...VALID, "domain.md": "Domain docs: maybe\n" });
  const deleted = box.repo();
  exclude(deleted);
  const visible = box.repo();
  writeConfig(visible, { ...VALID, "issue-tracker.md": "Mode: local\n" });
  const untracked = box.repo();
  writeConfig(untracked);
  exclude(untracked);
  const valid = box.repo();
  writeConfig(valid);
  const opening = "The dotagents configuration has a problem. A skill that needs it must stop and offer the setup skill.";

  for (const [repo, hasProblem] of [[missingFile, true], [invalid, true], [deleted, true], [visible, true], [untracked, true], [valid, false]] as const) {
    const problems = box
      .run(["doctor"], repo)
      .output.split("\n")
      .filter((line) => line.startsWith("  ! ") && !line.includes("No dotagents install found"))
      .map((line) => line.slice("  ! ".length));

    assert.equal(problems.length > 0, hasProblem, repo);
    assert.equal(hook(repo).systemMessage, hasProblem ? `${opening} ${problems.join(" ")}` : undefined, repo);
  }
});

test("the session hook stays silent outside a Git repository", () => {
  writeConfig(box.home, { "issue-tracker.md": "Mode: local\n" });

  assert.deepEqual(hook(box.home), { additionalContext: undefined, systemMessage: undefined });
});

test("throws when Git fails to start for a reason other than a missing install", { skip: process.platform === "win32" }, () => {
  const repo = box.repo();

  assert.throws(() => findConfig(path.join(repo, ".git", "config")), /ENOTDIR/);
});

test("the session hook stays silent when Git cannot start", { skip: process.platform === "win32" }, () => {
  const repo = box.repo();
  writeConfig(repo);
  const bin = path.join(box.home, "bin");
  write(path.join(bin, "git"), "");

  assert.deepEqual(hook(repo, { PATH: bin }), { additionalContext: undefined, systemMessage: undefined });
});

test("the session hook reports a configuration file that it cannot read", () => {
  const repo = box.repo();
  writeConfig(repo);
  const file = path.join(repo, ".dotagents", "domain.md");
  fs.rmSync(file);
  fs.mkdirSync(file);

  assert.match(hook(repo).systemMessage ?? "", /EISDIR/);
});

test("doctor prints the configuration problems", () => {
  const repo = box.repo();
  writeConfig(repo, { ...VALID, "issue-tracker.md": "Mode: local\n" });

  const result = box.run(["doctor"], repo);

  assert.equal(result.status, 1);
  assert.match(result.output, /local mode, but Git can see/);
});

test("the files that the setup skill describes pass the configuration check", () => {
  const repo = box.repo();
  const reference = fs.readFileSync(fileURLToPath(new URL("../skills/setup/references/files.md", import.meta.url)), "utf8");
  const blocks = [...reference.matchAll(/^## `([\w-]+\.md)`\n[\s\S]*?```markdown\n([\s\S]*?)```/gm)];
  assert.deepEqual(blocks.map((block) => block[1]).sort(), Object.keys(VALID));

  writeConfig(repo, Object.fromEntries(blocks.map((block) => [block[1], block[2]])));

  assert.deepEqual(findConfig(repo).problems, []);
});
