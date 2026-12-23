import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { repoRoot } from "./git.mjs";

/** @type {typeof import("./user-files.d.mts").claudeHome} */
export function claudeHome() {
  return process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), ".claude");
}

/** @type {typeof import("./user-files.d.mts").configDir} */
export function configDir() {
  const xdg = process.env.XDG_CONFIG_HOME;
  return xdg ? path.join(xdg, "dotagents") : path.join(os.homedir(), ".config", "dotagents");
}

/** @type {typeof import("./user-files.d.mts").stateDir} */
export function stateDir() {
  const xdg = process.env.XDG_STATE_HOME;
  return xdg ? path.join(xdg, "dotagents") : path.join(os.homedir(), ".local", "state", "dotagents");
}

/** @type {typeof import("./user-files.d.mts").settingsFile} */
export function settingsFile() {
  return path.join(configDir(), "config.json");
}

/** @type {typeof import("./user-files.d.mts").readSettingsFile} */
export function readSettingsFile() {
  const file = settingsFile();
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`${file} isn't valid JSON: ${/** @type {Error} */ (error).message}. Fix or delete it.`);
  }
}

/** @type {typeof import("./user-files.d.mts").readSettings} */
export function readSettings() {
  const settings = readSettingsFile();
  if (!Array.isArray(settings.checkRepos)) delete settings.checkRepos;
  return settings;
}

/** @type {typeof import("./user-files.d.mts").optedInRepository} */
export function optedInRepository(cwd) {
  const root = repoRoot(cwd);
  if (!root) return undefined;
  const repo = fs.realpathSync(root);
  return readSettings().checkRepos?.includes(repo) ? repo : undefined;
}
