// Hook for the start of a session. It tells the agent where `.dotagents/` is,
// or what is wrong with it.
import fs from "node:fs";
import { findConfig } from "../../shared/config.mjs";

const input = JSON.parse(fs.readFileSync(0, "utf8") || "{}");
const { dir, mode, problems } = findConfig(input.cwd ?? process.cwd());

console.log(JSON.stringify(report()));

function report() {
  if (problems.length > 0) {
    const text = `The dotagents configuration has a problem. A skill that needs it must stop and offer the setup skill. ${problems.join(" ")}`;
    return { hookSpecificOutput: { additionalContext: text, hookEventName: "SessionStart" }, systemMessage: text };
  }
  if (!dir) return {};
  return { hookSpecificOutput: { additionalContext: `The dotagents configuration is in ${dir} (mode: ${mode}).`, hookEventName: "SessionStart" } };
}
