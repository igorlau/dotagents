#!/usr/bin/env node
// Checks the parts of the dotagents:ui rules that a computer can check.
// Usage: node check-ui.mjs [--pair TEXT/BACKGROUND[:MINIMUM]]... FILE...
// Exits 0 with no findings, 1 with findings, and 2 for wrong usage.
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const USAGE = "Usage: node check-ui.mjs [--pair TEXT/BACKGROUND[:MINIMUM]]... FILE...";
const MARKUP = new Set([".html", ".htm", ".vue", ".svelte", ".astro"]);
const STYLES = new Set([".css", ".scss", ".less", ".pcss"]);
const GRID = 4;
const MAX_RADII = 4;
const SPACING = /^(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z-]+)?$/;
const LAYOUT = /^(?:all|width|height|top|right|bottom|left|inset|(?:min|max)-(?:width|height)|margin(?:-[a-z-]+)?|padding(?:-[a-z-]+)?)$/;
const MOVES = /^(?:animation|transition)(?:-name|-property|-duration)?$/;
const CALMS = /^(?:animation|transition|transform|scroll-behavior|display|visibility)/;
const STILL = /^(?:none|0m?s)(?:\s*!important)?$/;
const TIMING = /^(?:-?[\d.]+(?:m?s)?|ease(?:-in)?(?:-out)?|linear|step-start|step-end|allow-discrete|normal|!important)$/;

function usage(message) {
  console.error(`${message}\n${USAGE}`);
  process.exit(2);
}

let options;
try {
  options = parseArgs({
    allowPositionals: true,
    options: { pair: { type: "string", multiple: true, default: [] } },
  });
} catch (error) {
  usage(error.message);
}
const files = options.positionals;
if (files.length === 0) usage("Give at least one file.");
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
const colorRules = new Map();
const focusRemovals = [];
const focusStyles = [];
const sheets = [];
let firstMotion;
let hasReducedMotion = false;

// shortcut: regex and brace parsing. Spacing is read in px and rem, script style objects are not read,
// and rule contrast skips the tokens that a theme or a selector redefines. Use a real parser when these limits hide a real problem.
for (const file of files) {
  let source;
  try {
    source = fs.readFileSync(file, "utf8");
  } catch (error) {
    usage(error.message);
  }
  const extension = path.extname(file).toLowerCase();
  const code = stripComments(extension, source);
  if (STYLES.has(extension)) {
    checkClasses(file, code.replace(/^(?!.*@apply).*$/gm, ""));
    sheets.push({ file, declarations: [...parseDeclarations(code)] });
    continue;
  }
  checkClasses(file, code);
  checkScriptMotion(file, code);
  if (/prefers-reduced-motion|useReducedMotion/.test(code.replace(/<style\b[\s\S]*?<\/style>/gi, ""))) {
    hasReducedMotion = true;
  }
  if (!MARKUP.has(extension)) continue;
  const dialect = /<style\b[^>]*\blang\s*=\s*["'](?:scss|sass|less)/i.test(source) ? ".scss" : ".css";
  const styles = parseDeclarations(stripComments(dialect, styleBlocks(source)));
  sheets.push({ file, declarations: [...styles, ...inlineStyles(code)] });
}

for (const { file, declarations } of sheets) for (const declaration of declarations) collectToken(file, declaration);
for (const { file, declarations } of sheets) for (const declaration of declarations) checkDeclaration(file, declaration);

if (firstMotion && !hasReducedMotion) {
  report(firstMotion.file, firstMotion.line, "reduced-motion", "the files have motion, but none handles prefers-reduced-motion");
}
reportLast(curves, 1, "one-easing", (keys) => `${keys.length} easing curves: ${keys.join(", ")}`);
reportLast(radii, MAX_RADII, "radius", (keys) => `${keys.length} fixed radii: ${keys.join(", ")}; derive nested ones with calc()`);
for (const removal of focusRemovals) checkFocus(removal);
for (const colorRule of colorRules.values()) checkColorRule(colorRule);
for (const pair of pairs) checkPair(pair);

for (const { file, line, rule, message } of findings) console.log(`${file}${line ? `:${line}` : ""}: ${rule}: ${message}`);
console.log(findings.length === 0 ? "No findings." : `${findings.length} finding${findings.length === 1 ? "" : "s"}.`);
process.exitCode = findings.length === 0 ? 0 : 1;

function stripComments(extension, source) {
  const strings = `"(?:\\\\.|[^"\\\\\n])*"|'(?:\\\\.|[^'\\\\\n])*'`;
  const block = `/\\*[\\s\\S]*?\\*/|<!--[\\s\\S]*?-->`;
  const line = extension === ".css" || extension === ".pcss" ? "" : `|(?<![^\\s;{}),])//.*`;
  const tokens = new RegExp(`(${strings})|${block}${line}`, "g");
  return source.replace(tokens, (match, string) => string ?? blank(match));
}

function lineAt(text, index) {
  return text.slice(0, index).split("\n").length;
}

function reportLast(found, allowed, rule, message) {
  if (found.size <= allowed) return;
  const { file, line } = [...found.values()].at(-1);
  report(file, line, rule, message([...found.keys()]));
}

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

function* parseDeclarations(css) {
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
    const textStart = start;
    start = index + 1;
    if (char === "{") {
      scope.push(text.trim().replace(/\s+/g, " "));
      continue;
    }
    const match = /^(\s*)([\w-]+)\s*:\s*([\s\S]+)$/.exec(text);
    if (match && scope.length > 0) {
      const line = lineAt(css, textStart + match[1].length);
      yield { name: match[2], value: match[3].trim(), line, scope: [...scope] };
    }
    if (char === "}") scope.pop();
  }
}

function* inlineStyles(markup) {
  for (const match of markup.matchAll(/(?<![\w:.-])style\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    const first = lineAt(markup, match.index);
    for (const declaration of parseDeclarations(`[style]{${match[1] ?? match[2]}}`)) {
      yield { ...declaration, line: first + declaration.line - 1, element: match.index };
    }
  }
}

function collectToken(file, { name, value, line, scope }) {
  if (!name.startsWith("--")) return;
  const key = scope.join(" ");
  const isBase = /^(?:@layer [\w-]+ )?(?:(?::root|html|:host|@theme(?: inline)?)(?:, ?)?)+$/.test(key);
  if (!isBase && !variants.has(key)) variants.set(key, new Map());
  (isBase ? base : variants.get(key)).set(name, { value, file, line });
}

function expand(value, depth = 0) {
  if (depth > 10) return value;
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, (text, name, fallback) => {
    const next = base.get(name)?.value ?? fallback;
    return next === undefined ? text : expand(next, depth + 1);
  });
}

function fullSelectors(scope) {
  let parents = [""];
  for (const part of scope) {
    if (part.startsWith("@")) continue;
    const children = part.split(",").map((child) => child.trim());
    parents = parents.flatMap((parent) =>
      children.map((child) => {
        if (child.includes("&")) return child.replaceAll("&", parent);
        return `${parent} ${child}`.trim();
      }),
    );
  }
  return parents.join(", ");
}

function toPixels(amount, unit) {
  return Number(amount) * (unit === "rem" ? 16 : 1);
}

function usesThemedToken(value, depth = 0) {
  if (depth > 10) return false;
  return [...value.matchAll(/var\(\s*(--[\w-]+)/g)].some(
    ([, name]) => [...variants.values()].some((own) => own.has(name)) || usesThemedToken(base.get(name)?.value ?? "", depth + 1),
  );
}

function checkDeclaration(file, { name, value, line, scope, element }) {
  const selector = fullSelectors(scope);
  const expanded = expand(value);

  if (SPACING.test(name)) {
    for (const match of expanded.matchAll(/(?<![\w.-])-?(\d*\.?\d+)(px|rem)\b/g)) {
      checkSpacing(file, line, `${name}: ${match[0]}`, toPixels(match[1], match[2]));
    }
  }

  if (/^border(?:-[a-z]+){0,2}-radius$/.test(name) && /^\d*\.?\d+(?:px|rem)$/.test(value) && Number.parseFloat(value) < 100) {
    if (!radii.has(value)) radii.set(value, { file, line });
  }

  if (name === "transition" || name === "transition-property") {
    const known = expanded.replace(/var\((?:[^()]|\([^()]*\))*\)/g, "VAR");
    for (const part of known.replace(/[\w-]+\([^()]*\)/g, "").split(",")) {
      const property = part.trim().split(/\s+/).find((word) => word && !TIMING.test(word));
      const implied = property === undefined && name === "transition" && !STILL.test(expanded) ? "all" : property;
      if (implied && LAYOUT.test(implied)) checkLayout(file, line, `transition on ${implied}`);
    }
  }
  if (scope.some((part) => part.startsWith("@keyframes")) && LAYOUT.test(name)) checkLayout(file, line, `keyframes animate ${name}`);
  if (/^animation(?:-iteration-count)?$/.test(name) && /\binfinite\b/.test(expanded)) {
    report(file, line, "loop", "animation that never stops; keep it only for progress");
  }
  if (name.startsWith("--animate-") && /\binfinite\b/.test(expanded)) {
    report(file, line, "loop", `${name} never stops; keep it only for progress`);
    firstMotion ??= { file, line };
  }
  const reduced = scope.some((part) => part.includes("prefers-reduced-motion"));
  if (reduced && CALMS.test(name)) hasReducedMotion = true;
  if (MOVES.test(name) && !STILL.test(expanded) && !reduced) firstMotion ??= { file, line };
  for (const match of value.matchAll(/cubic-bezier\(([^)]+)\)/g)) {
    const curve = `(${match[1].split(",").map(Number).join(", ")})`;
    if (!curves.has(curve)) curves.set(curve, { file, line });
  }

  const removesOutline = name === "outline" && /^(?:none|0)\b/.test(value);
  if (removesOutline && selector.includes(":focus") && !selector.includes(":not(:focus-visible)")) {
    focusRemovals.push({ file, line, selector, order: focusStyles.length });
  }
  const replacesOutline = /^(?:box-shadow|border(?!.*radius))/.test(name) && selector.includes(":focus");
  const drawsOutline = name.startsWith("outline") && selector.includes(":focus-visible");
  if (!/^(?:none|0(?:px)?)(?:\s+none)?(?:\s*!important)?$/.test(value) && (replacesOutline || drawsOutline)) {
    focusStyles.push({ selector, overridesOutline: name.startsWith("outline") });
  }

  if (name !== "color" && name !== "background" && name !== "background-color") return;
  const key = `${file} ${element ?? ""} ${scope.join(" ")}`;
  if (!colorRules.has(key)) colorRules.set(key, { file, line, selector });
  colorRules.get(key)[name === "color" ? "front" : "back"] = value.replace(/\s*!important$/, "");
}

function checkSpacing(file, line, label, pixels) {
  if (pixels > 2 && pixels % GRID !== 0) report(file, line, "grid", `${label} is not a multiple of ${GRID}px`);
}

function checkLayout(file, line, what) {
  report(file, line, "layout-motion", `${what}; use transform, opacity, or clip-path`);
}

function checkFocus({ file, line, selector, order }) {
  const targets = (text) => text.split(",").map((part) => part.replace(/:focus(?:-visible|-within)?/g, "").trim());
  const shown = focusStyles.some(
    (style, index) =>
      (index >= order || !style.overridesOutline) && targets(selector).every((target) => targets(style.selector).includes(target)),
  );
  if (!shown) report(file, line, "focus", "focus outline removed; show the focus in another way");
}

function checkScriptMotion(file, code) {
  const match = /\.animate\(\s*[[{]/.exec(code);
  if (match) firstMotion ??= { file, line: lineAt(code, match.index) };
}

function checkClasses(file, code) {
  code.split("\n").forEach((text, index) => {
    const line = index + 1;
    const spacing = /(?<![\w-])-?(?:[pm][trblxyse]?|gap(?:-[xy])?|space-[xy])-(?:\[(\d*\.?\d+)(px|rem)\]|(\d+\.5)(?![\w.-]))/g;
    for (const match of text.matchAll(spacing)) {
      const pixels = match[3] ? Number(match[3]) * 4 : toPixels(match[1], match[2]);
      checkSpacing(file, line, match[0], pixels);
    }
    if (/(?<![\w-])transition-all(?![\w-])/.test(text)) report(file, line, "layout-motion", "transition-all; name the properties");
    for (const match of text.matchAll(/(?<![\w-])transition-\[([^\]]+)\]/g)) {
      for (const property of match[1].split(",")) if (LAYOUT.test(property)) checkLayout(file, line, `transition on ${property}`);
    }
    if (/motion-reduce:|motion-safe:/.test(text)) hasReducedMotion = true;
    const loop = /(?<![\w-])animate-(?:(?:spin|ping|pulse|bounce)(?![\w-])|\[[^\]\s]*infinite[^\]\s]*\])/.exec(text);
    if (loop) report(file, line, "loop", `${loop[0]} never stops; keep it only for progress`);
    if (loop || /(?<![\w-])(?:animate-\[|transition-(?:all|transform|\[))/.test(text)) firstMotion ??= { file, line };
  });
}

function checkColorRule({ file, line, selector, front, back }) {
  if (!front || !back || /:disabled|\[disabled|\[aria-disabled/.test(selector) || usesThemedToken(front) || usesThemedToken(back)) return;
  for (const mode of ["light", "dark"]) {
    const colors = [front, back].map((value) => parseColor(resolve(value, base, mode)));
    if (colors.includes(undefined)) return;
    const ratio = contrast(...colors);
    if (ratio >= 4.5) continue;
    report(file, line, "contrast", `${selector} is ${formatRatio(ratio)}:1, ${mode}; text needs 4.5:1, large text 3:1`);
    return;
  }
}

function formatRatio(ratio) {
  return (Math.floor(ratio * 100) / 100).toFixed(2);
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
      if (ratio < minimum) report(file, line, "contrast", `${front} on ${back} is ${formatRatio(ratio)}:1 in ${theme}, ${mode}; the minimum is ${minimum}:1`);
    }
  }
  if (computed === 0) report(files[0], 0, "contrast", `${front} or ${back} is not defined in the files`);
}

function resolve(value, tokens, mode, depth = 0) {
  if (depth > 10) return value;
  const variable = /^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/.exec(value);
  if (variable) return resolve(tokens.get(variable[1])?.value ?? variable[2] ?? "", tokens, mode, depth + 1);
  const lightDark = /^light-dark\(([\s\S]+)\)$/.exec(value);
  if (!lightDark) {
    return value.replace(/var\(\s*(--[\w-]+)\s*\)/g, (text, name) =>
      tokens.has(name) ? resolve(tokens.get(name).value, tokens, mode, depth + 1) : text,
    );
  }
  let nesting = 0;
  const comma = [...lightDark[1]].findIndex((char) => {
    if (char === "(") nesting++;
    if (char === ")") nesting--;
    return char === "," && nesting === 0;
  });
  return resolve((mode === "light" ? lightDark[1].slice(0, comma) : lightDark[1].slice(comma + 1)).trim(), tokens, mode, depth + 1);
}

function parseColor(text) {
  let value = text.trim().toLowerCase();
  value = { black: "#000", white: "#fff" }[value] ?? value;
  if (/^#(?:[\da-f]{3}|[\da-f]{6})$/.test(value)) {
    const hex = value.length === 4 ? [...value.slice(1)].map((digit) => digit + digit).join("") : value.slice(1);
    return [0, 2, 4].map((index) => toLinear(Number.parseInt(hex.slice(index, index + 2), 16) / 255));
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[,/]\s*(?:1(?:\.0+)?|100%))?\s*\)$/.exec(value);
  if (rgb) return rgb.slice(1).map((channel) => toLinear(Number(channel) / 255));
  const hsl = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:\s*[,/]\s*(?:1(?:\.0+)?|100%))?\s*\)$/.exec(value);
  if (hsl) {
    const [hue, saturation, lightness] = [Number(hsl[1]), Number(hsl[2]) / 100, Number(hsl[3]) / 100];
    const chroma = saturation * Math.min(lightness, 1 - lightness);
    return [0, 8, 4].map((offset) => {
      const step = (offset + hue / 30) % 12;
      return toLinear(lightness - chroma * Math.max(-1, Math.min(step - 3, 9 - step, 1)));
    });
  }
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
