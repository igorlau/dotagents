import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function claudeHome() {
  return process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), ".claude");
}

export function configDir() {
  const xdg = process.env.XDG_CONFIG_HOME;
  return xdg ? path.join(xdg, "dotagents") : path.join(os.homedir(), ".config", "dotagents");
}

export function stateDir() {
  const xdg = process.env.XDG_STATE_HOME;
  return xdg ? path.join(xdg, "dotagents") : path.join(os.homedir(), ".local", "state", "dotagents");
}

export function settingsFile() {
  return path.join(configDir(), "config.json");
}

export function readSettings() {
  const file = settingsFile();
  if (!fs.existsSync(file)) return {};
  try {
    const settings = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!Array.isArray(settings.checkRepos)) delete settings.checkRepos;
    return settings;
  } catch (error) {
    throw new Error(`${file} isn't valid JSON: ${error.message}. Fix or delete it.`);
  }
}
