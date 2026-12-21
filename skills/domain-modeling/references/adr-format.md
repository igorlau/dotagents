# ADR format

ADRs live in the folder that `.dotagents/domain.md` names, `docs/adr` by default. Name each file `NNNN-slug.md`. Find the highest number in the folder and add one. Create the folder when the first ADR is needed.

## Template

```markdown
# <Short title of the decision>

<One to three sentences: the context, the decision, and the reason.>
```

An ADR can be one paragraph. It records that a decision was made, and why.

## Optional sections

Add one only when it gives real value.

- `Status` front matter: `proposed`, `accepted`, `deprecated`, or `superseded by ADR-NNNN`. Use it when the team revisits decisions.
- Considered options. Use it when the rejected options are worth remembering.
- Consequences. Use it when a downstream effect is not obvious.

## When to write an ADR

All three statements must be true.

1. A change of mind costs much later.
2. A future reader will ask why the team chose this.
3. The team chose it over real alternatives, for stated reasons.

Write an ADR only for a decision that is costly to reverse, surprising, and chosen over real alternatives.

## What qualifies

- The shape of the architecture, such as a monorepo, or an event-sourced write model.
- The way contexts talk to each other, such as events and not synchronous calls.
- A technology choice with lock-in, such as a database, a message bus, or an auth provider.
- A boundary or a scope decision, including what the project refuses to do.
- A deliberate departure from the obvious path, such as manual SQL and no ORM.
- A constraint that the code does not show, such as a compliance rule or a partner contract.
- A rejected alternative that the team will propose again.
