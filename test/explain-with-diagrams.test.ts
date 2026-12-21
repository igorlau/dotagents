import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("../skills/explain-with-diagrams/scripts/generate.mjs", import.meta.url));

interface Box {
  id: string;
  label: string;
  column?: number;
  note?: string;
  risk?: string;
  row?: number;
}

interface Page {
  arrows: { from: string; label?: string; to: string }[];
  boxes: Box[];
  key: string;
  name: string;
  style: "map" | "steps";
  title: string;
}

interface TldrRecord {
  fromId?: string;
  id: string;
  index?: string;
  parentId?: string;
  props?: { h?: number; richText?: unknown };
  toId?: string;
  type?: string;
  typeName: string;
  x?: number;
  y?: number;
}

interface TldrFile {
  records: TldrRecord[];
  schema: unknown;
  tldrawFileFormatVersion: number;
}

let dir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "dotagents-diagram-"));
});
afterEach(() => {
  fs.rmSync(dir, { force: true, recursive: true });
});

const steps = (): Page => ({
  arrows: [{ from: "a", label: "then", to: "b" }],
  boxes: [
    { id: "a", label: "1. Rename directories", note: "Skills and agents." },
    { id: "b", label: "2. Release", risk: "Risk: test first." },
  ],
  key: "Key: a box is a step.",
  name: "Steps",
  style: "steps",
  title: "Change steps",
});

const map = (): Page => ({
  arrows: [{ from: "cli", label: "reads", to: "skills" }, { from: "cli", to: "rules" }],
  boxes: [
    { column: 0, id: "cli", label: "CLI", row: 0 },
    { column: 1, id: "skills", label: "Skills", row: 0 },
    { column: 1, id: "rules", label: "Rules", row: 1 },
  ],
  key: "Key: a box is a part.",
  name: "Map",
  style: "map",
  title: "Map of the repository",
});

function run(content: unknown, out = path.join(dir, "out", "test.tldr")) {
  const input = path.join(dir, "content.json");
  fs.writeFileSync(input, typeof content === "string" ? content : JSON.stringify(content));
  const result = spawnSync(process.execPath, [SCRIPT, input, out], { encoding: "utf8" });
  return { out, status: result.status, stderr: result.stderr };
}

function generated(content: unknown): TldrFile {
  const result = run(content);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(fs.readFileSync(result.out, "utf8"));
}

const shape = (file: TldrFile, id: string) => {
  const found = file.records.find((record) => record.id === id);
  assert.ok(found, `missing record ${id}`);
  return found;
};

test("a content JSON gives a valid tldr file", () => {
  const file = generated({ pages: [steps()] });

  assert.equal(file.tldrawFileFormatVersion, 1);
  assert.ok(file.schema);
  const ids = file.records.map((record) => record.id);
  assert.equal(new Set(ids).size, ids.length);
  const pages = new Set(file.records.filter((record) => record.typeName === "page").map((record) => record.id));
  for (const record of file.records.filter((item) => item.typeName === "shape")) assert.ok(pages.has(record.parentId ?? ""), record.id);
  assert.deepEqual(
    file.records.filter((record) => record.typeName === "binding").map((record) => [record.fromId, record.toId]),
    [["shape:1-arrow-0", "shape:1-box-a"], ["shape:1-arrow-0", "shape:1-box-b"]],
  );
  for (const record of file.records.filter((item) => item.typeName === "binding")) {
    shape(file, record.fromId ?? "");
    shape(file, record.toId ?? "");
  }
});

test("steps run from left to right with the notes below", () => {
  const file = generated({ pages: [steps()] });

  const first = shape(file, "shape:1-box-a");
  const second = shape(file, "shape:1-box-b");
  assert.ok((second.x ?? 0) > (first.x ?? 0));
  assert.equal(first.y, second.y);
  assert.ok((shape(file, "shape:1-note-a").y ?? 0) > (first.y ?? 0) + (first.props?.h ?? 0));
  assert.ok(shape(file, "shape:1-note-b"));
});

test("a map puts each box at its column and row", () => {
  const file = generated({ pages: [map()] });

  const cli = shape(file, "shape:1-box-cli");
  const skills = shape(file, "shape:1-box-skills");
  const rules = shape(file, "shape:1-box-rules");
  assert.ok((skills.x ?? 0) > (cli.x ?? 0));
  assert.equal(skills.x, rules.x);
  assert.ok((rules.y ?? 0) > (skills.y ?? 0));
  assert.ok((shape(file, "shape:1-key").y ?? 0) > (rules.y ?? 0));
});

test("a long label gives a taller box", () => {
  const page = steps();
  const short = generated({ pages: [page] });
  page.boxes[0].label = "A long label that wraps over several lines inside the box, so the box must grow to hold every word";
  const long = generated({ pages: [page] });

  assert.ok((shape(long, "shape:1-box-a").props?.h ?? 0) > (shape(short, "shape:1-box-a").props?.h ?? 0));
});

test("each page gets its own page record and its own shape ids", () => {
  const file = generated({ pages: [steps(), map()] });

  assert.equal(file.records.filter((record) => record.typeName === "page").length, 2);
  shape(file, "shape:1-box-a");
  shape(file, "shape:2-box-cli");
  assert.equal(new Set(file.records.map((record) => record.id)).size, file.records.length);
});

test("the script creates the folder of the output file", () => {
  const out = path.join(dir, ".dotagents", "diagrams", "new.tldr");

  assert.equal(run({ pages: [steps()] }, out).status, 0);
  assert.ok(fs.existsSync(out));
});

function failsWith(content: unknown, message: RegExp) {
  const result = run(content);
  assert.equal(result.status, 1);
  assert.match(result.stderr, message);
  assert.doesNotMatch(result.stderr, /\n\s+at /);
  assert.equal(fs.existsSync(result.out), false);
}

test("an arrow to a missing box fails with a clear error", () => {
  const page = steps();
  page.arrows.push({ from: "a", to: "ghost" });

  failsWith({ pages: [page] }, /arrow to "ghost", and no box has that id/);
});

test("content that is not JSON fails with a clear error", () => {
  failsWith("{ not json", /is not valid JSON/);
});

test("an invalid content JSON fails with a clear error", () => {
  const duplicate = steps();
  duplicate.boxes[1].id = "a";
  const unknownStyle = { ...steps(), style: "tree" };
  const noColumn = map();
  delete noColumn.boxes[0].column;
  const sameCell = map();
  sameCell.boxes[2].row = 0;
  sameCell.boxes[2].column = 1;
  const note = map();
  note.boxes[0].note = "Text.";
  const crowded = steps();
  crowded.boxes = Array.from({ length: 10 }, (_, i) => ({ id: `s${i}`, label: `Step ${i}` }));
  crowded.arrows = [];

  failsWith({ pages: [duplicate] }, /two boxes with the id "a"/);
  failsWith({ pages: [unknownStyle] }, /style must be "map" or "steps"/);
  failsWith({ pages: [noColumn] }, /needs a column and a row/);
  failsWith({ pages: [sameCell] }, /two boxes in column 1, row 0/);
  failsWith({ pages: [note] }, /Notes are only for the steps style/);
  const loop = steps();
  loop.arrows.push({ from: "a", to: "a" });
  const badNote = steps();
  badNote.boxes[0].note = 5 as unknown as string;

  failsWith({ pages: [loop] }, /from "a" to itself/);
  failsWith({ pages: [badNote] }, /note that is not text/);
  failsWith({ pages: [crowded] }, /has 10 boxes. Split it into pages/);
  failsWith({ pages: [] }, /needs a pages list/);
  failsWith({}, /needs a pages list/);
});

test("a call without arguments prints the usage", () => {
  const result = spawnSync(process.execPath, [SCRIPT], { encoding: "utf8" });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Usage: node generate.mjs/);
});
