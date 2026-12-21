import { spawnSync } from "node:child_process";

export function repoRoot(cwd: string): string | undefined {
  const result = spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf8" });
  if (result.error && (result.error as NodeJS.ErrnoException).code !== "ENOENT") throw result.error;
  return result.status === 0 ? result.stdout.trim() : undefined;
}

export function git(cwd: string, args: string[]): string | undefined {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

/** The first checkout of `git worktree list`: the main checkout, also when `cwd` is in a linked worktree. */
export function mainCheckout(cwd: string): string | undefined {
  return git(cwd, ["worktree", "list", "--porcelain"])?.match(/^worktree (.+)$/m)?.[1];
}
