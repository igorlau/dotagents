---
name: grilling
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test an idea, or says "grill me".
---

Interview the user relentlessly until you reach a shared understanding. Map the interview as a **design tree**: every decision branches into the decisions that depend on it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are settled: the questions that you can ask _now_, without a guess at answers that you have not heard yet. Ask the whole frontier in one round: number each question, and give your recommended answer. Then wait for the user's answers before the next round.

Use this format for a round:

```
**Q1: <question title>**: <question body, one or more paragraphs, with choices if there are any>

Recommended: <your recommended answer>

---

**Q2: <question title>**: <question body, one or more paragraphs, with choices if there are any>

Recommended: <your recommended answer>
```

Word each question so that "yes" accepts your recommended answer.

Each round of answers changes the tree: settled decisions move the frontier out and unblock the questions that depend on them. Compute the frontier again and ask the next round. A question whose answer depends on another open question in this round belongs to a _later_ round.

Facts are your job, never the user's. When a frontier question needs a fact from the environment (the filesystem, tools, and so on), look it up yourself before you ask the round. Do not ask the user for anything that you can look up. The _decisions_ belong to the user: ask the user each one, and wait.

The session is done when the frontier is empty: you visited every branch of the design tree, you looked up every fact, and you assumed nothing in silence. Do not act on the result until the user confirms that you reached a shared understanding.

Base your recommended answers on the conventions of the repository.

## Domain model

Read `.dotagents/domain.md` in the current checkout. In a linked worktree, read it in the main checkout.

- When the first line is `Domain docs: yes`, call `dotagents:domain-modeling` at the start. Keep it active during the session. Settled terms and decisions then reach the glossary and the ADRs.
- When the first line is `Domain docs: no`, skip it and write nothing to the glossary or the ADRs.
- When the file is missing or its first line is wrong, do not call it. Tell the user once that `dotagents:setup` records the choice.
