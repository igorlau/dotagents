# Findings as JSON

Write one JSON object to the **Output** path with Bash. Then parse it with `node -e` to prove that it is valid JSON.

- `checked`: a list of what you checked, as short phrases.
- `skipped`: each check that did not run, with the reason, such as `[{"check": "security", "reason": "..."}]`. Leave it out when every lens ran.
- `findings`: a list of `{"lens", "file", "line", "class", "severity", "summary", "proof", "fix", "scenario", "cost", "story"}`.
- `suggestions`: a list of `{"lens", "file", "line", "summary", "fix"}`, for each candidate without a proof.

Rules for the fields:

- `lens` is the axis you run: `correctness`, `standards`, or `spec`.
- `line` is the line on the new side of the diff.
- `class` and `severity` come from [`finding-classes.md`](finding-classes.md). Give each finding one class, the class of the root cause.
- Give `scenario` only for a Correctness finding, and `cost` only for a Standards or a Spec finding.
- Give `story` only for a Spec finding, such as `US9`.

Reply with only the output path and the finding count by severity, such as `<path>: 0 high, 2 medium, 5 low`.

## Proof

A finding has at least one proof that you checked. `proof` states it in one or two sentences:

- A failure scenario: inputs or state that lead to a wrong result, traced in the code or shown by a test.
- A documented rule that the change breaks: the file and the rule, from the repository or from a skill that your axis tells you to run.
- A spec or ticket criterion that the change does not meet: the quoted line.
- Code that no line of the spec or the ticket asks for: the quoted task and the `file:line` of the code.
- A cost that a reader can verify: dead code, a copy of a function, test, or platform feature that you name, or docs that contradict the code that you cite.

A design preference, such as a better name or another structure, has no proof. So does a rule or a smell of an axis reference on its own. Put it in `suggestions`.

## Follow-up review

When the prompt has a `Previous:` line, read that file. Check each saved finding of your axis against the current code, and report each one that is still open. Report new findings only in the lines of **Diff**. Also report what those lines break.
