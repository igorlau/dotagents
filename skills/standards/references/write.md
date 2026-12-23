# Write the standards

The steps of [`dotagents:standards`](../SKILL.md) that write the confirmed decisions. Write each accepted standard. A declined standard gets its record entry.

- **Lint rules**: set each rule to `error`, so that the check fails. When the configuration already sets that rule, merge the options, because a second setting replaces the first.
- **Custom rules**: keep each rule and its test in the repository. The test holds the `Bad` and `Good` examples, and the test command of the repository runs it.
- **Compiler settings**: when the `Instead` text names a compiler setting and the framework allows it, set it in `tsconfig.json`. When the type checker then fails, ask the user to fix the errors or to leave the setting off.
- **Instructions**: add each one where the repository keeps its agent instructions, in the format of that file. With no such file, write `AGENTS.md`, and a `CLAUDE.md` with the line `@AGENTS.md`. State the `Avoid` and `Instead` text, so that a collaborator without dotagents can follow it.
- **Divergences**: when the user picks the standard, change the text or the setting that states the convention, so that the repository states one rule. When the user keeps the convention, record `declined`.
- **Declined after adoption**: a standard that the user now declines can have items in the `Added` line of its record. Show them, and after the user confirms, remove or restore each one.
- **Record**: write one entry in `.dotagents/standards.md` for each new or changed standard, and keep the other entries unchanged:

```markdown
# Standards

## <name>

- Avoid: <the `Avoid` text of the catalog, unchanged>
- Instead: <the `Instead` text of the catalog, unchanged>
- Decision: <`lint`, `instruction`, `declined`, or `not possible`>
- Added: <each rule, test, saved count, instruction, setting, and text that this skill wrote or changed for the standard, in this run or an earlier one, or `none`>
- Reason: <one sentence. For `declined`, the reason of the user, or `no reason given`. For an adapted or `not possible` standard, the reason from step 2>
```
