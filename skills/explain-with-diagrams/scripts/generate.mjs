import fs from "node:fs";
import path from "node:path";

const TEMPLATE = new URL("./template.json", import.meta.url);
const MAX_BOXES = 9;
const BOX_WIDTH = 260;
const ROW_GAP = 100;
const CHAR_WIDTH = 10;
const LINE_HEIGHT = 24;
const ARROW_CHAR_WIDTH = 9;
const NOTE_WIDTH = 200;
const STYLES = ["map", "steps"];
const ID = /^[A-Za-z0-9_-]+$/;
const INDEX_DIGITS = "123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

class ContentError extends Error {}

const need = (condition, message) => {
  if (!condition) throw new ContentError(message);
};

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isCell = (value) => Number.isInteger(value) && value >= 0;

const richText = (text) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] });

function lineCount(text, width) {
  const lines = text.split(" ").reduce((acc, word) => {
    const last = acc.at(-1);
    if (last !== undefined && (last.length + word.length + 1) * CHAR_WIDTH <= width) acc[acc.length - 1] = `${last} ${word}`;
    else acc.push(word);
    return acc;
  }, []);
  return lines.reduce((count, line) => count + Math.max(1, Math.ceil((line.length * CHAR_WIDTH) / width)), 0);
}

function checkPage(page, where) {
  need(page !== null && typeof page === "object", `${where} must be an object`);
  need(isText(page.name), `${where} needs a name`);
  need(STYLES.includes(page.style), `${where} style must be "map" or "steps"`);
  need(isText(page.title), `${where} needs a title`);
  need(isText(page.key), `${where} needs a key`);
  need(Array.isArray(page.boxes) && page.boxes.length > 0, `${where} needs at least one box`);
  need(page.boxes.length <= MAX_BOXES, `${where} has ${page.boxes.length} boxes. Split it into pages of ${MAX_BOXES} boxes or fewer.`);
  need(Array.isArray(page.arrows), `${where} needs an arrows list`);

  const ids = new Set();
  const cells = new Set();
  for (const box of page.boxes) {
    need(box !== null && typeof box === "object", `${where} has a box that is not an object`);
    need(typeof box.id === "string" && ID.test(box.id), `${where} has a box id "${box.id}". Use letters, digits, "-", and "_".`);
    need(!ids.has(box.id), `${where} has two boxes with the id "${box.id}"`);
    need(isText(box.label), `${where} box "${box.id}" needs a label`);
    need(box.note === undefined || isText(box.note), `${where} box "${box.id}" has a note that is not text`);
    need(box.risk === undefined || isText(box.risk), `${where} box "${box.id}" has a risk that is not text`);
    ids.add(box.id);
    if (page.style === "steps") continue;
    need(isCell(box.column) && isCell(box.row), `${where} box "${box.id}" needs a column and a row, both whole numbers from 0`);
    need(box.note === undefined && box.risk === undefined, `${where} box "${box.id}" has a note. Notes are only for the steps style.`);
    const cell = `${box.column}/${box.row}`;
    need(!cells.has(cell), `${where} puts two boxes in column ${box.column}, row ${box.row}`);
    cells.add(cell);
  }

  for (const arrow of page.arrows) {
    need(arrow !== null && typeof arrow === "object", `${where} has an arrow that is not an object`);
    need(ids.has(arrow.from), `${where} has an arrow from "${arrow.from}", and no box has that id`);
    need(ids.has(arrow.to), `${where} has an arrow to "${arrow.to}", and no box has that id`);
    need(arrow.from !== arrow.to, `${where} has an arrow from "${arrow.from}" to itself`);
    need(arrow.label === undefined || typeof arrow.label === "string", `${where} has an arrow with a label that is not text`);
  }
}

function gapAfter(arrows) {
  const labels = arrows.map((arrow) => (arrow.label ?? "").length * ARROW_CHAR_WIDTH + 50);
  return Math.max(80, ...labels);
}

function layout(page, height) {
  if (page.style === "steps") {
    const xs = page.boxes.reduce((acc, box) => [...acc, acc.at(-1) + BOX_WIDTH + gapAfter(page.arrows.filter((arrow) => arrow.from === box.id))], [0]);
    return {
      bottom: height + 310,
      positions: new Map(page.boxes.map((box, i) => [box.id, { x: xs[i], y: 0 }])),
    };
  }
  const columnOf = new Map(page.boxes.map((box) => [box.id, box.column]));
  const lastColumn = Math.max(...page.boxes.map((box) => box.column));
  const lastRow = Math.max(...page.boxes.map((box) => box.row));
  const columnX = [0];
  for (let column = 0; column < lastColumn; column++) {
    const leaving = page.arrows.filter((arrow) => columnOf.get(arrow.from) === column && columnOf.get(arrow.to) > column);
    columnX.push(columnX[column] + BOX_WIDTH + gapAfter(leaving));
  }
  return {
    bottom: lastRow * (height + ROW_GAP) + height + 60,
    positions: new Map(page.boxes.map((box) => [box.id, { x: columnX[box.column], y: box.row * (height + ROW_GAP) }])),
  };
}

function drawPage(file, samples, page, number) {
  const pageId = `page:${number}`;
  const prefix = `${number}-`;
  let count = 0;
  file.records.push({ id: pageId, index: `a${INDEX_DIGITS[number - 1]}`, meta: {}, name: page.name, typeName: "page" });

  const add = (kind, id, x, y, props) => {
    need(count < INDEX_DIGITS.length, `Page "${page.name}" has too many shapes. Split it into pages.`);
    const index = `a${INDEX_DIGITS[count++]}`;
    file.records.push({ ...samples[kind], id: `shape:${prefix}${id}`, index, parentId: pageId, x, y, props: { ...samples[kind].props, ...props } });
  };

  const height = Math.max(90, ...page.boxes.map((box) => lineCount(box.label, BOX_WIDTH - 32) * LINE_HEIGHT + 40));
  const { bottom, positions } = layout(page, height);

  add("text", "title", 0, -110, { richText: richText(page.title), size: "l" });
  for (const box of page.boxes) {
    const { x, y } = positions.get(box.id);
    add("geo", `box-${box.id}`, x, y, { h: height, richText: richText(box.label), w: BOX_WIDTH });
    const note = box.risk ?? box.note;
    if (note) add("note", `note-${box.id}`, x + (BOX_WIDTH - NOTE_WIDTH) / 2, y + height + 50, { color: box.risk ? "red" : "yellow", richText: richText(note) });
  }
  add("text", "key", 0, bottom, { richText: richText(page.key) });

  page.arrows.forEach((arrow, i) => {
    add("arrow", `arrow-${i}`, 0, 0, { richText: richText(arrow.label ?? "") });
    for (const [terminal, boxId] of [["start", arrow.from], ["end", arrow.to]]) {
      file.records.push({
        ...samples.binding,
        fromId: `shape:${prefix}arrow-${i}`,
        id: `binding:${prefix}arrow-${i}-${terminal}`,
        props: { ...samples.binding.props, terminal },
        toId: `shape:${prefix}box-${boxId}`,
      });
    }
  });
}

function generate(content) {
  need(content !== null && typeof content === "object", "The content must be an object with a pages list");
  need(Array.isArray(content.pages) && content.pages.length > 0, "The content needs a pages list with at least one page");
  need(content.pages.length <= INDEX_DIGITS.length, `The content has too many pages. Use ${INDEX_DIGITS.length} or fewer.`);
  content.pages.forEach((page, i) => checkPage(page, `Page ${i + 1}`));

  const { samples, ...file } = JSON.parse(fs.readFileSync(TEMPLATE, "utf8"));
  content.pages.forEach((page, i) => drawPage(file, samples, page, i + 1));
  return file;
}

function main() {
  const [input, output] = process.argv.slice(2);
  need(input !== undefined && output !== undefined, "Usage: node generate.mjs <content.json> <output.tldr>");
  need(fs.existsSync(input), `The content file "${input}" does not exist`);

  let content;
  try {
    content = JSON.parse(fs.readFileSync(input, "utf8"));
  } catch (error) {
    throw new ContentError(`The content file "${input}" is not valid JSON: ${error.message}`);
  }

  const file = generate(content);
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(file));
  console.log(`Wrote ${output}`);
}

try {
  main();
} catch (error) {
  if (!(error instanceof ContentError)) throw error;
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
