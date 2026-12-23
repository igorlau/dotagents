import fs from "node:fs";
import path from "node:path";
import { readBlocks, removeBlock, toLf, upsertBlock } from "./blocks.ts";
import { hash, type Entry } from "./manifest.ts";
import type { Op } from "./targets.ts";

export interface ApplyOptions {
  dryRun: boolean;
  force: boolean;
}

export type ChangeAction = "create" | "update" | "remove" | "add block to" | "update block in" | "remove block from";

export interface Change {
  action: ChangeAction;
  path: string;
}

export interface ApplyResult {
  entries: Entry[];
  changes: Change[];
  problems: string[];
}

export type EntryState = "unchanged" | "missing file" | "missing block" | "modified" | "duplicate blocks";

export function entryState(entry: Entry): EntryState {
  return contentState(entry, read(entry.path));
}

function contentState(entry: Entry, current: string | undefined): EntryState {
  if (current === undefined) return "missing file";
  if (entry.kind === "file") return matches(entry.hash, current) ? "unchanged" : "modified";
  const [block, ...others] = readBlocks(current);
  if (block === undefined) return "missing block";
  if (others.length > 0) return "duplicate blocks";
  return matches(entry.hash, block.trim()) ? "unchanged" : "modified";
}

function matches(expected: string, content: string): boolean {
  return hash(content) === expected || contentHash(content) === expected;
}

function contentHash(content: string): string {
  return hash(toLf(content));
}

// Directories that agents expect to exist; pruning empty parents stops here.
const PRUNE_STOP = new Set(["skills", ".claude", ".agents", ".github", ".codex", ".copilot"]);

// Writes `ops` and removes whatever `previous` owned that `ops` no longer
// includes. Files that changed since dotagents wrote them, and files that
// dotagents never wrote, are left alone unless `force` is set.
export function apply(ops: Op[], previous: Entry[], options: ApplyOptions): ApplyResult {
  const owned = new Map(previous.map((entry) => [entry.path, entry]));
  const result: ApplyResult = { entries: [], changes: [], problems: [] };

  for (const op of ops) {
    const entry = op.kind === "file" ? applyFile(op, owned.get(op.path), options, result) : applyBlock(op, owned.get(op.path), options, result);
    if (entry) result.entries.push(entry);
  }

  const kept = new Set(result.entries.map((entry) => entry.path));
  for (const entry of previous) {
    if (kept.has(entry.path)) continue;
    if (!removeEntry(entry, options, result)) result.entries.push(entry);
  }

  return result;
}

function read(file: string): string | undefined {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : undefined;
}

function write(file: string, content: string, options: ApplyOptions, executable = false): void {
  if (options.dryRun) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  if (executable) fs.chmodSync(file, 0o755);
}

function applyFile(op: Extract<Op, { kind: "file" }>, owned: Entry | undefined, options: ApplyOptions, result: ApplyResult): Entry | undefined {
  const entry: Entry = { path: op.path, kind: "file", hash: contentHash(op.content) };
  const current = read(op.path);
  if (current === undefined) {
    write(op.path, op.content, options, op.executable);
    result.changes.push({ action: "create", path: op.path });
    return entry;
  }
  if (current === op.content) return entry;
  if (!options.force) {
    if (contentState(entry, current) === "unchanged") return entry;
    if (!owned) {
      result.problems.push(`${op.path}: exists and wasn't written by dotagents (use --force to overwrite)`);
      return undefined;
    }
    if (contentState(owned, current) === "modified") {
      result.problems.push(`${op.path}: modified locally, skipped (use --force to overwrite)`);
      return owned;
    }
  }
  write(op.path, op.content, options, op.executable);
  result.changes.push({ action: "update", path: op.path });
  return entry;
}

function applyBlock(op: Extract<Op, { kind: "block" }>, owned: Entry | undefined, options: ApplyOptions, result: ApplyResult): Entry | undefined {
  const body = op.content.trim();
  const entry: Entry = { path: op.path, kind: "block", hash: contentHash(body) };
  const current = read(op.path);
  const blocks = current === undefined ? [] : readBlocks(current);
  const block = blocks[0];
  entry.created = owned?.created ?? current === undefined;
  if (blocks.length > 1) {
    result.problems.push(duplicateBlocks(op.path));
    return owned;
  }
  if (block === body) return entry;
  if (!options.force && contentState(entry, current) === "unchanged") return entry;
  if (!options.force && owned && contentState(owned, current) === "modified") {
    result.problems.push(`${op.path}: dotagents block modified locally, skipped (use --force to overwrite)`);
    return owned;
  }
  write(op.path, upsertBlock(current, body), options);
  result.changes.push({ action: block === undefined ? "add block to" : "update block in", path: op.path });
  return entry;
}

// Returns true when the entry no longer needs tracking.
function removeEntry(entry: Entry, options: ApplyOptions, result: ApplyResult): boolean {
  const current = read(entry.path);
  const state = contentState(entry, current);
  if (current === undefined || state === "missing block") return true;
  if (state === "duplicate blocks") {
    result.problems.push(duplicateBlocks(entry.path));
    return false;
  }
  if (state === "modified" && !options.force) {
    const subject = entry.kind === "file" ? "" : "dotagents block ";
    result.problems.push(`${entry.path}: ${subject}modified locally, not removed (use --force to remove)`);
    return false;
  }

  if (entry.kind === "file") {
    if (!options.dryRun) {
      fs.rmSync(entry.path);
      prune(path.dirname(entry.path));
    }
    result.changes.push({ action: "remove", path: entry.path });
    return true;
  }

  const rest = removeBlock(current);
  if (rest === "" && entry.created) {
    if (!options.dryRun) fs.rmSync(entry.path);
    result.changes.push({ action: "remove", path: entry.path });
  } else {
    write(entry.path, rest, options);
    result.changes.push({ action: "remove block from", path: entry.path });
  }
  return true;
}

export function duplicateBlocks(file: string): string {
  return `${file}: has more than one dotagents block. Delete all blocks but one. Then run the command again.`;
}

function prune(dir: string): void {
  while (!PRUNE_STOP.has(path.basename(dir)) && fs.existsSync(dir) && fs.readdirSync(dir).length === 0) {
    fs.rmdirSync(dir);
    dir = path.dirname(dir);
  }
}
