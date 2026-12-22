---
name: domain-modeling
description: Build and sharpen a project's domain model. Use when you discuss codebase terminology, or when you write or edit a glossary or an ADR.
---

# Domain modeling

Build the domain model while you design. Challenge terms, invent edge cases, and write the glossary and the decisions down when they become clear. Use this skill when you change the model. Any skill can read the glossary for vocabulary without it.

## 1. Load the configuration

Read `.dotagents/domain.md` in the current checkout. In a linked worktree, read it in the main checkout. The first line is `Domain docs: yes` or `Domain docs: no`.

- When the first line is `Domain docs: no`, stop and leave the glossary and the ADRs unchanged.
- When the file is missing or its first line is wrong, stop and offer `dotagents:setup`.
- Take the glossary path from the `Glossary:` line, and the ADR folder from the `ADRs:` line. The defaults are `GLOSSARY.md` and `docs/adr`.

Done when you know that the docs are on, and where they live.

## 2. Find the contexts

Most repositories have one context and one glossary at the root. When a `GLOSSARY-MAP.md` exists at the root, the repository has several contexts. The map lists where each glossary lives. Infer the context of the topic. When it is unclear, ask.

Create a file only when you have something to write.

In a repository with several contexts, store the ADRs of a context in a `docs/adr` folder beside its glossary. Store system-wide ADRs in the folder that `.dotagents/domain.md` names.

Done when you know which glossary the topic belongs to.

## 3. Work the model

Do each of these during the session.

- Challenge a term that conflicts with the glossary. Say so at once. Ask which meaning the user intends.
- Replace a vague or overloaded term with one precise term. Ask the user to confirm it.
- Test a relationship with a concrete scenario. Choose an edge case that forces a precise boundary.
- Check the code when the user states how something works. Report each contradiction. Ask which side is right.

Done when each term in the discussion is precise, or the user left it open.

## 4. Write the glossary

Update the glossary when a term is settled. Do not wait to batch terms. Read `references/glossary-format.md` for the format.

The glossary holds only terms. Put implementation details, specs, and notes elsewhere.

Done when the glossary has every settled term.

## 5. Offer an ADR

Offer an ADR for a decision that is costly to reverse, surprising without context, and chosen over real alternatives. Read `references/adr-format.md` for the test, the format, and what qualifies.

Done when each decision that meets the test has an ADR, or the user declined.
