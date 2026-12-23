import { spawnSync } from "node:child_process";

/** @type {typeof import("./git.d.mts").repoRoot} */
export function repoRoot(cwd) {
  const result = spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf8" });
  if (result.error && /** @type {NodeJS.ErrnoException} */ (result.error).code !== "ENOENT") throw result.error;
  return result.status === 0 ? result.stdout.trim() : undefined;
}

/** @type {typeof import("./git.d.mts").git} */
export function git(cwd, args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

/** The first checkout of `git worktree list`: the main checkout, also when `cwd` is in a linked worktree. */
/** @type {typeof import("./git.d.mts").mainCheckout} */
export function mainCheckout(cwd) {
  return git(cwd, ["worktree", "list", "--porcelain"])?.match(/^worktree (.+)$/m)?.[1];
}
