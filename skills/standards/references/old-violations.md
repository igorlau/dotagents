# Old violations

The steps of [`dotagents:standards`](../SKILL.md) for a lint rule that the code already breaks. Apply the choice of the user after the proof of the rule, because a corrected rule can count differently. When the count changed, show the new count and ask again. Fix first, then block.

## Fix them

Fix each violation, and keep the behavior of the code. Read the diff of each autofix of the linter. The step is done when the rule reports nothing, and the type checker and the tests pass. When a fix must change behavior, ask the user to block only new ones or to decline the rule.

## Block only new ones

A new violation must fail the check, and a saved count can only go down.

Use the baseline of the linter when it has one:

- **ESLint**: `--suppress-rule NAME` saves the counts, and `--prune-suppressions` lowers them.
- **Oxlint**: `--suppress-all` saves the counts, and `--prune-suppressions` lowers them. `--help` does not list these flags, so try them. `--suppress-all` saves every error of every rule, so copy the saved file before the command. After the command, keep the new entries of only the rules that you block now. Restore each other entry from the copy.

With no baseline, write a script in the repository that runs the linter and saves one count for each rule and file. The script fails in each of these cases:

- A count is higher than the saved count, or an error has no saved count.
- A count is lower than the saved count. The update command of the script then saves the lower count, and it never adds or raises one.
- The linter crashes or returns no result.

Keep a test of the script in the repository, and let the test command run it.

Then do these steps:

1. Add the saved counts to the `Added` line of the record entry of the standard.
2. Make the check command run the linter, or the script in its place.
3. Add an agent instruction: keep each saved count, or lower it with the prune or update command. Name that command. On a new violation, the linter can suggest the suppress command, which raises the count.
4. Prove the block. Run the check, which must pass. Add one violation to a file with a saved count, and see the check fail. Then remove the violation.

## Decline the rule

Remove or restore each item in the `Added` line of the record entry, such as the rule, its test, and its instruction. Then record `declined`, with `Added: none` and the reason of the user.
