---
name: wayfinder
description: Chart a map of decisions for an idea that is too big for one session, then resolve its decision tickets one at a time. Use when the user brings a loose idea with unclear steps, or names a map to work through.
disable-model-invocation: true
argument-hint: "A loose idea to chart, or the map to work through"
---

# Wayfinder

A loose idea is too big for one session. The way to the destination is not visible yet. Chart a map of decisions, then resolve its decision tickets one at a time until the way is clear.

The default is planning. Each ticket resolves a decision. The map is done when nothing is left to decide. Build the destination only when the notes of the map say so.

## 1. Load the configuration

Read `.dotagents/issue-tracker.md` in the current checkout. In a linked worktree, read it in the main checkout. The first line is `Mode: github` or `Mode: local`. When the file is missing, stop and offer `dotagents:setup`.

GitHub mode. The map is an issue with the label `wayfinder:map`. A ticket is a sub-issue of the map with one label `wayfinder:<type>`. Create a missing label with `gh label create`. Use the `sub_issues` and `dependencies/blocked_by` endpoints of `gh api`, as `dotagents:tickets` does. Native blocking shows the frontier in the interface of the tracker. A claim is an assignee.

Local mode. The map is `.dotagents/maps/<slug>/map.md`. A ticket is `.dotagents/maps/<slug>/NN-<ticket-slug>.md`. It starts with the title and these lines, then the question:

- `Type:` the ticket type.
- `Status:` `open` or `closed`.
- `Claimed:` `yes` or `no`. A claim is `Claimed: yes`.
- `Blocked by:` file names, or none.

Call a map or ticket by its title, and keep its link inside the title. A bare number does not help the reader. A decision ticket uses `open` and `closed`, not the `merged` and `done` of build tickets. Link assets, and do not paste them.

## 2. The map

The map is an index. It lists the decisions and points to the tickets that hold the detail. A decision lives in its ticket only. Open tickets are not in the body: find them by query or by `Status: open`.

```markdown
## Destination

<What the end of the map looks like. One or two lines.>

## Notes

<The domain, the skills that every session must use, and standing preferences.>

## Decisions so far

- [<closed ticket title>](<link>): <one-line gist of the answer>

## Not yet specified

<In-scope fog that you cannot ticket yet.>

## Out of scope

<Work that is beyond the destination, with the reason.>
```

## 3. Ticket types

A ticket is HITL (a human takes part) or AFK (the agent works alone). In a HITL ticket the agent never answers for the human.

- `research` (AFK). A fact that a decision waits on. Resolve it with a subagent that follows `dotagents:research`.
- `prototype` (HITL). A rough artifact to react to, when the question is how it looks or behaves. Follow `dotagents:prototype`. Link the artifact.
- `grilling` (HITL). Conversation, the default. Follow `dotagents:grilling`.
- `task` (HITL or AFK). manual work that a decision waits on, such as a signup or moving data. Resolve it when the work is done, and record what you did and the facts that later tickets need.

A ticket body is the question, sized for one session:

```markdown
## Question

<The decision or investigation that this ticket resolves.>
```

A ticket is unblocked when all its blockers are closed. The frontier is the open, unblocked, unclaimed tickets. A map ticket carries no triage label such as `ready-for-agent`.

## 4. Fog of war

Chart only what you can see. Write the decisions that you can tell are coming, but cannot phrase yet, in Not yet specified. Resolving a ticket clears the fog ahead of it.

- Make a ticket when you can state the question precisely, even if you cannot answer it yet.
- Write fog when you cannot state the question precisely. Keep the fog coarse.

Work beyond the destination is out of scope. Close such a ticket, and add one line to Out of scope with the reason. Do not put it in Decisions so far.

## 5. Chart a map

Use this mode when the user brings a loose idea.

1. Name the destination. Follow `dotagents:grilling` until you know the spec, decision, or change that the map finds.
2. Grill again, breadth first. Find the open decisions and the steps that can start now. When no fog appears, stop. Tell the user that the map is not needed, and ask how to go on.
3. Create the map with the destination and notes, empty decisions, and the fog.
4. Create the tickets that you can specify now. Wire the blockers in a second pass, after every ticket has a number. Use real numbers in cross-references.
5. For each `research` ticket, start a subagent that follows `dotagents:research`. Save its findings on a throwaway branch `research/<name>` with a pointer from the ticket. In GitHub mode, push the branch and open no pull request.
6. Stop. Charting is one session, and it resolves no ticket.

Done when the map and its tickets exist and the user has the frontier.

## 6. Work through a map

Use this mode when the user names a map.

1. Load the map, and fetch tickets only when needed.
2. Choose the ticket. Use the one the user names, or else the first frontier ticket. Claim it before any work.
3. Resolve it as the type of its label. Read the label, because the body does not state the type. Fetch any related ticket when you need it. Use the skills that the notes name.
4. Record the answer as a resolution comment, close the ticket, and add one line to Decisions so far. In local mode, append the answer to the ticket file and set `Status: closed`.
5. Add the tickets that the answer reveals, and graduate the fog that is now specific. Remove a graduated fog from Not yet specified. Rule out of scope any ticket that is beyond the destination. Update or delete the tickets that the decision makes wrong.

Resolve one ticket in a session. Research tickets are the exception. Other sessions can edit the tracker at the same time.

Done when the answer is recorded and the map shows the new frontier.
