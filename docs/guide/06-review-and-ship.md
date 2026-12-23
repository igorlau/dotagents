# Review and ship

Review every change before you commit it. `dotagents:implement` and
`dotagents:implement-spec` run one review for you. For any other change,
start the review yourself.

## Review the diff with dotagents:code-review

Start [`dotagents:code-review`](../../skills/code-review/SKILL.md) with
a target, such as the uncommitted changes, a branch, or a pull request:

```text
/dotagents:code-review the uncommitted changes
```

The review has up to three axes, each in a new subagent:

| Axis | What it checks |
| ---- | -------------- |
| Correctness | Bugs. It runs on request, or for a risky change. |
| Standards | Code that is harder to read or change than it must be. |
| Spec | The change against the ticket or the spec. |

Correctness runs when you ask for it, or when the diff touches authentication,
permissions, money, personal or health data, untrusted input, migrations, data
deletion, concurrency, retries, or a public API. The report says when it did not run.

Each finding gives its severity, its `file:line`, and the smallest fix. In
Claude Code, each axis runs in the `dotagents:reviewer` agent, which has a
fixed model and effort and cannot start other agents. Copilot does not start
that agent, so the skill starts a generic subagent with the session model for
each axis.

The [report](../../skills/code-review/SKILL.md#4-report) ends with a "Make it
impossible" section: a lint rule or a type that would prevent each class of
finding. To add one, use `dotagents:retro`. See
[Make it yours](08-make-it-yours.md).

A finding has a proof, such as a failure scenario or a documented rule. An item
without a proof is a suggestion. A fix covers each finding. It covers a
suggestion only when you pick it.

A review of the working tree or of the current branch saves its result in the
Git directory. A review of a pull request by number saves nothing. The next
review of the branch checks the saved findings and the changes since the saved
review. It reads the whole diff again after a rebase or a merge, or when its
target holds commits that no review read. You can also ask for a full review.
An axis that did not run before reads the whole diff.

## Other reviews

Each of these skills reviews one kind of problem:

- [`dotagents:security-audit`](../../skills/security-audit/SKILL.md): audit a
  whole codebase, a branch, or a path for security problems.
- [`dotagents:security-changes`](../../skills/security-changes/SKILL.md): check
  the uncommitted changes for security problems.
- [`dotagents:ux-review`](../../skills/ux-review/SKILL.md): review UI code for
  UX and accessibility rules by reading the code.
- [`dotagents:ui-review`](../../skills/ui-review/SKILL.md): review UI changes in
  a browser, against a live preview. It needs a `dev` or `start` script in the
  repository and a browser tool in the session.
- [`dotagents:improve-codebase-architecture`](../../skills/improve-codebase-architecture/SKILL.md):
  find shallow modules, show the deepening candidates in an HTML report, then
  grill the one you pick.
- [`dotagents:comments`](../../skills/comments/SKILL.md): flag each comment
  in a diff that no exception protects, and delete the comments after you
  agree.

## Commit with dotagents:commit

Start [`dotagents:commit`](../../skills/commit/SKILL.md):

```text
/dotagents:commit
```

The agent splits the changes into small, logical commits, and shows each
group and its message before it commits. It uses the commit convention of
the repository, or Conventional Commits. It also checks each file for
secrets and local configuration.

## Open the pull request with dotagents:pr

Start [`dotagents:pr`](../../skills/pr/SKILL.md):

```text
/dotagents:pr
```

The agent fills the template of the repository, or uses the headings
`Summary`, `Changes`, `Verification`, and `Risk`. It shows the title and the
body, and opens the pull request only after you confirm. In GitHub mode, the
body ends with one `Closes #<n>` line for each ticket that the change
implements. The Development section of the issue then lists the pull request.
The agent does not link the spec issue, because the merge must not close it.

## Merge with dotagents:close-pr

Only you can start [`dotagents:close-pr`](../../skills/close-pr/SKILL.md):

```text
/dotagents:close-pr 57
```

Without a number, it takes the pull request of the current branch. Your
command is the approval for the merge. An open item is an unchecked box, such as
`- [ ]`, in the description of a pull request. The skill asks only when a pull
request that it examines has open items, when it cannot find a ticket or its
pull request, or when `Production` is `confirm`. It stops before it changes
anything when one of these holds:

- The base branch is in the `Never merge into` line of `close-process.md`.
- The pull request closed without a merge.
- A reviewer requested changes.
- The pull request has conflicts.
- The head branch has local work that the pull request lacks.
- The description has an open item. The skill lists the open items and asks you.
  To continue, check the boxes, or tell the skill to merge with them open. The
  skill never checks a box.

Then it marks a draft ready, waits for the checks, merges with the preferred method, and confirms
the `MERGED` state. It removes the branch and the worktree, and records the
ticket as `merged`. It also moves each `merged` ticket that reached production
to `done`, and closes the spec when all its tickets are `done`. A ticket of a
pull request with open items stays `merged` until you confirm those actions. On
a pull request that is already merged, open items do not stop the cleanup.

The skill never uses `--admin`, never forces a push, and never merges with a
failed check. A `close-pr` skill in the repository replaces the steps of the
merge and the cleanup. The safety stops stay.

Next: [Rules and principles](07-rules-and-principles.md).
