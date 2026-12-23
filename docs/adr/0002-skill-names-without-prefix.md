# Name skills and agents without a prefix

Source skills and agents have no `dot-` prefix, and source text cites them as `dotagents:<name>`. The plugin namespace already isolates the names in Claude Code. Copilot and repository installs have no namespace. For them, the CLI adds the `dot-` prefix to the directory, the `name` field, and each citation of an installed skill. A citation of a plugin-only skill or agent keeps its plugin name.

## Considered options

- Keep the `dot-` prefix in the source: rejected, because every name repeated the plugin namespace in Claude Code.
- Make an exception for names that clash with a built-in command, such as `code-review` and `debug`: rejected. In the plugin, `/dotagents:code-review` runs the dotagents skill. The Claude Code docs do not say what `/code-review` runs, so a live run must verify it.

## Consequences

- The CLI replaces only the names of the skills that it installs, so markers such as `<!-- dotagents:start -->` stay.
- The content lint fails on a `dotagents:<name>` citation that names no skill or agent.
- Renames get no aliases and no migration code, and they ship in a major version. A user edits the old names in their own files by hand.
