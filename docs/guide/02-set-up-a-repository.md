# Set up a repository

The skills of the flow read the configuration of a repository from
`.dotagents/`. `dotagents:setup` writes it. A skill that needs the
configuration stops and offers `dotagents:setup` when the folder is missing or
invalid.

## Run dotagents:setup

Start [`dotagents:setup`](../../skills/setup/SKILL.md) in the repository:

```text
/dotagents:setup
```

The agent reads the repository and shows one draft with every value filled
in. It looks up the remote, the default branch, the merge methods, the
protected branches, and the signals of production. It asks you only about
what it cannot find. It always asks these four questions:

1. The mode: `github` or `local`.
1. The branches that `dotagents:close-pr` must not merge into.
1. Production: how a change reaches production. The values are `merge`,
   `release`, `deploy`, and `confirm`.
1. Domain docs: `yes` or `no`.

The agent writes nothing before you approve the draft. Then it writes three
files in `.dotagents/`:

| File | What it records |
| ---- | --------------- |
| `issue-tracker.md` | The mode, the remote, the default branch, and the board. |
| `close-process.md` | How `dotagents:close-pr` merges, and how a change reaches production. |
| `domain.md` | Whether the skills use a glossary and ADRs. |

It also adds `.tmp/` to `.gitignore`, or to `.git/info/exclude` in local
mode, because `dotagents:implement-spec` keeps its worktrees there.

## Pick a mode

| Mode | Specs and tickets | The `.dotagents/` folder |
| ---- | ----------------- | ------------------------ |
| `github` | Issues. A spec is a comment on an issue, and each ticket is a sub-issue of that issue, with native blocking edges. | Committed with the repository. |
| `local` | Files in `.dotagents/specs/<slug>/`. | Excluded with `.git/info/exclude`, with its own Git history. |

Use `local` when the team must not see your specs, your tickets, or the
configuration. Local mode writes only configuration, specs, and tickets. It
never copies the skills into the repository.

To change the mode later, run `dotagents:setup` again. The agent lists what
stays open, states the effects, and waits for your confirmation.

## Merged and done

A ticket is `merged` when its change is merged and not yet in production. It
is `done` when its change is in production. The `Production` value of
`close-process.md` tells `dotagents:close-pr` which one applies. When
production is not the merge, set the host so that a merge does not close the
issue, or let `dotagents:close-pr` reopen it as `merged`.

## Add the files of an agent

`dotagents:setup` does not write `AGENTS.md`, the skills, or the rules. These
CLI commands do. Run them inside the repository:

| Command | Effect |
| ------- | ------ |
| `npx --yes @igorlau/dotagents scaffold` | Creates starter agent instructions: `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`, `.editorconfig`, and `.gitattributes`. It skips a file that exists. |
| `npx --yes @igorlau/dotagents init` | Installs the skills and the rules into the repository. Commit the new files. |
| `npx --yes @igorlau/dotagents check enable` | Starts the plugin `check` hook in the repository. |

Run `scaffold` before `init`. See [Install dotagents](01-install.md) for the
details of each command.

## Check the setup

To check the files of `.dotagents/`, run the following command:

```bash
npx --yes @igorlau/dotagents doctor
```

Next: [The flow](03-the-flow.md).
