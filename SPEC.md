# dotagents specification

dotagents is a personal CLI and plugin that installs a curated set of agent
skills, agents, and rules into Claude Code and GitHub Copilot.
It brings the same skills and rules to every project, and also to projects
that belong to teams with their own conventions.

This document records the design decisions and the reasons for them.

## Goals

- Keep one source of truth for skills and rules, and adapt it to each coding
  agent.
- Work in personal projects and in team projects. Do not change what the team
  sees in Git, unless you ask for it.
- Keep installs reversible: dotagents tracks every file that it writes, and
  can update or remove the file and nothing else.

## Non-goals

- A general-purpose package manager for third-party skills. Use
  [`npx skills`](https://skills.sh) for that.
- Commands, subagents, hooks, and MCP servers in the CLI. They do not work
  the same way in the two coding agents, so each one needs its own adapter.
  The plugin ships the agents, the hooks, and `dotagents:implement-spec` for Claude Code.
  See decision 34.
- Paid model evaluations, such as `claude plugin eval`. See decision 26.

## Decisions

The following table gives each decision and its reason:

| # | Decision | Reason |
| --- | ---------- | -------- |
| 1 | Support Claude Code and GitHub Copilot. Codex support ended: the CLI no longer installs for Codex, and `update` removes an earlier Codex install. | These are the coding agents in use in personal and team projects. Codex is not in use. |
| 2 | Support two install modes: global (default) and project. Team repositories use only the global install. | The default must never change a team repository. |
| 3 | Manage only skills and rules in the CLI. | Skills use the same `SKILL.md` format in both coding agents. Rules compile from one source. |
| 5 | Write the CLI in TypeScript and run it with `npx`. | Node is on almost every development machine, and `npx` needs no install step. |
| 6 | Bundle the content with the CLI, release on every merge, and track installs in a manifest. | One version describes both code and content. The manifest makes update and uninstall safe. |
| 7 | Install the whole catalog. | The catalog is small. Add profiles when it grows. The manifest already records skills by name. |
| 8 | Write skills and rules in English. | Models follow English instructions slightly more precisely, and the text copied from other projects is in English. |
| 9 | Own the content that comes from other projects, and do not track its origin in the repository. Credit it in `THIRD_PARTY_NOTICES.md`. | dotagents depends on no third-party skills. An upstream change cannot break an install, and nothing needs a sync. |
| 10 | Publish a public npm package, `@igorlau/dotagents`, from a public repository under the MIT license. | Any machine can install without Git credentials, also machines with only an Enterprise Managed User (EMU) account. The content is generic, so it can be public. The unscoped `dotagents` name belongs to another project. |
| 11 | Stage releases from GitHub Actions with npm trusted publishing, and approve each one on npmjs.com. | No npm token to store or leak, npm records provenance for each version, and nothing reaches users without the security key of the maintainer. Earlier versions installed from Git, with a deploy key for EMU machines. |
| 12 | Test the CLI against temporary Git repositories and lint the content in CI. | The main risk is a change to files in a team repository. |
| 13 | Ship the ponytail ruleset as an always-on rule, not as a skill. | The smallest-change discipline must apply to every interaction, and it reduces generated code and tokens. |
| 14 | Add an always-on rule that deletes code comments by default and keeps only named exceptions. | Agents write comments that restate code or describe changes. A surprise in the code gets a new name or a new function, and a constraint gets a type, a check, or a test. |
| 16 | Add a `scaffold` command that creates starter project instructions once, and keeps them out of the manifest. | A new repository needs instructions for its project, and those belong to the repository: `update` must never rewrite them. Files that dotagents writes only once also keep the command safe in a repository that has instructions. |
| 17 | Keep the catalog at the repository root, which is also the root of the Claude Code plugin, and list the plugin in a marketplace at the same root. Publish only this marketplace. | One source serves the CLI and the plugin. A marketplace in the repository needs no registry and costs nothing. |
| 18 | Ship one hook script in the plugin that runs the `check` script of the repository (type check and lint, not tests) when an agent or a subagent stops, and makes that agent continue when it fails. | Claude Code and Copilot both load `claude/hooks/hooks.json`, which `plugin.json` names, and Claude Code and Copilot CLI document a `block` decision, so one script covers both coding agents. Tests stay out of the hook. `dotagents:implement` and the Gate of `dotagents:implement-spec` run them. The hook allows the second stop, so it cannot loop, and it shows the user a warning when the check still fails there. It runs the check only when the working tree changed, compared with a snapshot from the start of the prompt. In Claude Code, the hook also takes a snapshot on `SubagentStart` and runs on `SubagentStop`, so each agent answers only for the changes that it made, and the subagent that broke the check fixes it. The check is an npm script, or a `Makefile` target for a repository without `package.json`. The hook, the Gate script of `dotagents:implement-spec`, and the wizard of the CLI find the check command with the same module, `shared/repo-commands.mjs`. A turn that changes nothing never makes the agent fix old problems or runs repository code. It acts only in repositories listed in `checkRepos` in the `config.json` of the user, which `dotagents check enable` sets: the `check` script is code of the repository, and an opt-in inside the repository would let an untrusted repository enable itself. |
| 19 | The global CLI install writes rules for both coding agents, and skills only for Copilot. Claude Code gets the skills, agents, and hooks from the plugin. | Plugins cannot ship always-on rules, and the CLI cannot install agents and hooks safely. `update` removes the Claude Code skills that earlier versions installed, and `doctor` warns about copies that stay. Project installs still write `.claude/skills/`, so collaborators do not need the plugin. |
| 20 | Add an always-on writing rule, based on ASD-STE100, for all text that agents write: chat, CLI output, plans and reports, commits, pull requests, and docs. It takes precedence over the Google style in `dotagents:docs-writing`. | Short sentences with a controlled vocabulary are easier to read for a reader in a second language and for translation tools. One rule for all text replaces the prose rules that `dotagents:docs-writing` kept only for docs. The rules are in our own words, because the ASD-STE100 dictionary is copyrighted. |
| 22 | Keep each `SKILL.md` within 8,000 characters, with only the steps and the rules that apply on every run. Move conditional content, such as a language, a mode, or a rare case, to `references/TOPIC.md`, behind a line that says when to read it. | A `SKILL.md` loads in full each time its skill runs, so content for one language or mode costs tokens in every other run. `npm run lint:content` enforces the budget. |
| 26 | Test with `npm test` and `npm run lint:content` only, with no paid model evaluations, now or later. `lint:content` also checks the docs: links and anchors, skill and agent names, the README lists, the counts, and the mechanical part of the writing rule. | Model evaluations cost money on every run, and their results change from run to run. The structural checks find the most frequent drift: a renamed skill, a broken link, or a wrong count. |
| 27 | Keep the README to what dotagents is, the setup options, the CLI, and the catalog. Teach the flow, with its sequence diagram, in ordered pages in `docs/guide/`. This document records decisions, and `CONTRIBUTING.md` tells contributors how to change the repository. | Each page has one reader and one goal. |
| 28 | State each always-on rule as the behavior to follow, and keep the lists of words and patterns to avoid in `lint:content`. State the "repository conventions first" agreement one time, in `core.md`, not in each skill. | A word to avoid that loads on every turn makes the word more available to the model, and a rule that the model cannot follow weakens the other rules. An earlier rule against all `-ing` verb forms was such a rule. A paragraph that every skill of that time repeated cost tokens on each run and said what the rules already say. |
| 29 | Warn at the start of a Claude Code session when `~/.claude/rules/dotagents.md` differs from the rules in the plugin. | The plugin updates at each release, and the rules update only with `dotagents update`, so the skills can name a rule that the installed rules do not have. |
| 31 | In a terminal, `dotagents` with no arguments, `install`, `scaffold`, and `uninstall` open a wizard. The wizard uses `@clack/prompts`, pinned to 1.9.0, which is the first runtime dependency. Each flag skips its own step: `--agents` skips the agents step, and `--global` and `--project` skip the install question of `uninstall`. `--dry-run`, `--force`, and `--source` turn off the wizard, and without a terminal the commands work as before. The wizard offers the Claude Code plugin only in the global scope. It always copies files, and it never offers `--force`. | Five separate commands were too many for a first install. Flags keep scripts and CI free of prompts. A project install already writes `.claude/skills/`, so the plugin would make Claude Code list each skill twice. Global mode has no second copy that a symlink could save, and committed symlinks break for collaborators on Windows. A prompt library costs less than a terminal interface written by hand. |
| 34 | Lay out the repository by audience. `skills/` and `rules/` are portable, and the CLI installs them for Claude Code and Copilot. `claude/` holds the content for Claude Code only: `agents/`, `hooks/`, and `skills/`, such as `dotagents:implement-spec`. `scaffold/` holds the templates, `src/` and `test/` hold the CLI, and `docs/` holds the guide. `shared/` holds the code that the CLI, the hooks, and the Gate use. That code is plain JavaScript with type declarations, and uses only the Node standard library. The published package includes it. See [ADR 0007](docs/adr/0007-shared-code-as-plain-javascript.md). A skill name must not be in both `skills/` and `claude/skills/`. | The path of a file tells a contributor which coding agent reads it. `dotagents:implement-spec`, the agents, and the hooks need features of Claude Code, so they stay out of the Copilot install. The repository root stays the plugin root. On 2026-11-18, `claude plugin validate` in Claude Code 2.1.327 rejected a path with `..`, so `plugin.json` cannot move into `claude/`. |
| 35 | Add a review skill for each kind of review: `dotagents:security-audit` for a whole codebase or a path, `dotagents:security-changes` for the changes of the working tree, `dotagents:ux-review` for UI code, and `dotagents:ui-review` for a visual review in a browser. The model can start each one. | Each skill works on its own. The Cloudflare security skill had 21,990 characters, so `dotagents:security-audit` keeps a smaller set of phases within the budget of decision 22. `dotagents:security-changes` reads the references of `dotagents:security-audit` only when the diff touches their topic. The Vercel guidelines are copied as a reference, without the wrapper skill, which has no license file. The OneRedOak design review was an agent and a command for the Playwright MCP. `dotagents:ui-review` rewrites it as a skill that uses the browser tool of the session. The UI review runs in the main session, because the tools of `dotagents:reviewer` include no browser tool. |
| 36 | Ship a `PostToolUse` hook in the plugin, `claude/hooks/compress.mjs`, that shortens the Bash output of test, build, install, and Git commands before Claude reads it. It removes ANSI codes, old progress frames, runs of similar lines, and the passing tests of a failing run. It never changes a line that reports an error, a failure, a warning, or a stack frame. It acts only on output of 1,000 characters or more that gets at least 20% shorter. It saves the full output in the temp folder and gives Claude the path, deletes session folders after 7 days, and appends a stats line to `compress.jsonl` in the XDG state folder. After the first browser screenshot of a session, it asks Claude to read the page text first. It is on by default, and `dotagents compress disable` turns it off. | Over 30 days and 80 sessions, Bash output was 48% of all tool output, and test runs were the largest part. A command that prints file content, such as `cat`, `sed`, or `git diff`, stays unchanged, because Claude copies its exact text into `Edit`. The rules need no model and no dependency, and a cut never hides an error. The hook runs no repository code, so it needs no opt-in for each repository. A screenshot rule in the always-on rules would cost tokens in every session without a UI. Claude Code 2.1.328 accepts a replaced Bash result. It does not let a hook rewrite the result of a failed command, so the output of a command that exits with a non-zero code reaches Claude unchanged. Over the same 30 days, failed commands gave 1% of the Bash output, because Claude pipes most test runs to `tail`, and the pipe exits with code 0. The Copilot CLI documents result replacement only for SDK hooks, so the hook returns nothing for Copilot input. Headroom, a Python proxy with the same goal, needs a second runtime and does not document subscription logins. |
| 37 | Keep the rules to design and build a UI in one skill, `dotagents:ui`, and not in an always-on rule or in several skills. The skill starts with the case: a new site, or a feature in a page that exists. A review with no edits stays in `dotagents:ui-review` and `dotagents:ux-review`. Palettes stay in the `DESIGN.md` of each project. `check-ui.mjs` has no dependencies and finds the problems that a computer can find, such as low contrast and spacing off the grid. | UI rules do not apply to most turns, and the rules budget is small. Color, shape, and motion apply together, so separate skills would each need the others. In a feature, the look that exists must win over the values of the skill. A palette in the skill would make each site look the same. |
| 38 | Keep the configuration of a repository in `.dotagents/`, in both modes. `Mode: github` commits it. `Mode: local` excludes it with `.git/info/exclude`, runs `git init` inside it, and keeps local specs and tickets there. `dotagents:setup` writes `issue-tracker.md`, `close-process.md`, and `domain.md`, each with one fixed line that `dotagents doctor` checks. A linked worktree reads the configuration of the main checkout. A skill that needs a missing or invalid configuration stops and offers `dotagents:setup`. See [ADR 0001](docs/adr/0001-configuration-in-dotagents-folder.md), [#15](https://github.com/igorlau/dotagents/issues/15), and [#19](https://github.com/igorlau/dotagents/issues/19). | Repositories differ. Some track work in GitHub issues, and some must not get more files. Local mode writes only configuration, specs, and tickets, never copies of skills. The nested repository protects the folder from `git clean`. |
| 39 | Name each skill and agent in the source with no prefix, and cite it as `dotagents:<name>`. An install can have no namespace. The CLI then adds the `dot-` prefix to the directory, the `name` field, and each citation of an installed skill. A citation of a plugin-only skill or agent keeps its plugin name. Renames get no aliases and ship in a major version. See [ADR 0002](docs/adr/0002-skill-names-without-prefix.md) and [#18](https://github.com/igorlau/dotagents/issues/18). | Copilot and project installs for Claude Code load skills without a namespace. A skill without the prefix can then clash with a skill of the repository or of another source. The plugin namespace already isolates the skills in Claude Code. Rules need no prefix: they live in files and blocks with the dotagents name. |
| 40 | The flow is grilling, `dotagents:spec`, `dotagents:tickets`, `dotagents:implement`, and review. A spec is a comment on an existing issue in GitHub mode, as [ADR 0009](docs/adr/0009-spec-as-issue-comment.md) records, and a folder in `.dotagents/specs/<slug>/` in local mode. Tickets are sub-issues or files in that folder. `dotagents:implement` writes the tests after the code, runs one review, fixes the findings, and leaves the commit to the user. A small change skips the spec and the tickets. See [#16](https://github.com/igorlau/dotagents/issues/16) and [#27](https://github.com/igorlau/dotagents/issues/27). | Each step feeds the next, and a ticket is a vertical slice that one session can build. One review at the end keeps the cost known. |
| 41 | A ticket is `merged` when its change is merged and not yet in production, and `done` when its change is in production. A ticket whose pull request has unconfirmed open items stays `merged`. `dotagents:close-pr` records both states. A merge promotes the `merged` tickets that are in production. No skill releases or deploys. See [ADR 0003](docs/adr/0003-merged-and-done-states.md) and [#20](https://github.com/igorlau/dotagents/issues/20). | The status never claims more than is true, and a merged blocker still frees the next ticket. |
| 42 | `dotagents:close-pr` is one generic skill. It reads `.dotagents/close-process.md`, stops at the safety stops, and only the user can call it. It never uses `--admin` or a force push, and it deletes a branch only after it confirms the `MERGED` state. An open checkbox in the description stops the merge until the user checks it or says to merge with it open. A `close-pr` skill of the repository wins for the merge and the cleanup. See [#20](https://github.com/igorlau/dotagents/issues/20). | Repositories merge in different ways, and a team convention must stay. The call of the user approves the merge, but not the manual actions that an open checkbox lists. See [#84](https://github.com/igorlau/dotagents/issues/84). |
| 43 | `dotagents:code-review` has three axes: Correctness, Standards, and Spec. Each axis runs in a new `dotagents:reviewer` subagent, never in a fork. Correctness runs only on request or for a risky change. The agent pins `sonnet` at `high` effort for each axis. The report shows the axes side by side and does not rank across them. `dotagents:reviewer` is the only agent, and it cannot start another agent. See [ADR 0004](docs/adr/0004-implement-spec-and-fresh-context-review.md), [ADR 0008](docs/adr/0008-fewer-subagents-per-run.md), and [#27](https://github.com/igorlau/dotagents/issues/27). | A reviewer that shares the context of the author trusts the implementation. A pinned model and effort keep each run at a known cost. An agent costs about 35,000 tokens before it does any work, and a short tool list keeps the tool definitions out of its context. `dotagents:reviewer` gets no `Edit` or `Write`, so it cannot change the code that it reviews. A live run on 2026-11-12 showed that agents receive `~/.claude/rules/dotagents.md`, so they do not load the rules themselves. |
| 44 | `dotagents:implement-spec` builds all the tickets of a spec in Claude Code, and it replaces `factory`. Each ticket gets a subagent and a worktree, or one subagent builds 3 small tickets or fewer in sequence. The tickets reach one integration branch, and the Gate script runs the check and the tests. One review runs at the end, one subagent fixes the findings, and there is no second review. The skill opens a draft pull request, and marks it ready only when every ticket is `merged` and the review Gate passed. See [ADR 0004](docs/adr/0004-implement-spec-and-fresh-context-review.md), [ADR 0008](docs/adr/0008-fewer-subagents-per-run.md), and [#27](https://github.com/igorlau/dotagents/issues/27). | One command ends in a pull request. A script, not the model, decides if a ticket may merge. The review loop of `factory` needed scripts to converge, and one review replaces it. |
| 45 | In GitHub mode, each pull request links its tickets with `Closes #n`. When a merge is not production, `dotagents:setup` asks the user to turn off auto-close, and else `dotagents:close-pr` reopens the issue as `merged`. See [#27](https://github.com/igorlau/dotagents/issues/27). | The Development section of an issue then shows the pull request. It is not verified that the link stays visible with auto-close off. |
| 46 | `dotagents:explain-with-diagrams` takes free text and writes `.dotagents/diagrams/<name>.tldr`. The agent writes a content JSON, and the script `scripts/generate.mjs` in the folder of the skill writes the file. The script runs with Node in both coding agents. See [ADR 0005](docs/adr/0005-diagram-generator-script.md), [#22](https://github.com/igorlau/dotagents/issues/22), and [#28](https://github.com/igorlau/dotagents/issues/28). | The script sizes the boxes from the text, binds the arrows, and stops on an arrow to a missing box. A template filled by the agent let long labels cross the borders. |
| 47 | Copilot gets the portable skills on a best-effort basis. A skill that lacks a feature says so, then uses a fallback or stops. Without the `reviewer` agent, `dotagents:code-review` starts the generic subagent of the coding agent for each axis, with the session model. Copilot gets no new hooks. dotagents claims that something works in Copilot only after a live run. See [#29](https://github.com/igorlau/dotagents/issues/29). | Copilot does not load every feature that the plugin uses. A claim without a live run misleads the user. |
| 48 | `dotagents:retro` finds candidates in a session or in the history. It then fixes each chosen mistake as architecture, a type, a lint rule, a test, or docs, in that order. It absorbs `correct`. `factory`, `plan`, `roadmap`, `correct`, and both walkthrough skills left the catalog. See [#17](https://github.com/igorlau/dotagents/issues/17). | A check that prevents a class of mistakes does more than a fix of one instance. |
| 49 | Domain docs are on by default: `GLOSSARY.md` and `docs/adr/`. A repository can turn them off in `.dotagents/domain.md`. New design decisions go to `docs/adr/`, and this document links to them. See [#19](https://github.com/igorlau/dotagents/issues/19) and [#30](https://github.com/igorlau/dotagents/issues/30). | The domain language and the reasons for a hard decision stay in the repository, and this table stays short. |
| 50 | `dotagents:standards` holds coding standards as text with one bad and one good example each, and adapts them to a repository. A standard that the linter can check becomes a lint rule, which must refuse the bad example and accept the good one. Each other standard becomes an agent instruction. Only the user can call the skill. See [ADR 0006](docs/adr/0006-standards-as-text-with-proof.md) and [#70](https://github.com/igorlau/dotagents/issues/70). | Repositories use different linters and frameworks, so one shared lint package does not fit them. The proof catches a rule that was adapted incorrectly. |
| 51 | A finding of `dotagents:code-review` needs a proof, and each other item is a suggestion that no fix changes by itself. A follow-up review of a branch checks the saved findings and the changes since the saved review. The saved review is in the Git directory. See [ADR 0009](docs/adr/0009-review-findings-need-proof.md). | Each run on the same code found new items. A separate validator cost about 158,000 units and found no false finding in a sample of 10. |

## implement-spec

`/dotagents:implement-spec <spec>` builds all the tickets of a spec in one
Claude Code session, and ends with a draft pull request. See decision 44.

### Run

- The skill reads `.dotagents/issue-tracker.md`, loads the tickets that are
  not `merged` or `done`, and orders them by their blockers.
- It needs a clean working tree, and it stops when a blocker is outside the
  spec.
- It creates an integration branch, `spec/<slug>`, in a worktree.
- Each ready ticket gets its own branch, its own worktree, and one
  implementation subagent that uses `dotagents:implement`.
- `worktrees.mjs` creates and removes the worktrees. For each ticket, it
  merges the integration branch into the ticket branch, runs the Gate there,
  and merges the ticket branch into the integration branch.
- A merge subagent starts only when Git reports a conflict.
- With 3 small tickets or fewer, one subagent builds them in sequence on
  `spec/<slug>` in the current checkout, and the Gate runs once after the
  build.
- The skill commits and pushes only on the ticket branches and the
  integration branch. It never merges the pull request.

### Gate

- `gate.mjs` runs the `check` script and the tests of the repository, and
  prints one line: `gate pass`, `gate fail`, or `gate stop`.
- It allows 3 attempts for each ticket. After the third failure, the skill
  marks the ticket `failed`, and skips the tickets that depend on it.
- The hook `check.mjs`, the Gate, and the wizard of the CLI find the check
  command with the same module, `shared/repo-commands.mjs`.

### Review

- One review of `dotagents:code-review` runs on the integration branch, after
  the last merge, even when a ticket failed.
- One subagent fixes the findings, and the Gate runs again. There is no
  second review. When the Gate stops, the skill reverts the fix commits and
  says so in the report.

### Reasons

- A subagent costs about 35,000 tokens before it does any work, so a script
  does the Git work, and small specs get one subagent. The implementation,
  fix, and merge subagents use `sonnet` at `medium` effort, as a trial.
- A script runs the check and the tests before each merge, so a failing
  change cannot reach the integration branch through a merge.
- The worktrees let tickets that do not depend on each other build at the
  same time.
- The previous review loop of `factory` needed scripts to converge. `low`
  findings came back on the lines that a fix changed. One review and one fix
  round remove the loop.
- The skill leaves the branches in place and never merges, so the user reads
  the whole change before `dotagents:close-pr`.

## Install modes

The following table gives the two install modes:

| Mode | Command | Where files go | Visible to Git |
| ------ | --------- | ---------------- | ---------------- |
| Global | `dotagents install` | Agent directories in your home directory | Not applicable |
| Project | `dotagents init` | The repository | Yes, commit them |

In a team repository, use only the global install. It writes nothing to the
repository, so the Git history of the team and your edits to tracked files,
such as `AGENTS.md`, stay as they are.

In project mode, Claude Code reads `AGENTS.md` in 2 cases: a line of
`CLAUDE.md` is `@AGENTS.md`, or the repository has no `CLAUDE.md`,
`.claude/CLAUDE.md`, or `CLAUDE.local.md`. In both cases, `init` writes the
rules for Claude Code only in the `AGENTS.md` block, and writes no
`.claude/rules/dotagents.md`. Claude Code then loads the rules one time.
`update` removes an older `.claude/rules/dotagents.md`.

If the catalog gets project-specific content, such as stack profiles, team
repositories can need a per-repository install again. The options were the
following:

- Git-excluded files next to the tracked files in the repository: removed in
  v0.1. They duplicated the global install, and Copilot listed each skill
  twice. See decision 38 for the files that local mode keeps outside Git.
- A per-repository overlay outside the repository, which only Copilot can
  load through `COPILOT_CUSTOM_INSTRUCTIONS_DIRS`.
- A Git clean filter that hides a marked block inside a tracked file.

## Agent targets

The paths agree with the documentation of each coding agent on 2026-10-14.
Agents change these locations often. When they change, update
`src/targets.ts`.

### Skill locations

The following table gives the skill locations:

| Mode | Claude Code | Copilot |
|------|-------------|---------|
| Global | The dotagents plugin | `~/.agents/skills/` |
| Project | `.claude/skills/` | `.agents/skills/` |

### Rules locations

The following table gives the rules locations:

| Mode | Claude Code | Copilot |
| ------ | ------------- | --------- |
| Global | `~/.claude/rules/dotagents.md` | Block in `~/.copilot/copilot-instructions.md` |
| Project | `.claude/rules/dotagents.md` | Block in `AGENTS.md` |

The reasons for these locations are the following:

- Claude Code rules go to `.claude/rules/`, not `CLAUDE.local.md`. When a
  `CLAUDE.local.md` exists, Claude Code stops and does not read the
  `AGENTS.md` of the project. Files in `.claude/rules/` load with both.
- A block is the content between `<!-- dotagents:start -->` and
  `<!-- dotagents:end -->`. dotagents never changes text outside the block.
- Copilot rules go in `~/.copilot/copilot-instructions.md`, which VS Code and
  the Copilot CLI load in every session. Files in `~/.copilot/instructions/`
  load only when their `applyTo` pattern matches a file that the agent edits.
- `COPILOT_HOME`, `CLAUDE_CONFIG_DIR`, and `XDG_CONFIG_HOME`
  override the default directories.

### Known limitations

- On 2026-11-12, a live run in Claude Code 2.1.322 showed that the `check`
  hook blocks the end of a turn that changed files, and allows the retry.
  The `SubagentStop` run, the warning on the retry, and the rules warning at
  the start of a session have tests, but a live run is not verified.
  The hook runs only an npm script or a `Makefile` target. It is not verified
  that Copilot loads a `hooks.json` that names `SessionStart`,
  `SubagentStart`, and `SubagentStop`. A live run in Copilot in VS Code,
  where hooks are in preview, is not verified.
- It is not verified that Copilot reads the `skills` field of an agent.
- It is not verified that Copilot reads the `skills`, `agents`, and `hooks`
  fields of `plugin.json`, or the files at their new paths.
- The Gate script of `dotagents:implement-spec` has tests, but
  `dotagents:implement-spec` and `dotagents:reviewer` have no live run.
- The live runs of the overhaul are not done yet. They cover the new skills,
  such as `dotagents:explain-with-diagrams`, and the Copilot CLI.
- In project mode, Copilot in VS Code reads skills from both `.claude/skills/`
  and `.agents/skills/`, so it can list each skill twice. Claude Code reads
  only the first location, so dotagents writes both. When Copilot also has
  the dotagents plugin, it can list the skills twice in global mode too.
- In project mode without a `CLAUDE.md`, the rules for Claude Code are only in
  the `AGENTS.md` block. Claude Code reads that block only in version 2.1.277
  or later. If you add a `CLAUDE.md` without `@AGENTS.md` later, Claude Code
  stops reading `AGENTS.md`. `dotagents doctor` reports this state. Run
  `dotagents update` to write `.claude/rules/dotagents.md` again.
- With the **Project instructions** setting `claude-md-and-agents-md`, Claude
  Code reads `CLAUDE.md` and `AGENTS.md` together, so it can see the rules
  twice in project mode.
- On Windows, an npm install of Claude Code is `claude.cmd`, which the wizard
  cannot start. The wizard then shows the `/plugin` commands instead of the
  plugin step.

## Commands

The following table gives the commands:

| Command | Description |
| --------- | ------------- |
| `dotagents install` | Install skills and rules globally. |
| `dotagents init` | Install into the current repository. |
| `dotagents scaffold` | Create starter project instructions in the current repository. See "Scaffold". |
| `dotagents update [--global \| --project]` | Apply the current catalog to the installs, and remove skills that left the catalog. |
| `dotagents uninstall [--global \| --project]` | Remove everything that dotagents installed. |
| `dotagents doctor` | Find missing or changed files, Git visibility problems, and problems of a coding agent in the installs. |
| `dotagents list` | List the skills in the catalog. |
| `dotagents self-update` | Run `update` with the latest release from the recorded source. A CLI installed with `npm install -g` updates itself first. |
| `dotagents check enable`, `dotagents check disable` | Start or stop the plugin `check` hook in the current repository. |
| `dotagents compress [enable \| disable]` | Show the savings of the plugin `compress` hook, or turn it on or off. |

The common options are the following:

- `--agents claude,copilot`: limit the install to some coding agents.
- `--dry-run`: print the changes and write nothing.
- `--force`: overwrite files that you changed or that dotagents does not own.

In a terminal, `dotagents` with no arguments, `install`, `scaffold`, and
`uninstall` open a wizard. The wizard asks one question for each step, shows
a summary, and writes nothing before you confirm. See decision 31.

## Manifest

The manifest records each file and block that dotagents wrote, with a
SHA-256 hash of the content:

- Global installs: `~/.config/dotagents/manifest.json`.
- Project installs: `.dotagents.json` at the repository root, committed with
  the other files.

With the hashes, dotagents can tell its own files from your edits:

- dotagents skips a file that changed after dotagents wrote it, and reports
  it, unless you add `--force`.
- dotagents reports a conflict for a file that exists and that it did not
  write, unless the content is already the same.
- A difference in line endings is not a change. Blank space at the start or
  end of a managed block is not a change.
- `update` removes the files of skills that left the catalog.

## Content

### Rules

Rules load into every conversation. dotagents joins every file in
`rules/` into one rules document, with `core.md` first:

| File | Content | Origin |
| ---- | ------- | ------ |
| `core.md` | Working agreements: verification, scope, destructive actions | Original |
| `ponytail.md` | Smallest complete change, reuse before new code, short replies | Copied from the `AGENTS.md` file in `DietrichGebert/ponytail` (MIT), adapted |
| `comments.md` | Delete code comments by default, and keep only the named exceptions | Original, based on the `pstack` comment policy from `cursor/plugins` (MIT) |
| `code-style.md` | Early returns, and sorted keys in JSON files | Original |
| `writing.md` | Plain, short sentences and no AI tells in all text that agents write | Original, based on ASD-STE100, with patterns condensed from `pstack/skills/unslop` in `cursor/plugins` (MIT) |

Each rule says one thing in one place. For example, `comments.md` owns the
comment guidance, so `ponytail.md` has no comment bullet.

Rules cost tokens on every turn, so CI fails if they are more than the
character budget in `scripts/lint-content.ts`.

### Skills

The following table gives the origin of each skill:

| Skill | Origin |
| ------- | -------- |
| `dotagents:implement-spec` | Original |
| `dotagents:setup` | Original |
| `dotagents:standards` | Original |
| `dotagents:spec` | Original, based on `to-spec` from `mattpocock/skills` (MIT), with a principle from `pstack` in `cursor/plugins` (MIT) |
| `dotagents:implement` | Original, based on the Google TypeScript style guide (CC BY 3.0) and `pstack/skills/typescript-best-practices` in `cursor/plugins` (MIT) |
| `dotagents:testing` | Original, with a principle from `pstack` in `cursor/plugins` (MIT) |
| `dotagents:code-review` | Original, with the three axes and the smell baseline adapted from `code-review` in `mattpocock/skills` (MIT), a maintainability pass adapted from `cursor-team-kit/skills/thermo-nuclear-code-quality-review` and principles from `pstack` in `cursor/plugins` (MIT) |
| `dotagents:close-pr` | Original |
| `dotagents:commit` | Original |
| `dotagents:pr` | Original |
| `dotagents:wayfinder` | Copied from `mattpocock/skills` (MIT), adapted |
| `dotagents:research` | Copied from `mattpocock/skills` (MIT), adapted |
| `dotagents:prototype` | Copied from `mattpocock/skills` (MIT), adapted |
| `dotagents:improve-codebase-architecture` | Copied from `mattpocock/skills` (MIT), adapted, with `codebase-design` as its reference files |
| `dotagents:wizard` | Copied from `mattpocock/skills` (MIT), adapted |
| `dotagents:explain-with-diagrams` | Original, with record defaults and a schema block from a file that the tldraw editor saved |
| `dotagents:docs-writing` | Original, based on the Google developer documentation style guide (CC BY 4.0) |
| `dotagents:tickets` | Original, based on `to-tickets` from `mattpocock/skills` (MIT), with a principle from `pstack` in `cursor/plugins` (MIT) |
| `dotagents:domain-modeling` | Copied from `mattpocock/skills` (MIT), adapted |
| `dotagents:grilling` | Copied from `mattpocock/skills` (MIT), adapted |
| `dotagents:writing-for-agents` | Copied from `mattpocock/skills` (MIT), adapted |
| `dotagents:debug` | Copied from `mattpocock/skills` as `diagnosing-bugs` (MIT), renamed and adapted, with principles from `pstack` in `cursor/plugins` (MIT) |
| `dotagents:handoff` | Copied from `mattpocock/skills` (MIT), adapted |
| `dotagents:comments` | Copied from `pstack/skills/no-comments` in `cursor/plugins` (MIT), adapted |
| `dotagents:retro` | Copied from `mattpocock/skills` (MIT), adapted, with the levels and the proof of `pstack/skills/correct` in `cursor/plugins` (MIT) |
| `dotagents:security-audit` | Copied from `skills/security-audit` in `cloudflare/security-audit-skill` (MIT), reduced and adapted |
| `dotagents:security-changes` | Original, with the references of `dotagents:security-audit` |
| `dotagents:ui` | Original, with rules adapted from `heydamir/unslop` (CC BY 4.0) |
| `dotagents:ux-review` | Original, with `references/web-interface-guidelines.md` copied from `command.md` in `vercel-labs/web-interface-guidelines` (MIT), adapted for the writing lint |
| `dotagents:ui-review` | Rewritten from `design-review` in `OneRedOak/claude-code-workflows` (MIT) |

`THIRD_PARTY_NOTICES.md` gives the license of each source. dotagents owns
the copied text, and does not follow the changes of its source.

### Agents

The agent is in `claude/agents/`, and only the plugin ships it.
`dotagents:code-review` starts it once for each axis, and it is the only agent
of the plugin. See decision 43.

| Agent | Axis | Model | Effort |
| ----- | ---- | ----- | ------ |
| `dotagents:reviewer` | Correctness, Standards, or Spec | `sonnet` | `high` |

### Scaffold

`scaffold/` has the files that `dotagents scaffold` copies to the
repository root. Each template ends in `.tmpl`, which the command removes.
Thus agents and Git in the dotagents repository do not load them as its own
`AGENTS.md`, `CLAUDE.md`, or `.gitattributes`.

- `AGENTS.md` is the single source of truth for every coding agent.
  `CLAUDE.md` only imports it, because Claude Code reads `CLAUDE.md` instead
  of `AGENTS.md` when both exist.
- `AGENTS.md` covers what a new repository needs, and asks agents to record
  each project decision when it is made. It leaves commands to their source
  of truth, such as `package.json`, and names the `check` script for the
  plugin hook.
- `AGENTS.md` does not repeat the rules: collaborators get them through
  `init`, and the maintainer through the global install.
- With `--agents`, the command skips `CLAUDE.md` and `.claude/` when you do
  not select Claude Code.

## Distribution

### Plugin

`.claude-plugin/plugin.json` makes the repository root a Claude Code plugin,
and `.claude-plugin/marketplace.json` lists it with the source `./`. The
plugin must be at the root because `claude plugin validate` rejects a path
with `..`, so `plugin.json` cannot sit in `claude/` and point at
`../skills/`. `plugin.json` names `skills/`, `claude/skills/`,
`claude/hooks/hooks.json`, and each file of `claude/agents/`.
`npm run lint:content` fails when the agent list differs from the files. From
the root, the CLI reads `rules/`, `skills/`, and `scaffold/`, and imports
`shared/`. The agents, the hooks, and the skills in `claude/skills/` reach
users only through the plugin.

`plugin.json` has a `version` that equals the `version` of `package.json`.
With a fixed version, Claude Code skips updates until the version changes, so
users receive the plugin at each release. Release-please bumps both files.
`npm run lint:content` fails when they differ. The npm package does not
include the marketplace file: Claude Code installs the plugin from Git.

### npm

dotagents is on npm as `@igorlau/dotagents`. The following commands run the
latest release and a pinned release:

```bash
# The latest release
npx --yes @igorlau/dotagents install

# A pinned release
npx --yes @igorlau/dotagents@1.0.7 install
```

The release workflow runs on every push to `main`. Release-please reads the
Conventional Commits since the last release, and keeps a release pull
request open with the next version and the changelog. When the maintainer
merges that pull request, the workflow does these steps:

1. Release-please tags the release commit and creates a GitHub release.
1. The workflow runs the checks on the tag.
1. It stages the package on npm with trusted publishing.
1. It attaches the `npm pack` tarball to the GitHub release, as an offline
   fallback.

The trusted publisher can only stage, so a version reaches users only after
the maintainer approves it on npmjs.com, under **Staged Packages**, with
two-factor authentication.

An install from Git, such as `npx github:igorlau/dotagents`, still works for
tests of unreleased commits. npm runs the `prepare` script, which compiles
the TypeScript and records the commit in `dist/build-info.json`. Thus these
builds report the last release and the commit, such as `2.0.0+30d0533`.

## Tests

- `npm test` runs the CLI against temporary home directories and Git
  repositories. The tests cover block merges, global installs that do not
  change repositories, conflicts, local changes, removal of old skills,
  uninstall, dry runs, and the `check` and rules hooks.
- `npm test` also runs the Gate script of `dotagents:implement-spec` against
  temporary Git repositories. The tests cover the result line, the log, and
  the exit codes. It runs `worktrees.mjs` the same way, with the merges and
  the conflicts.
- `npm test` also runs the generator of `dotagents:explain-with-diagrams`. The
  tests cover a valid file for each style, the bindings, and each error of an
  invalid content JSON.
- `npm test` also runs the standards check of `lint:content` on small
  catalogs.
- `npm test` also runs `check-ui.mjs` of `dotagents:ui` on small CSS, markup, and script files,
  and examines the contrast of its `tokens.css` in light and dark mode.
- `npm run lint:content` checks the following:
  - Skill and agent frontmatter, and the skills that each agent preloads.
    Each agent sets `model`, `effort`, and `tools`, and no agent uses
    `haiku`.
  - The skills in `skills/` and `claude/skills/`, with no name in both.
  - The rules and `SKILL.md` character budgets.
  - The parts, the condition, and the name of each standard in the catalog of
    `dotagents:standards`.
  - The plugin and marketplace manifests.
  - Relative links and their anchors in the catalog and in the docs.
  - In `README.md`, `SPEC.md`, `CONTRIBUTING.md`, and `docs/`: each `dotagents:<name>`
    citation is a skill or an agent, and each count of skills or agents is
    correct.
  - The README lists every skill and agent.
  - In the rules, the skills, the agents, and the docs: no em dash, arrow,
    contraction, or word that the writing rule replaces.

## Future work

- Profiles, such as `core`, `frontend`, and `backend`, when the catalog grows.
- A Copilot version of `dotagents:implement-spec`, with Copilot custom agents.
- Rules injection through a SessionStart hook in the plugin, when hooks in
  VS Code leave preview. The plugin could then ship the rules, and the CLI
  would only install skills for Copilot.
