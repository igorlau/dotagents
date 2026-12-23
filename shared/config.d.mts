export interface Config {
  dir?: string;
  mode?: "github" | "local";
  problems: string[];
}

export function findConfig(cwd: string): Config;
