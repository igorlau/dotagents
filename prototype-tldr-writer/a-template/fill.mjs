// PROTOTYPE. Stands in for an agent that copies the template records and picks sizes by eye:
// fixed 220x90 boxes on a fixed 340 grid, no measurement, no check.
import fs from "node:fs";
const here = new URL("..", import.meta.url);
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, here)));
const { samples, ...file } = read("template.json");
const c = read("content.json");
const rich = (t) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: t }] }] });
let n = 0;
const add = (kind, id, x, y, props) => file.records.push({ ...samples[kind], id, x, y, index: "a" + String(++n).padStart(2, "0").replace(/0$/, "V"), props: { ...samples[kind].props, ...props } });
add("text", "shape:title", 0, -110, { richText: rich(c.title), size: "l" });
add("text", "shape:key", 0, 400, { richText: rich(c.key) });
c.steps.forEach((s, i) => {
  add("geo", "shape:" + s.id, i * 340, 0, { richText: rich(s.label) });
  add("note", "shape:n" + s.id, i * 340 + 10, 140, { richText: rich(s.note ?? s.risk), color: s.risk ? "red" : "yellow" });
});
c.arrows.forEach(([from, to, label], i) => {
  add("arrow", "shape:a" + i, 0, 0, { richText: rich(label) });
  for (const [terminal, key] of [["start", from], ["end", to]])
    file.records.push({ ...samples.binding, id: `binding:a${i}${terminal}`, fromId: "shape:a" + i, toId: "shape:" + key, props: { ...samples.binding.props, terminal } });
});
fs.writeFileSync(new URL("a-template/steps.tldr", here), JSON.stringify(file));
