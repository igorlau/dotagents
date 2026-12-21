# Levels and proof

Try each level in this order, and take the first one that prevents the class.

1. Architecture: make the mistake impossible. Give each piece of state one owner and each task one supported way. Hide internals so that the wrong import fails. Replace lists that people keep in sync by hand with one source of truth. Delete the old ways and the dead code that an agent would copy.
2. Types: make the bad state impossible to write.
3. Lint rule or CI check: use it when the bad code still compiles. Write an error that names the file, type, or function to use instead. If the pattern is already common, fail only when a change adds more of it.
4. Test: test the behavior. Fix or delete a test that passes when its behavior breaks, or that fails when only the internals change.
5. Docs or agent rules: use this level only for a judgment call that no check can enforce. Nothing fails when an agent skips a doc, so add an example of the mistake.

## Where agent files belong

- `CLAUDE.md` and `AGENTS.md`: every agent reads them, so use them for navigation pointers only.
- Coding standards file: the reviewer reads it, and the implementer does not. Add a pointer to a docs folder when it grows past 1,000 lines.
- Docs: write a reference file that another file points to. Look for an existing doc before you write a new one.
- Skills: use a skill for knowledge that needs a description in the context, or for a command that the user starts.

The implementer has the most context pressure, because it explores, writes, and debugs. The reviewer receives a diff and has the least. Put the enforcement of standards in the review.

## Proof

- Apply a real past mistake, run the check, and show the error. Then remove the mistake.
- Put each exception on the line that needs it, with a reason and the approval of the user.
- Run the same command that CI runs.
