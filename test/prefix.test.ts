import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadCatalog, prefixCitations } from "../src/catalog.ts";
import { hash } from "../src/manifest.ts";
import { exists, read, sandbox, write, type Sandbox } from "./helpers.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

let box: Sandbox;
beforeEach(() => (box = sandbox()));
afterEach(() => box.cleanup());

const p = (...parts: string[]) => path.join(box.home, ...parts);

test("prefixes names for an install with no namespace", () => {
  box.run(["install"]);

  const skill = read(p(".agents", "skills", "dot-implement", "SKILL.md"));
  assert.match(skill, /^name: dot-implement$/m);
  assert.doesNotMatch(skill, /dotagents:[a-z]/);
  assert.match(read(p(".copilot", "copilot-instructions.md")), /`dot-comments`/);
});

test("keeps citations in a global Claude Code install", () => {
  box.run(["install"]);

  assert.match(read(p(".claude", "rules", "dotagents.md")), /`dotagents:comments`/);
  assert.doesNotMatch(read(p(".claude", "rules", "dotagents.md")), /dot-comments/);
});

test("prefixes the skills and the rules of a project install", () => {
  const repo = box.repo();
  box.run(["init"], repo);

  assert.match(read(path.join(repo, ".claude", "skills", "dot-implement", "SKILL.md")), /^name: dot-implement$/m);
  assert.match(read(path.join(repo, "AGENTS.md")), /`dot-comments`/);
});

test("ignores markers that are not catalog names", () => {
  const names = loadCatalog().skills.map((skill) => skill.name);

  assert.equal(prefixCitations("<!-- dotagents:start --> and dotagents:spec", names), "<!-- dotagents:start --> and dot-spec");
  assert.equal(prefixCitations("dotagents:unknown dotagents:code-review.", names), "dotagents:unknown dot-code-review.");
});

test("removes skills that left the catalog, and keeps a modified file with a warning", () => {
  box.run(["install"]);
  const manifestFile = p(".config", "dotagents", "manifest.json");
  const manifest = JSON.parse(read(manifestFile));
  const clean = p(".agents", "skills", "dot-gone", "SKILL.md");
  const edited = p(".agents", "skills", "dot-gone", "notes.md");
  write(clean, "retired");
  write(edited, "edited by hand");
  manifest.entries.push({ path: clean, kind: "file", hash: hash("retired") }, { path: edited, kind: "file", hash: hash("original") });
  write(manifestFile, JSON.stringify(manifest));

  const result = box.run(["update"]);

  assert.ok(!exists(clean));
  assert.ok(exists(edited));
  assert.match(result.output, /notes\.md: modified locally, not removed/);
});

test("lint fails on an unknown citation", () => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "dotagents-lint-"));
  try {
    fs.cpSync(ROOT, copy, { recursive: true, filter: (src) => !/[\\/](node_modules|\.git)$/.test(src) });
    const run = () => spawnSync(process.execPath, [path.join(copy, "scripts", "lint-content.ts")], { cwd: copy, encoding: "utf8" });
    assert.equal(run().status, 0);

    fs.appendFileSync(path.join(copy, "skills", "spec", "SKILL.md"), "\nSee `dotagents:nothing`.\n");

    const result = run();
    assert.equal(result.status, 1);
    assert.match(result.stdout + result.stderr, /"dotagents:nothing" is not a skill or an agent/);
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }
});

test("points the links between skills at the prefixed directories", () => {
  box.run(["install"]);

  const skill = read(p(".agents", "skills", "dot-security-changes", "SKILL.md"));
  assert.match(skill, /\.\.\/dot-security-audit\//);
  assert.doesNotMatch(skill, /\.\.\/security-audit\//);
});

test("keeps the plugin name of the reviewer agent, which no install writes", () => {
  const repo = box.repo();
  box.run(["init"], repo);

  const skill = read(path.join(repo, ".claude", "skills", "dot-code-review", "SKILL.md"));

  assert.match(skill, /`dotagents:reviewer`/);
  assert.doesNotMatch(skill, /dot-reviewer/);
});
