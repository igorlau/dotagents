# Findings as JSON

Write one JSON object to the **Output** path with Bash. Then parse it with `node -e` to prove that it is valid JSON.

- `checked`: a list of what you checked, as short phrases.
- `skipped`: each check that did not run, with the reason, such as `[{"check": "security", "reason": "..."}]`. Leave it out when every lens ran.
- `findings`: a list of `{"lens", "file", "line", "class", "severity", "summary", "fix", "scenario", "cost", "story"}`.

Rules for the fields:

- `lens` is the axis you run: `correctness`, `standards`, or `spec`.
- `line` is the line on the new side of the diff.
- `class` and `severity` come from [`finding-classes.md`](finding-classes.md). Give each finding one class, the class of the root cause.
- Give `scenario` only for a Correctness finding, and `cost` only for a Standards or a Spec finding.
- Give `story` only for a Spec finding, such as `US9`.

Reply with only the output path and the finding count by severity, such as `<path>: 0 high, 2 medium, 5 low`.
