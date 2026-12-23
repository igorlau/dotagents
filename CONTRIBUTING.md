# Contributing to dotagents

This guide tells you how to change the catalog, the plugin, and the CLI. For
the design and the reasons for it, see the
[design specification](SPEC.md).

## Report a problem or propose a change

To report a problem or to propose a change, open an issue. Describe what you
did, what you expected, and what happened. To send a fix, fork the repository
and open a pull request. For a large change, open an issue first, so that the
maintainer can agree on the approach before you write code. The maintainer
reviews every pull request. Workflows on pull requests from forks run only
after approval.

## Specs and tickets

This repository uses its own flow. A spec is a comment on an issue, and each of its
tickets is a sub-issue of that issue, with blocking edges between the tickets. The configuration is
in `.dotagents/`, in GitHub mode. A pull request cites the ticket that it
implements with `Closes #n`.

A ticket is `merged` when its change is on `main`, and `done` when a release
ships it. The npm package reaches users only after the release, and the plugin
reaches them at the merge. A new design decision goes to `docs/adr/` as an
ADR. The decision table of the [design specification](SPEC.md) links to it. See the [glossary](GLOSSARY.md) for the
terms.

## Set up

You need Node.js 22.18 or later, which runs the TypeScript sources directly.

To install the dependencies and run the checks, run the following commands.
`npm run check` runs the type checker and the content lint:

```bash
npm install
npm run check
npm test
```

To run the CLI from source, run `node src/cli.ts COMMAND`. The tests use
temporary home directories, but the CLI writes to your real home directory.
To see the changes first, add `--dry-run`.

To try the plugin from your clone, run the following command in Claude Code,
then install `dotagents@dotagents`:

```text
/plugin marketplace add PATH_TO_CLONE
```

Replace `PATH_TO_CLONE` with the absolute path of your clone.

The plugin `check` hook runs only in repositories that you enable. To try
the hook in a repository, run `node src/cli.ts check enable` there.

## Layout

The repository root is the plugin root, and the catalog is in the same
directories. The Used by column shows who reads each directory:

| Path | Content | Used by |
| ---- | ------- | ------- |
| `.claude-plugin/plugin.json` | The plugin manifest | The plugin |
| `skills/` | Portable skills, for Claude Code and Copilot | The plugin and the CLI |
| `claude/skills/` | Skills for Claude Code only, such as `dotagents:implement-spec` | The plugin |
| `claude/agents/` | Agents | The plugin |
| `claude/hooks/` | `hooks.json` and the hook scripts | The plugin |
| `rules/` | Always-on rules | The CLI |
| `scaffold/` | Templates for `dotagents scaffold` | The CLI |
| `shared/` | Plain JavaScript that uses only the Node standard library, with type declarations, such as `repo-commands.mjs` | The plugin and the CLI |
| `src/`, `test/` | The CLI and its tests | Contributors |
| `docs/guide/` | The user guide | Users |

The marketplace file, `.claude-plugin/marketplace.json`, is at the
repository root, next to `plugin.json`, and points to `./`.

## Add a skill

To add a skill, do these steps:

1. Read the `dotagents:writing-for-agents` skill.
1. Pick the directory. Use `skills/` for a skill that works in Claude Code
   and in Copilot. Use `claude/skills/` for a skill that needs Claude Code,
   such as a skill that starts a plugin agent. The CLI installs only
   `skills/`.
1. Create `SKILL_NAME/SKILL.md` in that directory. Replace `SKILL_NAME` with
   a name in lowercase words joined by hyphens. Do not add the `dot-` prefix:
   the CLI adds it for installs with no namespace. The `name` field in the
   frontmatter must be the same name, and the name must not be in the other
   directory.
1. Cite another skill or agent in the text as `dotagents:NAME`. The content
   lint fails on a citation that names nothing. See
   [ADR 0002](docs/adr/0002-skill-names-without-prefix.md).
1. Keep `SKILL.md` within 8,000 characters. Keep only what applies on every
   run. Move conditional content, such as a language, a mode, or a rare
   case, to `references/TOPIC.md`, behind a line that says when to read it.
1. State a convention of the repository only when the skill needs more than
   the first working agreement in `rules/core.md`.
1. Add the skill to the skills table in the `README.md`, and to the skills
   table in the [design specification](SPEC.md#skills).
1. Run `npm run lint:content`.

## Add an agent

Only the plugin ships agents. To add an agent, do these steps:

1. Create `claude/agents/AGENT_NAME.md`. Replace `AGENT_NAME` with a name
   with no `dot-` prefix. The `name` field in the frontmatter must be the
   same name.
1. Give the agent a `description` that says when to use it.
1. Add `./claude/agents/AGENT_NAME.md` to `agents` in
   `.claude-plugin/plugin.json`.
1. To preload skills, list them in the `skills` field with the plugin
   namespace, such as `dotagents:testing`. Claude Code loads a bare name
   from `~/.claude/skills/` first. A skill that sets
   `disable-model-invocation` cannot load into an agent.
1. Set these 3 fields. `npm run lint:content` fails an agent without them:
   - `model`: `sonnet` or `opus`. Do not use `haiku`.
   - `effort`: `low`, `medium`, `high`, `xhigh`, or `max`.
   - `tools`: only the tools that the agent needs, such as
     `Read, Grep, Glob, Bash, Edit, Write`. Leave out `Agent`, so that the
     agent cannot start other agents. A review agent gets no `Edit` or
     `Write`, and gets `Skill` to run the skills of its axis.
1. Add the agent to the agents tables in the `README.md` and in the
   [design specification](SPEC.md#agents).
1. Run `npm run lint:content`.

The agents receive the rules from `~/.claude/rules/dotagents.md`, so an
agent does not need to load them.

## Add a hook

The plugin hooks are in `claude/hooks/hooks.json`. Claude Code and Copilot
load this file. To add a hook, do these steps:

1. Put the script in `claude/hooks/`, and start it from `hooks.json` with
   `node "${CLAUDE_PLUGIN_ROOT}/claude/hooks/SCRIPT_NAME"`. Replace
   `SCRIPT_NAME` with the file name of the script.
1. Make the script do nothing in a repository that did not opt in. A hook
   runs in every repository of the user, and code of the repository is
   untrusted.
1. To find the check or the test command of the repository, import
   `checkCommand` or `testCommand` from `shared/repo-commands.mjs`. The
   CLI and the Gate script of `dotagents:implement-spec` use the same module.
1. Make sure that the hook cannot loop. For example, `check.mjs` allows the
   second stop, and shows the user a warning instead.
1. For an event of Claude Code only, such as `SubagentStop`, make sure that
   the script does no harm when another coding agent ignores the event.
1. Add a test in `test/` that runs the script with the JSON input of the
   hook. See `test/check-hook.test.ts`.

## Plugin version

`plugin.json` has a `version` field that equals the `version` of
`package.json`. With a fixed version, Claude Code skips updates until the
version changes, so a push to `main` does not reach users until a release.
Release-please bumps both files in the release pull request.
`npm run lint:content` fails when the two versions differ.

## Change the rules

Rules load into every conversation, so every word costs tokens on every
turn. State a rule as the behavior to follow. A list of words or patterns to
avoid belongs in `PROSE_PATTERNS` in `scripts/lint-content.ts`, where no
agent reads it. Each file in `rules/` covers one topic, and each piece of
guidance lives in one file. `npm run lint:content` fails when the rules are
more than the character budget.

## Change the docs

Write all docs by the `writing.md` rule. `npm run lint:content` checks the
mechanical part of that rule: em dashes, arrows, contractions, and the words
that the rule replaces. It also checks the links and anchors in the docs, the names and counts of skills and agents,
and that the `README.md` lists every skill and agent. When you add a page to
`docs/guide/`, add it to the index in `docs/guide/README.md`.

## Reuse content from another repository

dotagents owns all of its content, and does not follow other repositories.
When you copy or adapt text from another project, add its source and its
license to `THIRD_PARTY_NOTICES.md`. For a CC BY license, also say that you
changed the content.

## Update agent paths

Coding agents sometimes change where they read skills and instructions. The
paths are in `src/targets.ts`. When you change them, update the agent
targets table in the [design specification](SPEC.md#agent-targets), and add
a test in `test/`.

## Commit and release

Write commit messages in the Conventional Commits format. The commit types
set the next version: `fix` raises the patch, `feat` raises the minor, and a
`!` or a `BREAKING CHANGE:` footer raises the major.

On every push to `main`, release-please opens or updates a release pull
request. That pull request sets the next version in `package.json` and adds
the changes to `CHANGELOG.md`. Merge it to release. The merge tags the
version, and CI stages it on npm. The version becomes available after the
maintainer approves it on npmjs.com, under **Staged Packages**.

The release pull request runs no CI checks, because GitHub Actions opens it.
The release workflow runs the checks before it stages the package.

To force a version, add a `Release-As: 2.1.0` footer to a commit message.
Builds from a branch report the last release and the commit, such as
`2.0.0+30d0533`.
