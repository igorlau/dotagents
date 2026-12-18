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
  const html = "<p>a: b; {</p>\n<style>\n.a{padding:7px}\n</style>\n<div class=\"p-[13px] gap-[16px] transition-all motion-reduce:transition-none\"></div>\n";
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

function rules(source: string, name = "a.css") {
  const { output } = check([name], { [name]: source });
  return [...output.matchAll(/^\S+?(?::\d+)?: ([\w-]+):/gm)].map((match) => match[1]).sort();
}

test("does not accept a comment or an unrelated query as reduced motion", () => {
  const motion = ".a{transition:transform .3s}";
  assert.deepEqual(rules(`${motion} /* prefers-reduced-motion */`), ["reduced-motion"]);
  assert.deepEqual(rules(`${motion}@media (prefers-reduced-motion: reduce){.x{color:red}}`), ["reduced-motion"]);
  assert.deepEqual(rules(`${motion}@media (prefers-reduced-motion: reduce){.a{transition:none}}`), []);
  assert.deepEqual(rules(".a{transition:none !important}.b{animation-duration:0s}"), []);
  assert.deepEqual(rules('<div class="transition-transform"></div>', "a.html"), ["reduced-motion"]);
  assert.deepEqual(rules("el.animate([{ opacity: 0 }], 200);", "a.ts"), ["reduced-motion"]);
});

test("reports layout motion and loops in each form", () => {
  const safe = "@media (prefers-reduced-motion: reduce){*{animation:none}}";
  assert.deepEqual(rules(`.a{transition:.3s width}${safe}`), ["layout-motion"]);
  assert.deepEqual(rules(`.a{transition:.3s}${safe}`), ["layout-motion"]);
  assert.deepEqual(rules(`@keyframes g{to{width:100%}}${safe}`), ["layout-motion"]);
  assert.deepEqual(rules(`.a{animation:var(--spin)}:root{--spin:spin 1s infinite}${safe}`), ["loop"]);
  assert.deepEqual(rules(`.a{@apply animate-spin;}${safe}`), ["loop"]);
  assert.deepEqual(rules('<i class="motion-safe:animate-spin transition-[width]"></i>', "a.tsx"), ["layout-motion", "loop"]);
});

test("reports spacing in inline styles, variables, and Tailwind classes", () => {
  assert.deepEqual(rules('<div style="padding:13px"></div>', "a.html"), ["grid"]);
  assert.deepEqual(rules(":root{--pad:13px}.a{padding:var(--pad)}"), ["grid"]);
  assert.deepEqual(rules('<i class="p-3.5 px-[0.8rem] m-0.5 gap-4"></i>', "a.tsx"), ["grid", "grid"]);
});

test("reports low contrast in a rule with no pair, with hsl and opaque rgb", () => {
  assert.deepEqual(rules("body{color:#999;background:white}"), ["contrast"]);
  assert.deepEqual(rules(".a{color:hsl(0 0% 60%);background-color:rgb(255 255 255 / 1)}"), ["contrast"]);
  assert.deepEqual(rules(".a{color:hsl(240 100% 20%);background:#fff}.b{color:#999;background:transparent}"), []);
});

test("accepts a removed outline when a later focus-visible rule shows the focus", () => {
  assert.deepEqual(rules(".a:focus{outline:none}.a:focus-visible{outline:2px solid}"), []);
  assert.deepEqual(rules(".a:focus-visible{box-shadow:0 0 0 2px}.a:focus{outline:none}"), []);
  assert.deepEqual(rules(".a:focus-visible{outline:2px solid}.a:focus{outline:none}"), ["focus"]);
  assert.deepEqual(rules(".a:focus{outline:none}.b:focus-visible{outline:2px solid}"), ["focus"]);
});

test("does not read a comment start inside a string", () => {
  const jsx = '<input accept="image/*" />\n<i className="transition-all motion-reduce:transition-none" />\n{/* end */}\n';
  assert.deepEqual(rules(jsx, "a.tsx"), ["layout-motion"]);
});

test("strips line comments in SCSS and in Vue styles that use SCSS", () => {
  assert.deepEqual(rules(".a{color:red;// don't\n}\n.b{padding:13px}", "a.scss"), ["grid"]);
  assert.deepEqual(rules('<style lang="scss">\n.a{color:red; // note\npadding:13px}\n</style>', "a.vue"), ["grid"]);
});

test("compares nested focus rules with their parents", () => {
  assert.deepEqual(rules(".a{&:focus{outline:none}}.b{&:focus-visible{outline:2px solid}}"), ["focus"]);
  assert.deepEqual(rules(".a{&:focus{outline:none}&:focus-visible{outline:2px solid}}"), []);
});

test("does not guess an unknown var(), or the value of a themed token", () => {
  const safe = "@media (prefers-reduced-motion: reduce){.a{transition:none}}";
  assert.deepEqual(rules(`.a{transition:var(--t)}.b{transition:opacity .2s,var(--t)}${safe}`), []);
  assert.deepEqual(rules(":root{--ink:#111}.dark{--ink:#eee}.dark .chip{color:var(--ink);background:#1a1a1a}"), []);
  assert.deepEqual(rules(":root{--bg:#fff}.banner{--bg:#000;color:#fff;background:var(--bg)}"), []);
  assert.deepEqual(rules(".cta{--c:#111;color:#fff;background:var(--c,#fff)}"), []);
});

test("accepts a hidden element and @apply motion-reduce as reduced motion", () => {
  assert.deepEqual(rules(".d{animation:x 1s}@media (prefers-reduced-motion: reduce){.d{display:none}}"), []);
  assert.deepEqual(rules(".s{@apply animate-spin motion-reduce:animate-none;}"), ["loop"]);
});

test("reports custom Tailwind loops", () => {
  const safe = "@media (prefers-reduced-motion: reduce){*{animation:none}}";
  assert.deepEqual(rules('<i class="animate-[spin_2s_linear_infinite] motion-reduce:animate-none"></i>', "a.tsx"), ["loop"]);
  assert.deepEqual(rules(`@theme inline{--animate-marquee:marquee 20s linear infinite;}${safe}`), ["loop"]);
});

test("computes hsl() from separate channel tokens", () => {
  const css = ":root{--c:0 0% 60%;--a:hsl(var(--c));--b:#fff}";
  assert.match(check(["--pair", "a/b", "a.css"], { "a.css": css }).output, /--a on --b is 2\.\d\d:1/);
});

test("names a style attribute in a contrast finding", () => {
  const { output } = check(["a.html"], { "a.html": '<p style="color:#999;background:#fff">x</p>' });
  assert.match(output, /contrast: \[style\] is /);
});

test("accepts a focus style that replaces the outline, and skips disabled controls", () => {
  assert.deepEqual(rules(".a:focus{outline:none;box-shadow:0 0 0 3px}"), []);
  assert.deepEqual(rules(".a:focus{outline:none;border-radius:4px}"), ["focus"]);
  assert.deepEqual(rules(".a:focus{outline:none;border:none}"), ["focus"]);
  assert.deepEqual(rules(".a:disabled{color:#999;background:#fff}"), []);
});
