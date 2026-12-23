import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";
import { packageRoot } from "../src/paths.ts";
import { tree } from "./helpers.ts";

test("the published package includes each shared module", () => {
  const output = execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: packageRoot, encoding: "utf8", shell: process.platform === "win32" });
  const [archive]: { files: { path: string }[] }[] = JSON.parse(output);
  const packed = archive.files.map((file) => file.path);

  const modules = tree(path.join(packageRoot, "shared")).map((file) => `shared/${file}`);

  assert.ok(modules.length > 0);
  assert.deepEqual(modules.filter((file) => !packed.includes(file)), []);
});
