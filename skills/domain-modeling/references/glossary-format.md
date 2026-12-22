# Glossary format

## Structure

```markdown
# <Context name>

<One or two sentences: what this context is and why it exists.>

## Language

**Order**:
<One or two sentences that define the term.>
_Avoid_: Purchase, transaction

**Customer**:
A person or organization that places orders.
_Avoid_: Client, buyer, account
```

## Rules

- Pick one word for each concept. List the other words under `_Avoid_`.
- Write one or two sentences for each term. Define what the term is, not what it does.
- Include only terms that belong to this context. A general programming concept, such as a timeout or an error type, does not belong.
- Group terms under subheadings when clusters appear. A flat list is fine for one cohesive area.

## Several contexts

A `GLOSSARY-MAP.md` at the root lists the contexts, where they live, and how they relate.

```markdown
# Glossary map

## Contexts

- [Ordering](./src/ordering/GLOSSARY.md): receives and tracks customer orders
- [Billing](./src/billing/GLOSSARY.md): creates invoices and processes payments

## Relationships

- Ordering to Billing: Ordering emits `OrderPlaced`, and Billing consumes it to create an invoice.
- Ordering and Billing share the types `CustomerId` and `Money`.
```

Without a map, a root glossary means one context. With neither, create a root glossary when the first term is settled.
