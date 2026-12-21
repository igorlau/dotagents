// Hook for the start of a session. It tells the agent where `.dotagents/` is,
// or what is wrong with it. The npm package does not ship claude/, so this
// repeats the lookup of src/config.ts. A repository with no trace of the
// configuration gets no message.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CONFIG_DIR = ".dotagents";
const FIXED_LINES = {
  "issue-tracker.md": /^Mode: (github|local)$/m,
  "close-process.md": /^Production: (merge|release|deploy|confirm)$/m,
  "domain.md": /^Domain docs: (yes|no)$/m,
};

const input = JSON.parse(fs.readFileSync(0, "utf8") || "{}");
const { dir, mode, problems } = findConfig(input.cwd ?? process.cwd());

let output = {};
if (problems.length > 0) {
  const text = `The dotagents configuration has a problem. A skill that needs it must stop and offer setup. ${problems.join(" ")}`;
  output = {
    hookSpecificOutput: { additionalContext: text, hookEventName: "SessionStart" },
    systemMessage: text,
  };
} else if (dir) {
  output = {
    hookSpecificOutput: {
      additionalContext: `The dotagents configuration is in ${dir} (mode: ${mode}).`,
      hookEventName: "SessionStart",
    },
  };
}
console.log(JSON.stringify(output));

function git(cwd, args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

function findConfig(cwd) {
  const root = git(cwd, ["rev-parse", "--show-toplevel"]);
  if (!root) return { problems: [] };
  const main = git(root, ["worktree", "list", "--porcelain"])?.match(/^worktree (.+)$/m)?.[1];
  const checkout = [root, main].find((candidate) => candidate && fs.existsSync(path.join(candidate, CONFIG_DIR)));
  if (!checkout) {
    return { problems: excludeNamesConfig(root) ? [`${CONFIG_DIR}/ is gone, and .git/info/exclude still names it. Someone deleted it.`] : [] };
  }
  const dir = path.join(checkout, CONFIG_DIR);
  const problems = [];
  let mode;
  for (const [name, line] of Object.entries(FIXED_LINES)) {
    const file = path.join(dir, name);
    const match = fs.existsSync(file) ? line.exec(fs.readFileSync(file, "utf8")) : undefined;
    if (!match) problems.push(`${file} is missing or has no valid fixed line.`);
    if (name === "issue-tracker.md") mode = match?.[1];
  }
  return { dir, mode, problems };
}

function excludeNamesConfig(root) {
  const file = git(root, ["rev-parse", "--path-format=absolute", "--git-path", "info/exclude"]);
  if (!file || !fs.existsSync(file)) return false;
  return fs.readFileSync(file, "utf8").split(/\r?\n/).some((line) => /^\/?\.dotagents\/?$/.test(line.trim()));
}
