---
name: research
description: Investigate a question against primary sources and save the findings as a Markdown file. Use when the user wants a topic researched, facts of documentation or an API gathered, or reading delegated to a background agent.
argument-hint: "The question to research"
---

# Research

Start a background subagent to do the research, so that you keep working while it reads. Give it the question and the rules below, because it has no other context.

## 1. Find where to save

Read `.dotagents/issue-tracker.md` in the current checkout. In a linked worktree, read it in the main checkout. The first line is `Mode: github` or `Mode: local`.

When the caller names a path or a branch, use it. Otherwise save the findings where the repository already keeps notes of this kind. Match that convention. With no convention, use `.dotagents/research/<name>.md` in local mode and `docs/research/<name>.md` in GitHub mode. Tell the user the path.

When the file is missing or its first line is wrong, stop and offer `dotagents:setup`.

## 2. Brief the subagent

The subagent must:

1. Investigate the question against primary sources: official documentation, source code, specifications, and first-party APIs. Do not use a secondary write-up of them.
2. Follow each claim back to the source that owns it.
3. Write the findings to one Markdown file, and cite the source of each claim.
4. Mark each claim that it could not trace to a primary source as "Unverified".

Done when the file exists at the path and each claim has a source.
