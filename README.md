# dotagents

dotagents gives Claude Code and GitHub Copilot the same skills and rules
for every project. The skills plan a change, write code and tests in small
steps, verify each step, review the result, and ask for your decision.

## How dotagents is delivered

dotagents has two parts. You need both in Claude Code, and only the CLI in
Copilot:

| Part | What it installs | Coding agents |
| ---- | ---------------- | ------------- |
| Plugin | The skills, `dotagents:implement-spec`, the `reviewer` agent, and the `check` hook. | Claude Code. The Copilot CLI and VS Code can also load it. |
| CLI | The always-on rules, the skills for Copilot, and the files of a repository install. | Claude Code and Copilot. |

Plugins cannot ship always-on rules, so every coding agent needs the CLI.
`dotagents:implement-spec` and the agents work only in Claude Code.

## Install options

You pick a coding agent and a scope. The scope is global or repository:

- A global install covers every project on your computer, and writes
  nothing to your repositories. Use it for team repositories too.
- A repository install writes the skills and rules into one repository that
  you own. Commit the files, so collaborators get them without the plugin or
  the CLI.

The following table shows where each install puts the skills and the rules:

| Scope | Claude Code | Copilot |
| ----- | ----------- | ------- |
| Global | Skills from the plugin. Rules in `~/.claude/rules/dotagents.md`. | Skills in `~/.agents/skills/`. Rules in a block of `~/.copilot/copilot-instructions.md`. |
| Repository | Skills in `.claude/skills/`. Rules in `.claude/rules/dotagents.md`, or in a block of `AGENTS.md`. | Skills in `.agents/skills/`. Rules in a block of `AGENTS.md`. |

A repository install already gives Claude Code the skills. If you also have
the plugin, Claude Code lists each skill twice.

## Run the CLI

The CLI needs Node.js 20 or later. `npx` runs it without an install:

```bash
npx --yes @igorlau/dotagents
```

With no command, the CLI opens a wizard in a terminal. The wizard asks for
your coding agents and the scope. For a global install with Claude Code, it
offers to install the plugin. It writes nothing before you confirm.

To run `dotagents` as a command in any terminal, install the CLI globally:

```bash
npm install --global @igorlau/dotagents
```

In scripts and CI, use the commands with flags, such as
`--agents claude`. Without a terminal, no wizard opens. For all flags and
wizard questions, see [Install dotagents](docs/guide/01-install.md).

## Install in Claude Code

To set up Claude Code globally, run these commands in a terminal:

1. Add the marketplace:

   ```bash
   claude plugin marketplace add igorlau/dotagents
   ```

1. Install the plugin:

   ```bash
   claude plugin install dotagents@dotagents
   ```

1. Install the always-on rules:

   ```bash
   npx --yes @igorlau/dotagents install --agents claude
   ```

The plugin skills have the `dotagents:` namespace, such as
`/dotagents:spec`.

## Install in Copilot

To install the rules and the skills for Copilot globally, run the following
command:

```bash
npx --yes @igorlau/dotagents install --agents copilot
```

In Copilot, the skills have no namespace, so each name has the `dot-`
prefix, such as `/dot-spec`.

## Set up a repository

To record how a repository works, start `dotagents:setup` in Claude Code, or
`dot-setup` in Copilot. It writes the `.dotagents/` configuration, in GitHub
mode or in local mode. The other skills read it. Then run these commands
inside the repository:

| Command | Effect |
| ------- | ------ |
| `npx --yes @igorlau/dotagents scaffold` | Creates starter agent instructions: `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`, `.editorconfig`, and `.gitattributes`. It skips a file that exists. |
| `npx --yes @igorlau/dotagents init` | Installs the skills and rules into the repository. Commit the new files. |
| `npx --yes @igorlau/dotagents check enable` | Starts the plugin `check` hook in the repository. |

Run `scaffold` before `init`. `init` adds a block to `AGENTS.md`, and
`scaffold` does not overwrite an `AGENTS.md` that exists.

The `check` hook runs the `check` script of the repository at the end of
each turn that changes files. The hook runs only in a repository that you
enable, because the script is code of the repository.

## Update dotagents

To update the plugin, run these commands, then restart Claude Code:

```bash
claude plugin marketplace update dotagents
claude plugin update dotagents@dotagents
```

The plugin has no fixed version, so each commit to `main` is a new plugin
version. To update the rules and the CLI skills, run
`npx --yes @igorlau/dotagents self-update`.

## Remove dotagents

To remove dotagents, run these commands in a terminal:

1. Uninstall the Claude Code plugin:

   ```bash
   claude plugin uninstall dotagents@dotagents
   ```

1. Remove the marketplace:

   ```bash
   claude plugin marketplace remove dotagents
   ```

1. Remove the rules, and the skills for Copilot:

   ```bash
   npx --yes @igorlau/dotagents uninstall
   ```

   In a terminal, the command shows the files to remove and asks for
   confirmation. To remove a repository install, run the command in that
   repository.

## Commands

The following table gives a summary of the CLI commands. For the options,
run `dotagents --help`:

| Command | Description |
| ------- | ----------- |
| `install` | Install globally. |
| `init` | Install into the current repository. |
| `scaffold` | Create starter agent instructions in the current repository. |
| `check enable`, `check disable` | Start or stop the plugin `check` hook in the current repository. |
| `compress`, `compress enable`, `compress disable` | Show the savings of the plugin `compress` hook, or turn it on or off. |
| `update` | Apply the catalog of this CLI version to the installs. |
| `self-update` | Run `update` with the latest release. A CLI installed with `npm install --global` updates itself first. |
| `doctor` | Find missing or changed files in the installs, and Claude Code skills that the plugin also provides. |
| `list` | List the skills. |
| `uninstall` | Remove everything that dotagents installed. |

dotagents does not overwrite a file that you changed or that it did not
write. To overwrite the file, add `--force`. To see the changes first, add
`--dry-run`.

## What is included

The always-on rules in [`rules/`](rules/) cover working agreements, the
smallest complete change from
[ponytail](https://github.com/DietrichGebert/ponytail), code comments, code
style, and writing.

The 29 skills in [`skills/`](skills/) and
[`claude/skills/`](claude/skills/) load when a task needs them, or when you
start them. Only you can start `dotagents:close-pr`, `dotagents:handoff`,
`dotagents:improve-codebase-architecture`, `dotagents:retro`,
`dotagents:wayfinder`, and `dotagents:implement-spec`:

| Skill | Purpose |
| ----- | ------- |
| `dotagents:implement-spec` | Take a problem from one description to a staged change, with one spec approval and a Gate for each task. Claude Code only. |
| `dotagents:setup` | Record how the repository works in `.dotagents/`, so that the other skills follow it. |
| `dotagents:grilling` | Run an interview, in rounds of questions, that makes a plan clear. |
| `dotagents:domain-modeling` | Build the glossary and the ADRs of a project while you design, when `.dotagents/domain.md` allows them. |
| `dotagents:spec` | Write a spec of the problem, the solution, the user stories, and the decisions, as an issue or a local file. |
| `dotagents:tickets` | Split a spec into tickets that each stand alone, with blockers, as sub-issues or local files. |
| `dotagents:implement` | Write the code of a change or ticket to the standards of the repository and the language. |
| `dotagents:testing` | Write tests with a makeSut factory, alone or after `dotagents:implement`. |
| `dotagents:code-review` | Review a change on three axes, Correctness, Standards, and Spec, each in a new subagent. |
| `dotagents:security-audit` | Audit the whole codebase of a branch, or a path, for security vulnerabilities. |
| `dotagents:security-changes` | Check the working-tree changes for security problems. |
| `dotagents:ui` | Design and build a web interface, new or in a page that exists, with named rules for color, shape, motion, and effects. |
| `dotagents:ux-review` | Review UI code for UX and accessibility rules by reading the code, against the Vercel web interface guidelines. |
| `dotagents:ui-review` | Review UI changes visually in a browser against a live preview, or report why the review cannot run. |
| `dotagents:comments` | Delete the comments in a diff that no exception protects. |
| `dotagents:commit` | Commit changes as small, logical commits. |
| `dotagents:pr` | Write a pull request from the template of the repository, link its tickets, and open it after you confirm. |
| `dotagents:wayfinder` | Chart a map of decisions for a large idea, then resolve its tickets one at a time. |
| `dotagents:research` | Research a question against primary sources in a background subagent. |
| `dotagents:prototype` | Build a throwaway prototype to answer a question about logic or UI. |
| `dotagents:improve-codebase-architecture` | Find shallow modules, show deepening candidates in an HTML report, then grill the one you pick. |
| `dotagents:wizard` | Generate a bash wizard that walks a human through steps that only they can do. |
| `dotagents:retro` | Find what misled agents in a session or in the history, then fix the chosen causes with a check that prevents them. |
| `dotagents:explain-with-diagrams` | Draw a map or numbered steps of a repository, code, a refactor, or a spec as a tldraw file. |
| `dotagents:close-pr` | Merge a pull request after the safety stops, remove its branch and worktree, and record the ticket as merged or done. |
| `dotagents:debug` | Find the cause of a hard bug with a feedback loop. |
| `dotagents:handoff` | Give a summary of a conversation to another agent. |
| `dotagents:docs-writing` | Give docs the structure and format of the Google developer documentation style. |
| `dotagents:writing-for-agents` | Write skills, `AGENTS.md`, and `CLAUDE.md` files. |

The plugin also has 1 agent in [`claude/agents/`](claude/agents/). It runs one
axis of a review in a clean context, with a fixed model and effort:

| Agent | Purpose | Model | Effort |
| ----- | ------- | ----- | ------ |
| `dotagents:reviewer` | Review one axis of a change, and write the findings as JSON. | `sonnet` | `high` |

## Upgrade from 2.x

Version 3 renames the skills and the agent, and removes the skills that the
new flow replaces. Old names have no alias. If your own files cite an old
name, such as `dot-plan`, edit them by hand. In 2.x, the plugin gave each
skill the prefix `dot-` after its namespace, and Copilot used the name
with the prefix.

| In 2.x | In 3.0 |
| ------ | ------ |
| `dot-code-review`, `dot-comments`, `dot-commit`, `dot-debug`, `dot-docs-writing`, `dot-grilling`, `dot-handoff`, `dot-implement`, `dot-security-audit`, `dot-security-changes`, `dot-testing`, `dot-ui`, `dot-ui-review`, `dot-ux-review`, `dot-writing-for-agents` | Renamed. The plugin name drops the prefix, such as `dotagents:code-review`. Copilot keeps the prefix, such as `dot-code-review`. |
| `dot-plan` | Removed. Use `dotagents:grilling` and `dotagents:spec`. |
| `dot-roadmap` | Removed. Use `dotagents:tickets`. |
| `dot-factory` | Replaced by `dotagents:implement-spec`, which builds the tickets of a spec. Claude Code only. |
| `dot-correct` | Removed. Use `dotagents:retro`. |
| `dot-walkthrough-branch`, `dot-walkthrough-changes` | Removed. Use `dotagents:explain-with-diagrams`. |
| `dot-implementer`, `dot-tester` (agents) | Removed. `dotagents:implement` writes the code and the tests. |
| `dot-reviewer` (agent) | Renamed to `dotagents:reviewer`. It reviews one axis. |

New in 3.0: `dotagents:setup`, `dotagents:domain-modeling`, `dotagents:spec`,
`dotagents:tickets`, `dotagents:pr`, `dotagents:close-pr`,
`dotagents:wayfinder`, `dotagents:research`, `dotagents:prototype`,
`dotagents:improve-codebase-architecture`, `dotagents:wizard`,
`dotagents:retro`, and `dotagents:explain-with-diagrams`.

A repository now keeps its configuration in `.dotagents/`. Run
`dotagents:setup` once in each repository.

## Learn the flow

The skills form one flow: write the spec, split it into tickets, build each
ticket, then review and ship. The [guide](docs/guide/README.md) teaches the
flow, with `dotagents:implement-spec` in Claude Code and by hand in Copilot.

## More information

- [Design specification](SPEC.md)
- [Contributing guide](CONTRIBUTING.md): report problems with issues, and
  propose changes with pull requests
- [Third-party notices](THIRD_PARTY_NOTICES.md)
- [License (MIT)](LICENSE)
