import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, test } from "node:test";
import { sandbox, write, type Sandbox } from "./helpers.ts";

const SCRIPT = fileURLToPath(new URL("../skills/dot-ui/scripts/check-ui.mjs", import.meta.url));
const TOKENS = fileURLToPath(new URL("../skills/dot-ui/assets/tokens.css", import.meta.url));

let box: Sandbox;
beforeEach(() => (box = sandbox()));
afterEach(() => box.cleanup());

function check(args: string[], files: Record<string, string> = {}) {
  for (const [name, content] of Object.entries(files)) write(path.join(box.home, name), content);
  const result = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: box.home, encoding: "utf8" });
  return { status: result.status, output: result.stdout + result.stderr };
}

test("the token template has no findings and enough contrast in both modes", () => {
  const pairs = ["ink/bg", "ink/surface", "muted/bg", "muted/surface", "on-secondary/secondary", "on-accent/accent", "alert/bg", "edge/bg:3"];
  const { status, output } = check([...pairs.flatMap((pair) => ["--pair", pair]), TOKENS]);
  assert.equal(output, "No findings.\n");
  assert.equal(status, 0);
});

test("reports spacing off the grid with its line, and accepts hairlines, rem, and comments", () => {
  const css = "/* padding: 13px */\n.a {\n  padding: 1px 8px;\n  margin: -10px 0.5rem;\n  gap: calc(13px + 1em);\n}\n";
  const { status, output } = check(["a.css"], { "a.css": css });
  assert.equal(status, 1);
  assert.match(output, /a\.css:4: grid: margin: -10px/);
  assert.match(output, /a\.css:5: grid: gap: 13px/);
  assert.match(output, /2 findings\./);
});

test("reports motion on layout properties, loops, several curves, and no reduced motion", () => {
  const css = ".a{transition:opacity .2s cubic-bezier(.1,0,.2,1),width .2s}.b{animation:x 1s infinite cubic-bezier(.4,0,.2,1)}";
  const { output } = check(["a.css"], { "a.css": css });
  assert.match(output, /layout-motion: transition on width/);
  assert.match(output, /loop:/);
  assert.match(output, /one-easing: 2 easing curves/);
  assert.match(output, /reduced-motion:/);
});

test("writes a curve in two forms one time", () => {
  const css = ":root{--e:cubic-bezier(.22,1,.36,1)}.a{color:red;transition-timing-function:cubic-bezier(0.22, 1, 0.36, 1)}";
  assert.equal(check(["a.css"], { "a.css": css }).status, 0);
});

test("computes contrast for each theme, with var(), media queries, and oklch", () => {
  const css = [
    ":root{--white:#fff;--bg:var(--white);--ink:#111}",
    "[data-theme=dark]{--bg:#222}",
    "@media (prefers-color-scheme: dark){:root{--ink:oklch(0.5 0 0)}}",
  ].join("\n");
  const { output } = check(["--pair", "ink/bg", "a.css"], { "a.css": css });
  assert.match(output, /a\.css:1: contrast: --ink on --bg is 1\.\d\d:1 in \[data-theme=dark\]/);
  assert.match(output, /1 finding\./);
});

test("reports a pair that it cannot compute instead of passing it", () => {
  const css = ":root{--bg:#fff;--ink:color-mix(in srgb, red, blue)}";
  const { status, output } = check(["--pair", "ink/bg", "--pair", "ink/panel", "a.css"], { "a.css": css });
  assert.equal(status, 1);
  assert.match(output, /cannot compute --ink on --bg/);
  assert.match(output, /--ink or --panel is not defined/);
});

test("reads style elements in HTML at their lines, and Tailwind arbitrary values", () => {
  const html = "<p>a: b; {</p>\n<style>\n.a{padding:7px}\n</style>\n<div class=\"p-[13px] gap-[16px] transition-all\"></div>\n";
  const { output } = check(["a.html"], { "a.html": html });
  assert.match(output, /a\.html:3: grid: padding: 7px/);
  assert.match(output, /a\.html:5: grid: p-\[13px\]/);
  assert.match(output, /a\.html:5: layout-motion: transition-all/);
  assert.match(output, /3 findings\./);
});

test("reports a removed focus outline, except where focus-visible keeps one", () => {
  const css = ".a:focus{outline:none}\n.b:focus:not(:focus-visible){outline:none}";
  const { output } = check(["a.css"], { "a.css": css });
  assert.match(output, /a\.css:1: focus:/);
  assert.match(output, /1 finding\./);
});

test("exits 2 for wrong usage", () => {
  assert.equal(check([]).status, 2);
  assert.equal(check(["missing.css"]).status, 2);
  assert.equal(check(["--pair", "ink", "a.css"], { "a.css": "" }).status, 2);
});
