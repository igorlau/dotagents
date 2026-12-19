// PROTOTYPE. The agent writes only content.json. The script owns sizes, ids, order, bindings and checks.
// usage: node generate.mjs <content.json> <out.tldr>
import fs from "node:fs";
import assert from "node:assert";
const [input, out] = process.argv.slice(2);
const { samples, ...file } = JSON.parse(fs.readFileSync(new URL("../template.json", import.meta.url)));
const c = JSON.parse(fs.readFileSync(input));

const ids = new Set(c.steps.map((s) => s.id));
assert(ids.size === c.steps.length, "duplicate step id");
for (const [from, to] of c.arrows) assert(ids.has(from) && ids.has(to), `arrow ${from} to ${to} names a missing step`);

// size "s" sans text: about 10px for each character, 24px for each line
const lines = (text, width) => text.split(" ").reduce((acc, word) => {
  const last = acc.at(-1);
  if (last && (last.length + word.length + 1) * 10 <= width) acc[acc.length - 1] = `${last} ${word}`;
  else acc.push(word);
  return acc;
}, []).reduce((n, line) => n + Math.max(1, Math.ceil((line.length * 10) / width)), 0);

const W = 260;
const H = Math.max(90, ...c.steps.map((s) => lines(s.label, W - 32) * 24 + 40));
const gapAfter = (id) => Math.max(80, ...c.arrows.filter(([from]) => from === id).map(([, , label]) => (label?.length ?? 0) * 9 + 50));
const xs = c.steps.reduce((acc, s) => [...acc, acc.at(-1) + W + gapAfter(s.id)], [0]);

const rich = (t) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: t }] }] });
const digits = "123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
let n = 0;
const nextIndex = () => (n < digits.length ? "a" + digits[n++] : assert.fail("too many shapes for one page"));
const add = (kind, id, x, y, props) => file.records.push({ ...samples[kind], id, x, y, index: nextIndex(), props: { ...samples[kind].props, ...props } });

add("text", "shape:title", 0, -110, { richText: rich(c.title), size: "l" });
c.steps.forEach((s, i) => {
  add("geo", "shape:" + s.id, xs[i], 0, { w: W, h: H, richText: rich(s.label) });
  const note = s.risk ?? s.note;
  if (note) add("note", "shape:n" + s.id, xs[i] + (W - 200) / 2, H + 50, { richText: rich(note), color: s.risk ? "red" : "yellow" });
});
add("text", "shape:key", 0, H + 310, { richText: rich(c.key) });
c.arrows.forEach(([from, to, label = ""], i) => {
  add("arrow", "shape:a" + i, 0, 0, { richText: rich(label) });
  for (const [terminal, key] of [["start", from], ["end", to]])
    file.records.push({ ...samples.binding, id: `binding:a${i}${terminal}`, fromId: "shape:a" + i, toId: "shape:" + key, props: { ...samples.binding.props, terminal } });
});
fs.writeFileSync(out, JSON.stringify(file));
