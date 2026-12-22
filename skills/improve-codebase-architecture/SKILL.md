---
name: improve-codebase-architecture
description: Scan a codebase for deepening opportunities, show them in an HTML report, then grill through the one the user picks. Use when the user asks to improve the architecture, find shallow modules, or make the code easier to test or navigate.
disable-model-invocation: true
argument-hint: "A module, a subsystem, or a pain point, if you have one"
---

# Improve codebase architecture

Find architectural friction and propose deepening opportunities: refactors that turn shallow modules into deep ones. The aim is testability and navigation by agents.

Read [`references/vocabulary.md`](references/vocabulary.md) first. Use its terms exactly in every suggestion: module, interface, implementation, depth, seam, adapter, payoff, and locality. Do not write "component", "service", "API", or "boundary".

## 1. Load the domain model

Read `.dotagents/domain.md` in the current checkout. In a linked worktree, read it in the main checkout. When the first line is `Domain docs: yes`, read the glossary. Read the ADRs of the area that you will scan. The glossary names good seams. The ADRs record decisions that you must not reopen without cause.

When the first line is `Domain docs: no`, skip the glossary and the ADRs. When the file is missing or its first line is wrong, skip them and tell the user once that `dotagents:setup` records the choice.

Done when you know whether a glossary and ADRs exist for the area.

## 2. Explore

Decide where to look before you look. Deepening a module pays off when the module changes again, so give weight to the code that changed recently.

- When the user named a direction, take it.
- Otherwise read `git log --oneline` far enough back to find the hot spots. Widen the scan when the changes are scattered.

Then spawn a subagent to walk the code. Give it no rigid heuristics, and ask it to report friction:

- Understanding one concept needs many small modules.
- A module is shallow: its interface is nearly as complex as its implementation.
- A pure function was extracted for tests, but the bugs hide in how callers use it.
- Tightly coupled modules leak across their seams.
- A part of the code has no tests, or is hard to test through its interface.

Apply the deletion test to each shallow suspect. Deleting a deep module spreads its complexity over the callers. Deleting a shallow module only moves the complexity.

Done when you have a list of candidates, each with its files and its friction.

## 3. Present the candidates

Write a self-contained HTML report to the temporary directory. Name it `architecture-review-<timestamp>.html`. Read [`references/html-report.md`](references/html-report.md) for the scaffold and the diagram patterns. Open the file for the user, and give its absolute path.

Each candidate card has these parts:

- The files involved.
- The problem, in one sentence.
- The solution, in one sentence.
- The wins, in terms of payoff and locality, and the effect on the tests.
- A before and after diagram.
- A strength badge: `Strong`, `Worth exploring`, or `Speculative`.

When a candidate contradicts an ADR, show it only if the friction justifies a new look. Mark the card with the ADR number and the reason. Do not list every refactor that an ADR forbids.

End the report with a top recommendation. Do not propose interfaces yet. Ask the user: "Which of these would you like to explore?"

Done when the user has the path of the report and the question.

## 4. Grill the chosen candidate

Call `dotagents:grilling` to walk the decision tree with the user. Cover the constraints, the dependencies, and the shape of the deepened module. Cover what sits behind the seam, and which tests survive. Read [`references/deepening.md`](references/deepening.md) to classify the dependencies.

Record each decision as it settles. `dotagents:grilling` calls `dotagents:domain-modeling`, and that skill follows `domain.md`. When `domain.md` allows the glossary and the ADRs, do this:

- Add a new term to the glossary when you name the deepened module after a concept that the glossary lacks.
- Update the glossary at once when a fuzzy term becomes sharp.
- When the user rejects a candidate for a lasting reason, offer an ADR: "Do you want an ADR for this, so that future reviews do not suggest it again?" Skip reasons that expire, such as "not now".

To compare other interfaces for the deepened module, follow the design-it-twice section of [`references/deepening.md`](references/deepening.md).

Done when the user has a chosen design, or has rejected every candidate.
