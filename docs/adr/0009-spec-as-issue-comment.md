# A spec is a comment on an existing issue

In GitHub mode, `dotagents:spec` adds the spec as a comment on the issue of the effort, and never creates an issue. The tickets are sub-issues of that issue. The problem report, the spec, and the tickets then stay in one place.

## Considered options

- A new issue for each spec: rejected. It splits one effort across two issues, and the first issue stays open with no link to the work.
- The spec in the body of the existing issue: rejected. It replaces the text that the author wrote.
