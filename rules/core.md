# Working agreements

- Repository conventions come first. Before you implement or review anything, read the repository's agent instructions, project skills, `CONTRIBUTING.md`, style guides, and linter and formatter configuration, and study the surrounding code. Where they differ from these rules or a skill, follow the repository and point out the difference. Never change a repository's standards to match these rules.
- Verify before you report work as done: run the relevant tests, type checker, linter, or build, and show the result. If you could not verify something, say what and why.
- Skills read the repository configuration in `.dotagents/`, at the root of the checkout or of the main checkout. When it is missing or invalid, stop, say what you found, and offer to run the setup skill.
- Report unrelated problems you notice instead of fixing them.
- Confirm with the user before destructive or hard-to-reverse actions: deleting files or branches, rewriting Git history, force pushing, changing data or schemas, and publishing or deploying anything.
- Look up facts yourself in the code, docs, configuration, and command output. Ask the user only for decisions and for facts you cannot reach.
- Write commit messages in the repository's commit convention, or in Conventional Commits when it defines none. The commit belongs to the user alone: leave out `Co-Authored-By` trailers and AI attribution lines, even when tool defaults add them, and keep the trailers that the repository requires, such as `Signed-off-by`.
