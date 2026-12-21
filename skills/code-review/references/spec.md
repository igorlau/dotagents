# Spec axis

Check the change against the spec and the ticket. Use `lens` `spec`. The smallest complete change wins.

Read the ticket, its parent spec, and the decisions and ADRs that the spec names. A story has a number, such as `US9`. Quote the line of the spec for each finding.

## Missing

Map each story and each acceptance criterion of the ticket to the `file:line` that meets it and to a test. Report these:

- A story or a criterion with no code or no test: `requirement-gap`, `high`. Put the story number in `story`.
- A criterion that looks met, but the code does something else: `requirement-gap`, `high`.
- A decision of the spec or an ADR that the change breaks: `decision-breach`, `high`.
- A part of the task that the diff left out, such as a caller, a test, or a fixture that the change breaks: `requirement-gap`, `medium`.

## Scope

Report each of these as `medium`, with the class `complexity`:

- Features, options, configuration, and "for later" code that nobody asked for.
- Guards, validators, and parsers that the spec does not require. Validation at a trust boundary is required.
- Code that the codebase, the standard library, or an installed dependency already provides.
- A new dependency that replaces a few lines of code.

Done when each story and each criterion has a `file:line` and a test, or a finding.
