import fs from "node:fs";
import path from "node:path";
import { stateDir } from "./user-files.mjs";

function recordsFile() {
  return path.join(stateDir(), "compress.jsonl");
}

export function appendRecord(record) {
  fs.mkdirSync(stateDir(), { recursive: true });
  fs.appendFileSync(recordsFile(), `${JSON.stringify(record)}\n`);
}

export function readRecords() {
  const file = recordsFile();
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
}
