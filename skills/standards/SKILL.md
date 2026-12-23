---
name: standards
description: Compare a repository with the dotagents coding standards, and adopt the ones that you confirm as proven lint rules or agent instructions.
disable-model-invocation: true
---

# Standards

Compare this repository with the standards catalog, then adopt what the user confirms. A standard that the linter can check becomes a lint rule with proof. Each other standard becomes an instruction for agents. Write nothing before the user confirms.

## 1. Read the repository

Find these facts yourself:

- **Mode**: the first line of `.dotagents/issue-tracker.md`, `Mode: github` or `Mode: local`. When the file is missing or invalid, stop and offer `dotagents:setup`.
- **Stack**: the language, the frameworks, and the architecture, from the manifests and the source folders.
- **Linter**: its configuration, its installed plugins, and the command that runs it. Note if the check command of the repository runs it.
- **Agent instructions**: `AGENTS.md`, `CLAUDE.md`, `.claude/rules/`, `.github/copilot-instructions.md`, and each file that they point to.
- **Standards record**: `.dotagents/standards.md`.

Done when you can name each one, or say that the repository has none.

## 2. Sort the standards

Read [`references/catalog.md`](references/catalog.md). Compare each standard with its entry in the record. A standard is **new** when it has no entry, or when its entry says `not possible` and it is now possible. It is **changed** when the saved `Avoid` or `Instead` text differs from the catalog. Each other standard is **settled**: it keeps its recorded decision, also `declined`.

For each standard, decide what can hold it, in this order:

1. A built-in rule of the linter or of an installed plugin, with its options. It must report every case that the standard avoids, and nothing else.
2. A custom lint rule, when no built-in rule fits.
3. An agent instruction, when no lint rule can judge it, or the repository has no linter.

Then put each standard in the first group that fits:

| Group | The standard |
| ----- | ------------ |
| Already in place | The repository already holds it, with the lint rule or the instruction that fits. |
| Not possible | Its condition does not hold, or the stack prevents it. |
| Optional | Its condition is `optional`. |
| Needs adaptation | It needs a custom lint rule, a change to its text, or a change to a convention of the repository. |
| Ready to apply | A built-in lint rule or an instruction holds it as written. |

Done when each standard of the catalog has one group.

## 3. Show and confirm

Show each group with its standards, and each recorded decision next to its standard. For each new or changed standard, show the rule or the instruction that you plan to write, the files that change, and each new dependency.

In `local` mode, stop after you show them. Ask nothing and write no file, because each file can reach the team.

In `github` mode, ask the user to confirm the new and changed standards. With none of them, ask nothing, and go to step 5.

Done when the user has confirmed, or has nothing to confirm.

## 4. Write

- **Lint rules**: set each rule to `error`, so that the check fails. When the configuration already sets that rule, merge the options, because a second setting replaces the first.
- **Custom rules**: keep each rule and its test in the repository. The test holds the `Bad` and `Good` examples, and the test command of the repository runs it.
- **Instructions**: add each one where the repository keeps its agent instructions, in the format of that file. With no such file, write `AGENTS.md`, and a `CLAUDE.md` with the line `@AGENTS.md`. State the `Avoid` and `Instead` text, so that a collaborator without dotagents can follow it.
- **Record**: write one entry in `.dotagents/standards.md` for each new or changed standard, and keep the other entries unchanged:

```markdown
# Standards

## <name>

- Avoid: <the `Avoid` text of the catalog, unchanged>
- Instead: <the `Instead` text of the catalog, unchanged>
- Decision: <`lint`, `instruction`, `declined`, or `not possible`>
- Reason: <one sentence>
```

Done when each confirmed standard has a rule or an instruction, and each standard has a record entry.

## 5. Prove each lint rule

Prove each lint rule, also one that was already in place. Use the examples as the catalog writes them.

1. Write the `Bad` and `Good` examples to two new files beside the real source, where the linter configuration applies.
2. Run the linter on both files.
3. The rule passes when the linter reports it for each case in the `Bad` file, and never in the `Good` file. A parse error or the report of another rule proves nothing.
4. Delete the two files.

Correct a rule that fails, and prove it again. When it still fails, remove the rule and its test. Write the standard as an instruction, and record `instruction` with the failed proof as the reason.

Done when each lint rule passes, or its standard is an instruction.

## 6. Check and report

Run the check and test commands of the repository. When a new rule fails on old code, report the count and the files, and leave that code unchanged.

Report these items:

- each standard with its group and its decision
- each lint rule with the output of its proof
- each rule that failed its proof and moved to the agent instructions
- the standards that no tool checks
- the result of each check, and a check command that does not run the linter

Leave the commit to the user, and suggest `dotagents:commit`.
