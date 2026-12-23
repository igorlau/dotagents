import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { packageRoot } from "../src/paths.ts";
import { sandbox, tree } from "./helpers.ts";

function npm(args: string[], cwd = packageRoot): string {
  return execFileSync("npm", args, { cwd, encoding: "utf8", shell: process.platform === "win32" });
}

function pack(args: string[] = [], cwd = packageRoot): { filename: string; files: { path: string }[] } {
  return JSON.parse(npm(["pack", "--json", "--ignore-scripts", ...args], cwd))[0];
}

test("the published package includes each shared module", () => {
  const archive = pack(["--dry-run"]);
  const packed = archive.files.map((file) => file.path);

  const modules = tree(path.join(packageRoot, "shared")).map((file) => `shared/${file}`);

  assert.ok(modules.length > 0);
  assert.deepEqual(modules.filter((file) => !packed.includes(file)), []);
});

test("the CLI of the packed package starts", (t) => {
  const box = sandbox();
  t.after(() => box.cleanup());
  const checkout = path.join(box.home, "checkout");
  const skipped = [".git", ".tmp", "dist", "node_modules"].map((name) => path.join(packageRoot, name));
  fs.cpSync(packageRoot, checkout, { recursive: true, filter: (source) => !skipped.includes(path.resolve(source)) });
  const modules = path.join(packageRoot, "node_modules");
  fs.symlinkSync(modules, path.join(checkout, "node_modules"), "junction");
  npm(["run", "--silent", "build"], checkout);
  const { filename } = pack([], checkout);
  execFileSync("tar", ["-xzf", filename], { cwd: checkout });
  const installed = path.join(checkout, "package");
  fs.symlinkSync(modules, path.join(installed, "node_modules"), "junction");

  const result = spawnSync(process.execPath, [path.join(installed, "dist", "cli.js"), "list"], { cwd: box.home, env: box.env, encoding: "utf8" });

  assert.equal(result.status, 0, result.stderr);
});
