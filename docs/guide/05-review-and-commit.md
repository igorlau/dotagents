# Review and commit

Review every change before you commit it. A `dotagents:implement-spec` run reviews its
change for you. For any other change, start the review yourself.

## Read the review of dotagents:implement-spec

After the last task, `dotagents:implement-spec` starts one `dotagents:reviewer` agent
for the whole change. To get a review earlier, ask for it during the build.
A script picks the lenses from the changed files:

- Requirements and code: always. The code lens uses `dotagents:code-review` and
  `dotagents:comments`.
- Security: when a changed file is not Markdown. It uses
  `dotagents:security-changes`.
- UX: when a changed file is UI code, such as `*.tsx` or `*.css`. It uses
  `dotagents:ux-review`.
- Docs: when a changed file is Markdown. It uses `dotagents:docs-writing`.

The UI review with `dotagents:ui-review` runs in the main session. It needs a `dev`
or `start` script in the repository and a browser tool in the session.
Otherwise, the report says why it skipped.

The agent fixes every finding, and the review loop runs until no finding is
open, or until it escalates. See
[The flow](02-the-flow.md#the-review). At the end, the agent stages all
changes and writes `report.md` in the run directory. Read the report and the
staged diff, then commit with `dotagents:commit`.

## Review the diff with dotagents:code-review

Start [`dotagents:code-review`](../../skills/code-review/SKILL.md) with
a target, such as the uncommitted changes, a branch, or a pull request:

```text
/dotagents:code-review the uncommitted changes
```

The review has three axes, each in a new subagent. The Correctness axis finds bugs.
The Standards axis finds code that is harder to read or change than it
must be, and its tone is direct. The Spec axis checks the change against the
ticket. Each finding gives its severity, its `file:line`, and the smallest fix.

The [report](../../skills/code-review/SKILL.md#4-report) ends
with a "Make it impossible" section: a lint rule or a type that would prevent
each class of finding. To add one, use `dotagents:correct`. See [Make it yours](07-make-it-yours.md).

Ask the agent to fix the findings that you accept, then review again.

## Other reviews

Each of these skills reviews one kind of problem:

- [`dotagents:security-audit`](../../skills/security-audit/SKILL.md): audit a
  whole codebase, a branch, or a path for security problems.
- [`dotagents:security-changes`](../../skills/security-changes/SKILL.md): check
  the uncommitted changes for security problems.
- [`dotagents:ux-review`](../../skills/ux-review/SKILL.md): review UI code for
  UX and accessibility rules by reading the code.
- [`dotagents:ui-review`](../../skills/ui-review/SKILL.md): review UI changes in
  a browser, against a live preview.

## Delete comments with dotagents:comments

The always-on comments rule deletes comments by default. To check the
comments in a diff, start
[`dotagents:comments`](../../skills/comments/SKILL.md):

```text
/dotagents:comments
```

The agent flags each comment that no exception protects, reports the list,
and deletes the comments after you agree.

## Commit with dotagents:commit

Start [`dotagents:commit`](../../skills/commit/SKILL.md):

```text
/dotagents:commit
```

The agent splits the changes into small, logical commits, and shows each
group and its message before it commits. It uses the commit convention of
the repository, or Conventional Commits.

After a `dotagents:implement-spec` run, the Gate already ticked each task. When you build
a task by hand, tick the task in the roadmap `README.md` after the commits:
change `- [ ]` to `- [x]`. The next `dotagents:implement` run with the roadmap
directory then picks the next task.

Next: [Rules and principles](06-rules-and-principles.md).
