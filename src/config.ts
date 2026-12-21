import fs from "node:fs";
import path from "node:path";
import { git, mainCheckout, repoRoot } from "./git.ts";

export const CONFIG_DIR = ".dotagents";

const ISSUE_TRACKER = "issue-tracker.md";
const FIXED_LINES: Record<string, { line: RegExp; expected: string }> = {
  [ISSUE_TRACKER]: { line: /^Mode: (github|local)$/m, expected: "`Mode: github` or `Mode: local`" },
  "close-process.md": { line: /^Production: (merge|release|deploy|confirm)$/m, expected: "`Production: merge`, `release`, `deploy`, or `confirm`" },
  "domain.md": { line: /^Domain docs: (yes|no)$/m, expected: "`Domain docs: yes` or `Domain docs: no`" },
};

export interface Config {
  dir?: string;
  mode?: "github" | "local";
  problems: string[];
}

/** Finds `.dotagents/` in the current checkout, then in the main checkout, and checks it. */
export function findConfig(cwd: string): Config {
  const root = repoRoot(cwd);
  if (!root) return { problems: [] };
  const checkout = [root, mainCheckout(root)].find((candidate) => candidate && fs.existsSync(path.join(candidate, CONFIG_DIR)));
  if (!checkout) return { problems: excludeNamesConfig(root) ? [`${CONFIG_DIR}/ is gone, and .git/info/exclude still names it. Someone deleted it. Run the setup skill.`] : [] };

  const dir = path.join(checkout, CONFIG_DIR);
  const problems = Object.entries(FIXED_LINES).flatMap(([name, { line, expected }]) => {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) return [`${file}: missing. Run the setup skill.`];
    return line.test(fs.readFileSync(file, "utf8")) ? [] : [`${file}: needs the line ${expected}. Run the setup skill.`];
  });
  const mode = readMode(dir);
  if (mode === "local") problems.push(...visibleFiles(checkout));
  if (mode === "github" && !canTrack(checkout, dir)) {
    problems.push(`${dir}: GitHub mode, but Git cannot track the configuration. Remove it from .git/info/exclude and delete ${CONFIG_DIR}/.git.`);
  }
  return { dir, mode, problems };
}

function canTrack(checkout: string, dir: string): boolean {
  const ignored = git(checkout, ["check-ignore", "-q", "--", `${CONFIG_DIR}/${ISSUE_TRACKER}`]) !== undefined;
  return !ignored && !fs.existsSync(path.join(dir, ".git"));
}

function readMode(dir: string): Config["mode"] {
  const file = path.join(dir, ISSUE_TRACKER);
  if (!fs.existsSync(file)) return undefined;
  return FIXED_LINES[ISSUE_TRACKER].line.exec(fs.readFileSync(file, "utf8"))?.[1] as Config["mode"];
}

function excludeNamesConfig(root: string): boolean {
  const file = git(root, ["rev-parse", "--path-format=absolute", "--git-path", "info/exclude"]);
  if (!file || !fs.existsSync(file)) return false;
  return fs.readFileSync(file, "utf8").split(/\r?\n/).some((line) => /^\/?\.dotagents\/?$/.test(line.trim()));
}

function visibleFiles(checkout: string): string[] {
  const visible = git(checkout, ["ls-files", "--cached", "--others", "--exclude-standard", "--", CONFIG_DIR]);
  if (!visible) return [];
  return [`${path.join(checkout, CONFIG_DIR)}: local mode, but Git can see ${visible.split("\n").join(", ")}. Add ${CONFIG_DIR}/ to .git/info/exclude.`];
}
