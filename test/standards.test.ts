import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { checkStandards } from "../scripts/standards.ts";

const STANDARD = `### no-async-suffix

- Condition: technology React
- Avoid: a function name that ends with \`Async\`.
- Instead: name the function for what it does.

Bad:

\`\`\`ts
function loadAsync() {}
\`\`\`

Good:

\`\`\`ts
function load() {}
\`\`\`
`;

const catalog = (...standards: string[]) => `# Catalog\n\n## Naming\n\n${standards.join("\n")}`;

const messages = (text: string) => checkStandards(text).map((problem) => problem.message);

describe("checkStandards", () => {
  test("accepts a complete standard", () => {
    assert.deepEqual(checkStandards(catalog(STANDARD)), []);
  });

  test("reports a standard with a missing part", () => {
    const parts: [string, string][] = [
      ["- Condition: technology React\n", "has no condition"],
      ["- Avoid: a function name that ends with `Async`.\n", 'has no "Avoid" text'],
      ["- Instead: name the function for what it does.\n", 'has no "Instead" text'],
      ["Bad:\n\n```ts\nfunction loadAsync() {}\n```\n", 'needs one "Bad" example'],
      ["function load() {}\n", 'needs one "Good" example'],
    ];

    for (const [part, message] of parts) {
      assert.deepEqual(messages(catalog(STANDARD.replace(part, ""))), [`standard "no-async-suffix" ${message}`]);
    }
  });

  test("reports a standard with an unknown condition", () => {
    const text = catalog(STANDARD.replace("technology React", "sometimes"));

    assert.deepEqual(checkStandards(text), [{ line: 5, message: 'standard "no-async-suffix" has the unknown condition "sometimes"' }]);
  });

  test("reports a repeated standard name", () => {
    assert.deepEqual(messages(catalog(STANDARD, STANDARD)), ['standard "no-async-suffix" repeats the name of another standard']);
  });

  test("reports a name that repeats across the files of a catalog", () => {
    const names = new Set<string>();

    assert.deepEqual(checkStandards(catalog(STANDARD), names), []);
    assert.deepEqual(checkStandards(catalog(STANDARD), names), [{ line: 5, message: 'standard "no-async-suffix" repeats the name of another standard' }]);
  });
});
