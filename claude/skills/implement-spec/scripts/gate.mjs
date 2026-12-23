import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { checkCommand, testCommand } from "../../../../shared/repo-commands.mjs";

const USAGE = "Usage: node gate.mjs --ticket <id> --log <file> [--attempt <n>]";
const MAX_ATTEMPTS = 3;
const MAX_OUTPUT = 64 * 1024 * 1024;

const { ticket, log, attempt } = readArgs();
const cwd = process.cwd();

const commands = [
  ["check", checkCommand(cwd)],
  ["test", testCommand(cwd)],
];
let reason = commands.some(([, command]) => command) ? undefined : "no-commands";
const output = [];
for (const [name, command] of commands) {
  if (!command) {
    output.push(`No ${name} command.\n`);
    continue;
  }
  const [program, ...args] = command;
  const result = spawnSync(program, args, { cwd, encoding: "utf8", maxBuffer: MAX_OUTPUT, shell: process.platform === "win32" });
  output.push(`$ ${command.join(" ")}\n${result.stdout ?? ""}${result.stderr ?? ""}${result.error?.message ?? ""}\nExit code: ${result.status}\n`);
  if (result.status !== 0) reason ??= name;
}
fs.mkdirSync(path.dirname(path.resolve(log)), { recursive: true });
fs.writeFileSync(log, output.join("\n"));

if (!reason) {
  console.log(`gate pass ticket=${ticket} attempt=${attempt} log=${log}`);
  process.exit(0);
}
if (attempt >= MAX_ATTEMPTS) {
  console.log(`gate stop ticket=${ticket} attempt=${attempt} log=${log} reason=${reason}`);
  process.exit(3);
}
console.log(`gate fail ticket=${ticket} attempt=${attempt} log=${log} reason=${reason}`);
process.exit(1);

function readArgs() {
  try {
    const { values } = parseArgs({ options: { ticket: { type: "string" }, log: { type: "string" }, attempt: { type: "string", default: "1" } } });
    const attempt = Number(values.attempt);
    if (values.ticket && values.log && Number.isInteger(attempt) && attempt >= 1) return { ticket: values.ticket, log: values.log, attempt };
  } catch (error) {
    usage(`${error.message}\n${USAGE}`);
  }
  usage(USAGE);
}

function usage(message) {
  console.error(message);
  process.exit(2);
}
