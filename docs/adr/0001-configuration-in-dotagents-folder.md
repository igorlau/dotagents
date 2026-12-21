# Keep the configuration of a repository in .dotagents

Each repository records how it works in a `.dotagents/` folder, in both modes. GitHub mode commits it, so every collaborator follows the same standard. Local mode excludes it with `.git/info/exclude`, so a team sees no file of the user in Git.

Local mode runs `git init` inside the folder. `git clean -xdf` then skips the folder as a nested repository, and local specs get a history. The folder holds only configuration, specs, tickets, and diagrams, never copies of skills or rules.

## Considered options

- A pointer file in the repository: rejected, because it leaves a file in Git that the team did not ask for. One conditional line in the always-on rules replaces it.
- Git-excluded copies of skills: rejected in v0.1, because they duplicated the global install and made Copilot list each skill twice.

## Consequences

- A skill that needs a missing or invalid configuration stops and offers `dotagents:setup`. It never assumes a default.
- A linked worktree reads the configuration of the main checkout.
- `dotagents doctor` reports an invalid configuration, local mode with files that Git can see, and GitHub mode with the configuration outside Git.
- A change of mode does not migrate specs or tickets. `dotagents:setup` lists what stays open.
