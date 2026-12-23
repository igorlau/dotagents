# The flow

The flow takes an idea to a merged change in small steps, and stops for you
where a decision is yours. Each step is one skill, so you can run the steps
yourself, or run one step alone. In Claude Code, `dotagents:implement-spec`
builds all the tickets of a spec in one run.

Run [`dotagents:setup`](../../skills/setup/SKILL.md) once in each repository
first. See [Set up a repository](02-set-up-a-repository.md).

## The steps

```mermaid
flowchart TD
    Idea[Idea] --> Grilling["dotagents:grilling"]
    Grilling --> Spec["dotagents:spec"]
    Spec --> Tickets["dotagents:tickets"]
    Tickets --> Implement["dotagents:implement, once for each ticket"]
    Tickets --> ImplementSpec["dotagents:implement-spec, for all tickets"]
    Implement --> Commit["dotagents:commit"]
    Commit --> PR["dotagents:pr"]
    ImplementSpec --> PR
    PR --> Close["dotagents:close-pr"]
    Close --> Merged[Ticket is merged, then done]
```

1. [`dotagents:grilling`](../../skills/grilling/SKILL.md) asks questions in
   rounds until the plan is clear. For an idea that is too big for one
   session, [`dotagents:wayfinder`](../../skills/wayfinder/SKILL.md) charts a
   map of decisions first.
1. [`dotagents:spec`](../../skills/spec/SKILL.md) writes the problem, the
   solution, the user stories, and the decisions.
1. [`dotagents:tickets`](../../skills/tickets/SKILL.md) splits the spec into
   tickets, each with its blockers.
1. For each ticket, [`dotagents:implement`](../../skills/implement/SKILL.md)
   writes the code and the tests, runs one review, and fixes the findings. In
   Claude Code, `dotagents:implement-spec` runs this step for every ticket.
1. [`dotagents:commit`](../../skills/commit/SKILL.md) commits the change in
   small commits.
1. [`dotagents:pr`](../../skills/pr/SKILL.md) opens a pull request that
   links its tickets.
1. [`dotagents:close-pr`](../../skills/close-pr/SKILL.md) merges the pull
   request and records the ticket.

A small change needs no spec and no tickets. Start `dotagents:implement` with
the request.

## Where the flow stops

The skills stop and wait for you at these points:

| After | You approve |
| ----- | ----------- |
| The seams of `dotagents:spec` | The places where tests cover the change |
| The spec | The stories and the decisions |
| The breakdown of `dotagents:tickets` | The tickets and their blockers |
| The review of `dotagents:implement` | Nothing. The skill fixes the findings and leaves the commit to you. |
| Each commit group of `dotagents:commit` | The files and the message |
| The text of `dotagents:pr` | The title and the body, before the pull request opens |
| `dotagents:close-pr` | Your command is the approval. Only you can start it. It asks about open checkboxes in the description. |

`dotagents:implement-spec` never merges its pull request. It opens a draft
pull request, and marks it ready only when every ticket is `merged` and the
review passed the Gate.

## Merged and done

`dotagents:close-pr` records a ticket as `merged` when its change is merged and
not yet in production. It records the ticket as `done` when the change is in
production. A ticket whose pull request has open checkboxes stays `merged` until
you confirm those actions. The `Production` line of
`.dotagents/close-process.md` says what production means for the repository.

## Pick how to build

| You want | Use |
| -------- | --- |
| One ticket, or a small change, in any coding agent | `dotagents:implement` |
| All the tickets of a spec in one run, in Claude Code | `dotagents:implement-spec` |

Next: [Plan](04-plan.md).
