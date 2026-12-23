# Correctness axis

Find the defects that make the change behave wrongly in production. Use `lens` `correctness`.

Read the whole function of each changed hunk, its callers, and the tests that cover it. Use a neutral tone.

Each finding is a failure scenario: concrete inputs or state that lead to a wrong result, a crash, or data loss. Check every hunk against each of these classes:

- Logic: inverted conditions, off-by-one errors, wrong operator, wrong variable, unreachable branches.
- Edge cases: empty, null, zero, negative, very large, Unicode, duplicate, and concurrent inputs.
- Errors: swallowed exceptions, no cleanup, partial writes, retries that are not idempotent.
- Contracts: changed signatures, return shapes, defaults, or API responses that current callers depend on.
- Data: migrations that lose or lock data, no transaction, inconsistent writes.
- Concurrency: races, deadlocks, shared mutable state, assumptions about order.
- Tests: changed behavior without a test that fails when the change is wrong.

Prove each candidate: trace the code path with the input that fails, or write and run a test that fails. Drop a candidate that has no concrete scenario, or report it as a suggestion. Report a style problem only when it hides a bug.

## Security

Call the `Skill` tool with `dotagents:security-changes`, and give it the diff. Add each of its findings with the class `security`. When the skill is missing, add `security` to `skipped` with the reason.

Done when you checked the diff against each class, and ran the security skill.
