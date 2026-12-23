import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export { claudeHome, configDir, stateDir } from "../shared/user-files.mjs";

export function homeDir(): string {
  return os.homedir();
}

export function copilotHome(): string {
  return process.env.COPILOT_HOME ?? path.join(homeDir(), ".copilot");
}

export function agentsHome(): string {
  return path.join(homeDir(), ".agents");
}

// Works from both src/ (tests, scripts) and dist/ (installed package).
export const packageRoot = fileURLToPath(new URL("..", import.meta.url));
