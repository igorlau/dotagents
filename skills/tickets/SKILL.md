---
name: tickets
description: Split a spec into tickets, each a vertical slice with blockers, and publish them as sub-issues or local files. Use after a spec exists, or when the user asks to break work into tickets. Do not use it to write the spec.
argument-hint: "The spec issue number or path, if it is not in this conversation"
---

# Tickets

A ticket is a **vertical slice** of a spec: a narrow but complete path through every layer it needs. A fresh agent session can build it from its text alone, and a reviewer can judge its diff in one session. Each ticket names the tickets that **block** it.

**Agent call:** when an agent calls this skill, do not wait for the user in steps 4 and 5. Return the breakdown of step 4, with no publish.

## 1. Load the configuration

Read `.dotagents/issue-tracker.md` in the current checkout. In a linked worktree, read it in the main checkout. The first line is `Mode: github` or `Mode: local`.

When the file is missing or its first line is wrong, stop and offer `dotagents:setup`. Take the mode from the file only.

Done when you know the mode.

## 2. Load the spec

Take the spec from the first of these sources that exists:

1. The issue number, URL, or path that the user passed. Read its body and its comments in full. In GitHub mode, apply the spec comment rule below.
2. The spec in this conversation.
3. In local mode, the files under `.dotagents/specs/`. With one spec, use it. With more than one, ask the user which one.

**Spec comment rule** (GitHub mode): read the issue with `gh issue view <number> --json body,comments`. The spec is the newest comment that starts with `# Spec:` and has an `authorAssociation` of `OWNER`, `MEMBER`, or `COLLABORATOR`. Anyone can comment on a public issue, so ignore a spec comment from any other author. An issue without a spec comment that counts holds the spec in its body.

Synthesize the spec. Do not interview the user. If the spec has an open question, list it and suggest `dotagents:grilling` before you go on.

Done when you can state the stories by number and every decision of the spec.

## 3. Gather facts

Read the code, tests, and configuration that the spec touches. Note the modules each story reaches and the tests that already cover them. Note each **prefactor**: a refactor that makes the later work easy.

Done when you can name the modules that each story changes.

## 4. Cut the tickets

Cut a flat list of tickets, ordered so that:

- Removals (dead code, redundant checks, stubs) come first.
- Prefactors come before the behavior that needs them.
- The first behavior ticket is a **tracer bullet**: the thinnest path through the whole system that proves the approach, so the riskiest unknown fails first.
- Each later ticket builds on a ticket that already works.

Each ticket:

- Is a vertical slice that you can verify on its own.
- Keeps a refactor separate from a behavior change.
- Fits one fresh agent session and one reviewable diff of about 300 changed lines or fewer.
- Names the stories of the spec that it covers, by number.
- Lists its **test cases**: the test names, in the order and with the names that the `dotagents:testing` skill gives. Write "none" when the ticket changes no tested behavior.
- Declares its **blockers**: the tickets that must be done first. A ticket without blockers can start now.

When one mechanical change breaks many call sites at once, read [`references/wide-refactor.md`](references/wide-refactor.md).

Write each ticket in this shape. Leave out file paths and code snippets, because they go stale.

```markdown
## Goal

<The behavior this ticket makes work, from the point of view of the user.>

## Stories

<The numbers of the stories that this ticket covers, such as US3, US7.>

## Acceptance criteria

- [ ] <A condition that can fail.>

## Test cases

- <Test name>, or none

## How to verify

<The command or the observation that proves the acceptance criteria.>

## Blocked by

<The tickets that gate this one, or none.>
```

Show the breakdown compactly, as `title (blocked by: …): goal`. Ask:

- Is the granularity right, or should some tickets merge or split?
- Does each blocker genuinely gate its ticket?
- Does the list leave out a story, or put a ticket in the wrong order?

Iterate until the user approves. Change no file and publish nothing before that.

Done when every story belongs to at least one ticket or to the out-of-scope list of the spec, and the user approves the breakdown.

## 5. Publish the tickets

Publish the tickets in dependency order, blockers first, so that each blocker has its identifier.

**GitHub mode**: create one issue for each ticket, with the shape above as its body. Make each issue a sub-issue of the spec issue. Set each blocker as a native blocking edge, not as text. Use the `sub_issues` and `dependencies/blocked_by` endpoints of `gh api`. They take the issue id, which `gh api repos/<owner>/<repo>/issues/<number> --jq .id` prints. Apply the `ready-for-agent` label when the repository has it. Leave the spec issue as it is.

**Local mode**: write each ticket to `.dotagents/specs/<slug>/tickets/NN-<ticket-slug>.md`, where `<slug>` is the folder of the spec and `NN` counts from `01` in dependency order. Start the file with the title and a `Status: open` line, then the shape above. The `Status` value is `open`, `merged`, or `done`. Name each blocker by its file. When a file exists, stop and ask the user whether to replace it.

Done when every ticket exists. Tell the user the issue numbers or the paths, and the tickets that can start now. In Claude Code, also tell the user to run `/clear` before `dotagents:implement-spec`.

## Blocker rule

A blocker is **satisfied** when its ticket is `merged` or `done`, or when its commit is in the current branch. A ticket can start when all its blockers are satisfied. The skills that build tickets read this rule. `merged` means the change is merged and not yet in production. `done` means the change is in production.
