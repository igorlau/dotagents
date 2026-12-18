#!/usr/bin/env node
// Checks the parts of the dot-ui rules that a computer can check.
// Usage: node check-ui.mjs [--grid 4] [--pair TEXT/BACKGROUND[:MINIMUM]]... FILE...
// Exits 0 with no findings, 1 with findings, and 2 for wrong usage.
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const USAGE = "Usage: node check-ui.mjs [--grid 4] [--pair TEXT/BACKGROUND[:MINIMUM]]... FILE...";
const MARKUP = new Set([".html", ".htm", ".vue", ".svelte", ".astro"]);
const STYLES = new Set([".css", ".scss", ".less", ".pcss"]);
const MAX_RADII = 4;
const SPACING = /^(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z-]+)?$/;
const LAYOUT = /^(?:all|width|height|top|right|bottom|left|inset|(?:min|max)-(?:width|height)|margin(?:-[a-z-]+)?|padding(?:-[a-z-]+)?)$/;
const MOVES = /^(?:animation|transition)(?:-name|-property|-duration)?$/;

function usage(message) {
  console.error(`${message}\n${USAGE}`);
  process.exit(2);
}

let options;
try {
  options = parseArgs({
    allowPositionals: true,
    options: { grid: { type: "string", default: "4" }, pair: { type: "string", multiple: true, default: [] } },
  });
} catch (error) {
  usage(error.message);
}
const files = options.positionals;
const grid = Number(options.values.grid);
if (files.length === 0) usage("Give at least one file.");
if (!(grid > 0)) usage("--grid must be a positive number.");
const pairs = options.values.pair.map((text) => {
  const match = /^(?:--)?([\w-]+)\/(?:--)?([\w-]+)(?::(\d+(?:\.\d+)?))?$/.exec(text);
  if (!match) usage(`Wrong pair "${text}".`);
  return { front: `--${match[1]}`, back: `--${match[2]}`, minimum: Number(match[3] ?? 4.5) };
});

const findings = [];
const report = (file, line, rule, message) => findings.push({ file, line, rule, message });
const blank = (text) => text.replace(/[^\n]/g, " ");

const base = new Map();
const variants = new Map();
const curves = new Map();
const radii = new Map();
let firstMotion;
let hasReducedMotion = false;

for (const file of files) {
  let source;
  try {
    source = fs.readFileSync(file, "utf8");
  } catch (error) {
    usage(error.message);
  }
  const extension = path.extname(file).toLowerCase();
  if (!STYLES.has(extension)) checkTailwind(file, source);
  if (/prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion/.test(source)) hasReducedMotion = true;

  let css = "";
  if (STYLES.has(extension)) css = source;
  else if (MARKUP.has(extension)) css = styleBlocks(source);
  css = css.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (extension === ".scss" || extension === ".less") css = css.replace(/(^|\s)\/\/.*$/gm, blank);
  for (const declaration of declarations(css)) checkDeclaration(file, declaration);
}

if (firstMotion && !hasReducedMotion) {
  report(firstMotion.file, firstMotion.line, "reduced-motion", "the files have motion, but none handles prefers-reduced-motion");
}
if (curves.size > 1) {
  const last = [...curves.values()].at(-1);
  report(last.file, last.line, "one-easing", `${curves.size} easing curves: ${[...curves.keys()].join(", ")}`);
}
if (radii.size > MAX_RADII) {
  const last = [...radii.values()].at(-1);
  report(last.file, last.line, "radius", `${radii.size} fixed radii: ${[...radii.keys()].join(", ")}; derive nested ones with calc()`);
}
for (const pair of pairs) checkPair(pair);

for (const { file, line, rule, message } of findings) console.log(`${file}${line ? `:${line}` : ""}: ${rule}: ${message}`);
console.log(findings.length === 0 ? "No findings." : `${findings.length} finding${findings.length === 1 ? "" : "s"}.`);
process.exitCode = findings.length === 0 ? 0 : 1;

/** Keeps only the content of the style elements, at its original lines. */
function styleBlocks(source) {
  let css = "";
  let end = 0;
  for (const match of source.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style>/gi)) {
    const start = match.index + match[1].length;
    css += blank(source.slice(end, start)) + match[2];
    end = start + match[2].length;
  }
  return css;
}

/** Yields each declaration with its line and the selectors and at-rules around it. */
function* declarations(css) {
  const scope = [];
  let start = 0;
  let parens = 0;
  let quote = "";
  for (let index = 0; index <= css.length; index++) {
    const char = css[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "(") parens++;
    else if (char === ")") parens--;
    if (parens > 0 || (char !== undefined && !"{};".includes(char))) continue;

    const text = css.slice(start, index);
    if (char === "{") {
      scope.push(text.trim().replace(/\s+/g, " "));
    } else {
      const match = /^(\s*)([\w-]+)\s*:\s*([\s\S]+)$/.exec(text);
      if (match && scope.length > 0) {
        const line = css.slice(0, start + match[1].length).split("\n").length;
        yield { name: match[2], value: match[3].trim(), line, scope: [...scope] };
      }
      if (char === "}") scope.pop();
    }
    start = index + 1;
  }
}

function checkDeclaration(file, { name, value, line, scope }) {
  if (name.startsWith("--")) {
    const key = scope.join(" ");
    const isBase = /^(?:@layer [\w-]+ )?(?:(?::root|html|:host|@theme(?: inline)?)(?:, ?)?)+$/.test(key);
    if (!isBase && !variants.has(key)) variants.set(key, new Map());
    (isBase ? base : variants.get(key)).set(name, { value, file, line });
  }

  if (SPACING.test(name)) {
    for (const match of value.matchAll(/(?<![\w.-])-?(\d*\.?\d+)(px|rem)\b/g)) {
      const pixels = Number(match[1]) * (match[2] === "rem" ? 16 : 1);
      if (pixels > 2 && pixels % grid !== 0) report(file, line, "grid", `${name}: ${match[0]} is not a multiple of ${grid}px`);
    }
  }

  if (/^border(?:-[a-z]+){0,2}-radius$/.test(name) && /^\d*\.?\d+(?:px|rem)$/.test(value) && Number.parseFloat(value) < 100) {
    if (!radii.has(value)) radii.set(value, { file, line });
  }

  if (name === "transition" || name === "transition-property") {
    for (const part of value.replace(/\([^()]*\)/g, "").split(",")) {
      const property = part.trim().split(/\s+/)[0];
      if (LAYOUT.test(property)) report(file, line, "layout-motion", `transition on ${property}; use transform, opacity, or clip-path`);
    }
  }
  if (/^animation(?:-iteration-count)?$/.test(name) && /\binfinite\b/.test(value)) {
    report(file, line, "loop", "animation that never stops; keep it only for progress");
  }
  if (MOVES.test(name) && value !== "none" && !scope.some((part) => part.includes("prefers-reduced-motion"))) firstMotion ??= { file, line };
  for (const match of value.matchAll(/cubic-bezier\(([^)]+)\)/g)) {
    const curve = `(${match[1].split(",").map(Number).join(", ")})`;
    if (!curves.has(curve)) curves.set(curve, { file, line });
  }
  if (name === "outline" && /^(?:none|0)\b/.test(value) && scope.at(-1)?.includes(":focus") && !scope.at(-1).includes(":not(:focus-visible)")) {
    report(file, line, "focus", "focus outline removed; show the focus in another way");
  }
}

function checkTailwind(file, source) {
  source.split("\n").forEach((text, index) => {
    for (const match of text.matchAll(/(?<![\w-])-?(?:[pm][trblxyse]?|gap(?:-[xy])?|space-[xy])-\[(\d*\.?\d+)px\]/g)) {
      if (Number(match[1]) > 2 && Number(match[1]) % grid !== 0) report(file, index + 1, "grid", `${match[0]} is not a multiple of ${grid}px`);
    }
    if (/(?<![\w-])transition-all(?![\w-])/.test(text)) report(file, index + 1, "layout-motion", "transition-all; name the properties");
  });
}

function checkPair({ front, back, minimum }) {
  const themes = [["default", base], ...[...variants].map(([name, own]) => [name, new Map([...base, ...own])])];
  let computed = 0;
  for (const [theme, tokens] of themes) {
    if (theme !== "default" && !variants.get(theme).has(front) && !variants.get(theme).has(back) && base.has(front) && base.has(back)) continue;
    if (!tokens.has(front) || !tokens.has(back)) continue;
    const seen = new Set();
    for (const mode of ["light", "dark"]) {
      const colors = [front, back].map((name) => parseColor(resolve(`var(${name})`, tokens, mode)));
      const { file, line } = tokens.get(front);
      if (colors.includes(undefined)) {
        report(file, line, "contrast", `cannot compute ${front} on ${back} in ${theme}; examine it in the browser`);
        computed++;
        break;
      }
      const ratio = contrast(...colors);
      if (seen.has(ratio)) continue;
      seen.add(ratio);
      computed++;
      if (ratio < minimum) report(file, line, "contrast", `${front} on ${back} is ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1 in ${theme}, ${mode}; the minimum is ${minimum}:1`);
    }
  }
  if (computed === 0) report(files[0], 0, "contrast", `${front} or ${back} is not defined in the files`);
}

/** Replaces var() and light-dark() with the value for one mode. */
function resolve(value, tokens, mode, depth = 0) {
  if (depth > 10) return value;
  const variable = /^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/.exec(value);
  if (variable) return resolve(tokens.get(variable[1])?.value ?? variable[2] ?? "", tokens, mode, depth + 1);
  const pair = /^light-dark\(([\s\S]+)\)$/.exec(value);
  if (!pair) return value;
  let nesting = 0;
  const comma = [...pair[1]].findIndex((char) => {
    if (char === "(") nesting++;
    if (char === ")") nesting--;
    return char === "," && nesting === 0;
  });
  return resolve((mode === "light" ? pair[1].slice(0, comma) : pair[1].slice(comma + 1)).trim(), tokens, mode, depth + 1);
}

/** Returns linear RGB, or undefined for a format that is not supported or not opaque. */
function parseColor(text) {
  const value = text.trim().toLowerCase();
  if (/^#(?:[\da-f]{3}|[\da-f]{6})$/.test(value)) {
    const hex = value.length === 4 ? [...value.slice(1)].map((digit) => digit + digit).join("") : value.slice(1);
    return [0, 2, 4].map((index) => toLinear(Number.parseInt(hex.slice(index, index + 2), 16) / 255));
  }
  const rgb = /^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*\)$/.exec(value);
  if (rgb) return rgb.slice(1).map((channel) => toLinear(Number(channel) / 255));
  const oklch = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/.exec(value);
  if (!oklch) return undefined;
  const lightness = Number(oklch[1]) / (oklch[2] ? 100 : 1);
  const hue = (Number(oklch[4]) * Math.PI) / 180;
  const a = Number(oklch[3]) * Math.cos(hue);
  const b = Number(oklch[3]) * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => Math.min(1, Math.max(0, channel)));
}

function toLinear(channel) {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function contrast(front, back) {
  const [first, second] = [front, back].map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
