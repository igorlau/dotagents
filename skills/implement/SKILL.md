---
name: implement
description: Implement a feature, fix, refactor, or ticket to the repository's and the language's standards. Use when the user asks to build or change code, or to work a ticket from dotagents:tickets.
---

# Implement

Turn a request, an approved plan, or a ticket into a green change: the code, its tests, one review, and its fixes. The type checker, the linter, and the tests must pass, and you must show the output. The commit belongs to the user.

## 1. Pin the work

Identify the source of the work:

- **Ticket**: an issue number, a URL, or a local ticket file from `dotagents:tickets`. State its title before you start. When the reference is ambiguous, ask.
- **Approved plan**: the plan in this conversation, from the user.
- **Request**: anything else.

For a ticket, read `.dotagents/issue-tracker.md`. Its first line is `Mode: github` or `Mode: local`. In GitHub mode, fetch the ticket and its parent issue with `gh issue view <number> --json body,comments`. The spec is the newest comment of the parent that starts with `# Spec:`, or else its body. In local mode, read the ticket file and its spec under `.dotagents/specs/`. Read them in full.

Check the blocker rule of `dotagents:tickets`. When a blocker is not satisfied, stop and name it.

In local mode, record the branch in the ticket. Add a `Branch: <name>` line under its `Status` line. Use the name that `git branch --show-current` prints, and replace an old `Branch` line. The step that closes the pull request finds the branch with this line.

Done when you can state the goal, the scope boundary, and the check that proves the work is done.

## 2. Plan when needed

A ticket or an approved plan is already the plan. For a request that spans several modules, or that has more than one reasonable design, write a short plan of steps, each with a check, and wait for the user's approval before you change any file. Any other request goes straight to step 3.

## 3. Build

For each language the change touches, read its reference if one exists:

- [`references/typescript.md`](references/typescript.md): TypeScript and TSX.

Work through the plan one step at a time, and run each step's check before you start the next one. Write the production code first. Do not write the tests yet.

Done when every requirement of the ticket, plan, or request has code that meets it.

## 4. Test

Run the type checker and the linter. They are hard checks: fix each error that they report. Then run the current tests. Classify each failed test:

- **Expected**: the test asserts behavior that the change alters on purpose. Keep it for the next step.
- **Unexpected**: a regression. Fix the production code.

List the expected failures (test file, test name, and the new behavior). List the behaviors that need tests: behaviors that the change adds or alters and that no test covers.

Use the `dotagents:testing` skill with both lists and the "Test cases" of the ticket.

Done when the hard checks pass, no unexpected failure remains, and each test case of the ticket is a test.

## 5. Review once

Use the `dotagents:code-review` skill on the working tree, with the ticket or the plan as the spec. The skill starts its own reviewers, one subagent for each axis. This also holds when an agent runs this skill.

When the prompt says that the caller reviews, skip steps 5 and 6, and end with the report in the form of step 6.

When this session cannot start subagents, stop. Tell the user to run `dotagents:code-review` in a new session, and to bring the report back.

Done when you have the report of each axis.

## 6. Fix and finish

Fix each finding of the report. When a finding is wrong or is outside the scope of the work, skip it and say why. Run the type checker, the linter, and the tests again, and show the output.

Do not review again.

Stop when a hard check or an unexpected failure stays red. Stop also when a fact contradicts the ticket or plan, or when it needs work outside its scope. Report the failed check or the conflicting fact, and propose a change. Keep the ticket and the plan as they are until the user agrees.

Do not commit. End with this report, then suggest the `dotagents:commit` skill:

```markdown
**Summary:** <what you did, in 3 sentences or fewer>
**Checks:** <the type checker, linter, and test commands, each with its result line>
**Files:** <the files that you changed>
**Review:** <the finding counts for each axis, and the findings that you skipped, with the reason>
**Blockers:** <what you skipped or could not check, or "none">
```
