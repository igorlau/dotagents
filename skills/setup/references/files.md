# The files of `.dotagents/`

Each file starts with its fixed line, alone on a line. Write the rest as short prose or lists that the other skills read.

## `issue-tracker.md`

```markdown
Mode: github

Remote: <owner>/<repo>
Default branch: <branch>
Board: <name or none>
```

The first line is `Mode: github` or `Mode: local`. In local mode, specs and tickets are files in `.dotagents/specs/<slug>/`. In GitHub mode, a spec is a comment on an issue, and a ticket is a sub-issue of that issue.

## `close-process.md`

```markdown
Production: merge

Merge methods: <allowed methods, and the preferred one>
Never merge into: <branch list>
Board step: <what to do on the board, or none>
Production signal: <workflow or tag that shows a change is in production, or none>
Auto-close of issues: <off, or on with close-pr reopening the issue>
Cleanup: <delete the branch, remove the worktree, or none>
```

The first line is `Production: merge`, `Production: release`, `Production: deploy`, or `Production: confirm`.

## `domain.md`

```markdown
Domain docs: yes

Glossary: <path, default GLOSSARY.md>
ADRs: <folder, default docs/adr>
```

The first line is `Domain docs: yes` or `Domain docs: no`. With `no`, the other skills skip the glossary and the ADR steps.
