import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const USAGE = `Usage: node worktrees.mjs <command> --slug <slug>
  start --base <commit>
  add <id>...
  merge --ticket <id> [--attempt <n>]
  remove`;
const GATE = fileURLToPath(new URL("gate.mjs", import.meta.url));

const { command, tickets, slug, base, ticket, attempt } = readArgs();
const dir = path.join(".tmp", "implement-spec", slug);
const integration = path.join(dir, "integration");
const branch = `spec/${slug}`;

if (command === "start" && base) {
  git(".", "worktree", "add", "-b", branch, integration, base);
  process.exit(0);
}
if (command === "add" && tickets.length) {
  for (const id of tickets) git(".", "worktree", "add", "-b", ticketBranch(id), path.join(dir, id), branch);
  process.exit(0);
}
if (command === "merge" && ticket) merge(ticket);
if (command === "remove") {
  git(".", "worktree", "remove", integration);
  process.exit(0);
}
fail(USAGE);

function merge(id) {
  const worktree = path.join(dir, id);
  if (!fs.existsSync(worktree)) fail(`Ticket ${id} has no worktree at ${worktree}.`);

  const update = spawnSync("git", ["merge", "--no-edit", branch], { cwd: worktree, encoding: "utf8" });
  if (update.status !== 0) {
    const conflicts = git(worktree, "diff", "--name-only", "--diff-filter=U");
    if (!conflicts) fail(update.stderr || update.stdout);
    console.log(`merge conflict ticket=${id} files=${conflicts.split("\n").join(",")}`);
    process.exit(4);
  }

  const uncommitted = git(worktree, "status", "--porcelain");
  if (uncommitted) fail(`Commit or remove the uncommitted files in ${worktree} first:\n${uncommitted}`);

  const log = path.resolve(dir, `gate-${id}-${attempt}.log`);
  const gate = spawnSync(process.execPath, [GATE, "--ticket", id, "--attempt", attempt, "--log", log], { cwd: worktree, stdio: "inherit" });
  if (gate.status !== 0) process.exit(gate.status ?? 2);

  git(integration, "merge", "--no-ff", ticketBranch(id), "-m", `merge ticket ${id}`);
  console.log(`merged ticket=${id}`);
  git(".", "worktree", "remove", worktree);
  process.exit(0);
}

function ticketBranch(id) {
  return `spec-ticket/${slug}/${id}`;
}

function git(cwd, ...args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  if (result.status !== 0) fail(`git ${args.join(" ")}: ${result.stderr || result.error?.message}`);
  return result.stdout.trim();
}

function readArgs() {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: { slug: { type: "string" }, base: { type: "string" }, ticket: { type: "string" }, attempt: { type: "string", default: "1" } },
    });
    const [command, ...tickets] = positionals;
    const { slug } = values;
    if (slug) return { ...values, slug, command, tickets };
  } catch (error) {
    fail(`${error.message}\n${USAGE}`);
  }
  fail(USAGE);
}

function fail(message) {
  console.error(message);
  process.exit(2);
}
