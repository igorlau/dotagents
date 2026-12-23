export interface Settings {
  checkRepos?: string[];
  compress?: boolean;
  source?: string;
}

export function claudeHome(): string;
export function configDir(): string;
export function readSettings(): Settings;
export function settingsFile(): string;
export function stateDir(): string;
