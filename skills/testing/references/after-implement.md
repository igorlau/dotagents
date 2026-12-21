# Tests after dotagents:implement

Details for the [`dotagents:testing`](../SKILL.md) skill when it runs after `dotagents:implement`, with or without a ticket. `dotagents:implement` calls this skill after the code exists. Use red-green TDD, where a test fails before the code exists, only when the user asks for it.

Read the lists of `dotagents:implement`, "Expected failures" and "Behaviors that need tests", and the diff of the change. When the change is a ticket, read its "Test cases" section.

1. Write each test case of the ticket that is not a test yet, in the test file that the case names. Use the order and the names that the cases give.
2. Change each test in "Expected failures" so that it asserts the new behavior.
3. Add a test for each item in "Behaviors that need tests", in the test file of its module.
4. Take each assertion from the ticket or the request, not from the code. When a test fails because the production code is wrong, stop and report the failure. Keep the production code as it is.

Done when each test case of the ticket is a test, and the test command of the repository passes, with its output shown.

## Reply

End with this reply:

```markdown
**Summary:** <what you did, in 3 sentences or fewer>
**Tests:** <the test command and its result line>
**Files:** <the test files that you changed>
**Blockers:** <what stops the review, or "none">
```
