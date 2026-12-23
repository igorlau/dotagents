import assert from "node:assert/strict";
import { test } from "node:test";
import { BLOCK_END, BLOCK_START, readBlocks, removeBlock, upsertBlock } from "../src/blocks.ts";

const CRLF_FILE = ["# Mine", "", BLOCK_START, "one", "two", BLOCK_END, "after", ""].join("\r\n");

test("reads the block of a CRLF file with LF line endings", () => {
  assert.deepEqual(readBlocks(CRLF_FILE), ["one\ntwo"]);
});

test("updates the one block of a CRLF file and keeps CRLF", () => {
  const result = upsertBlock(CRLF_FILE, "three\nfour");

  assert.equal(result, ["# Mine", "", BLOCK_START, "three", "four", BLOCK_END, "after", ""].join("\r\n"));
});

test("adds a CRLF block to a CRLF file without one", () => {
  const result = upsertBlock("# Mine\r\n\r\n", "one");

  assert.equal(result, ["# Mine", "", BLOCK_START, "one", BLOCK_END, ""].join("\r\n"));
});

test("removes the block of a CRLF file and keeps the other text", () => {
  assert.equal(removeBlock(CRLF_FILE), "# Mine\r\nafter\r\n");
});
