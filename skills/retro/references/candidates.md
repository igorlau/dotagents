# Candidate categories

Look for a candidate in each category. A category without a candidate is not a finding.

## Navigation

The agent took a long time to find the right file, or missed a hidden dependency between files. Add a navigation pointer. It is one line in a steering file that names the file to read.

## Automated checks

The agent made a mistake that a linter, a type check, or a test could catch. Read the check command of the repository first, such as the `lint` and `check` scripts and the CI workflow. A check that exists but is unwired or broken is the finding. Do not write a second check.

A repository with no guardrail has a finding of its own. A guardrail is a pre-commit hook or a CI job that runs the linter, the type checker, and the tests.

## Coding standards

The reviewer did not catch a mistake. Classify the violation first.

- Mechanical: a fixed syntactic pattern, a banned API, an import shape, or a file location rule. Build a deterministic check in the linter, a hook, or a CI job, whichever the repository makes cheapest. Do not write a rule.
- Judgment call: cross-file consistency, or a match with the surrounding style. Write a rule in the coding standards file that the reviewer reads, and add an example of the mistake.

Check whether an existing rule is wrong, or can lose words.

## Steering files

Steering files are `AGENTS.md`, `CLAUDE.md`, and the global instruction files of the user. They go into the context of every agent, so keep them short. Look for instructions that a check or a standards rule could hold instead. Look for no-ops. A no-op is an instruction that does not change the behavior of the agent.

## Tool economy

The agent made an expensive tool call that a smaller call could replace. Look at custom tools, CLIs, and MCP servers that return more tokens than the agent needs.

## Information access

The agent lacked a fact that it needed. Look for a way to give it access, such as dev server logs in a file, or read-only access to a third-party service.
