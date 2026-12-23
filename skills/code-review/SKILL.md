---
name: code-review
description: Review a change on Standards, Spec, and, for risky changes or on request, Correctness, each in a new subagent. Use when the user asks to review code, a commit, a branch, or a pull request, or before you commit a non-trivial change.
---

# Code review

Review the change on up to three axes, and give one report that shows the axes side by side. Each axis runs in a new subagent with no history of the implementation. Never start a reviewer as a fork of this session.

| Axis | Question | Reference |
| ---- | -------- | --------- |
| Correctness | Does the change behave wrongly in production? | [`correctness.md`](references/correctness.md) |
| Standards | Does the change follow the standards of the repository, and keep the code easy to change and small? | [`standards.md`](references/standards.md) |
| Spec | Does the change do what the spec and the ticket ask, and no more? | [`spec.md`](references/spec.md) |

Code that follows a repository convention is not a finding, even when general practice differs. Code that breaks one is a finding.

## 1. Pick the target

Use the target the user named. Otherwise pick the first one that applies:

1. A pull request number or URL: `gh pr diff <number>`.
2. The working tree, when it has changes: `git diff HEAD`.
3. The current branch against its base, with the working tree: `git diff $(git merge-base HEAD origin/main)`. Use the repository's default branch name.

For option 2 or 3, add each untracked file from `git ls-files --others --exclude-standard`.

State the target in one line. Stop when the diff is empty.

For option 2 or 3, when `"$(git rev-parse --git-common-dir)/dotagents/review/$(git branch --show-current).json"` exists, this is a second review. Read [`second-review.md`](references/second-review.md) and follow it, unless the user asks for a full review.

## 2. Find the spec

Look for the spec in this order:

1. The ticket or spec that the user named.
2. An issue number in the commit messages or the pull request. In GitHub mode, read the ticket and its parent spec issue.
3. In local mode, the files under `.dotagents/specs/` that match the branch.

When there is no spec, skip the Spec axis, and say so in the report.

## 3. Start the reviewers

Standards runs on every review, and Spec runs when there is a spec. Correctness runs only when the user asks for it, or for a search for bugs, or when the diff touches one of these:

- authentication or permissions, money, personal or health data, untrusted input
- migrations or data deletion, concurrency or retries, a public API

For option 2 or 3, make the tree of the state that the reviewers read, untracked files included, before they start:

```bash
export GIT_INDEX_FILE="$(mktemp -u)"; git add -A && git write-tree; rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
```

Create a temporary directory with `mktemp -d`. Start one reviewer for each axis that runs, in the foreground and in parallel. Give each one this prompt:

```text
Axis: <correctness | standards | spec>
References: <absolute path of the references directory of this skill>
Diff: <the diff command, and the untracked files>
Spec: <the spec and the ticket, or "none">
Output: <temporary directory>/<axis>.json
```

- In Claude Code with the dotagents plugin, start the `dotagents:reviewer` agent. The agent pins the model and the effort.
- Without that agent, as in Copilot, start the generic subagent for each axis with the session model. Add this line to the prompt: "Read `<References>/<axis>.md` and `<References>/findings-json.md`, do what they say, and change no file except Output. With a Previous line, report each saved finding of your axis that is still open, and judge new findings only in the Diff." Write in the report that the reviewers ran as generic subagents with the session model.
- When this session cannot start subagents and did not write the code, run those axes in sequence in this session, and write that in the report. Otherwise stop, and ask the user to run the review in a new session.

Done when each axis has its JSON file.

## 4. Report

Read each JSON file. Do not merge the axes, and do not rank a finding against a finding of another axis. Under each axis, write the findings from most to least severe. Give the **Scenario** for a Correctness finding, and the **Cost** for the other axes:

```markdown
## Correctness | Standards | Spec

### <high | medium | low> <one-line summary>
`path/to/file.ts:42` (<class>)
**Scenario:** <inputs or state>, then <wrong result>
**Cost:** <what a reader or the next change pays>
**Proof:** <the proof of the finding>
**Fix:** <smallest change that removes the problem>
```

After the findings of an axis, list its suggestions under `### Suggestions`, one line each with `path:line`.

Start the report with the reviewers that ran: the agent and the model of each axis, "generic subagents, session model", or "this session, in sequence". When Correctness did not run, write that here, with the reason. Write also that its security check did not run, and that the user can ask for the axis. Add each check of `skipped` with its reason. When an axis has no finding, write that it found no defects, and list what it checked.

Then write one line: the number of findings for each axis, and the worst finding within each axis.

End the report with this section. Write one line for each class of finding in the report. Prefer a tool that the repository already runs:

```markdown
## Make it impossible

- <finding class>: <the type, lint rule, or check that prevents it, or "none">
```

Change code only when the user asks for fixes. A fix covers each finding, of every severity. A suggestion changes only when the user picks it.

For option 2 or 3 on a named branch, save the review to the path of step 1, and replace any older file:

```json
{"head": "<git rev-parse HEAD>", "tree": "<tree>", "findings": [], "suggestions": []}
```

Each finding and suggestion keeps the fields of its axis file. `<tree>` is the tree of step 3.

## 5. Comment on the pull request

Post comments only when the user asks. Before you write a comment, read [`pr-comments.md`](references/pr-comments.md): every comment follows its structure.
