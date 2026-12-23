---
name: spec
description: Write a spec from what the conversation decided, and publish it as an issue comment or a local file. Use after grilling, when the user asks for a spec, or before a change that spans several modules. A small change needs no spec.
argument-hint: "The issue number or URL (GitHub mode), and a title if the conversation has none"
---

# Spec

A spec records the problem, the solution, the user stories, and the decisions of one effort. It synthesizes what the conversation already decided. The `dotagents:grilling` skill interviews the user, and this skill only writes down the result.

**Agent call:** when an agent calls this skill, do not wait for the user in steps 3, 4, and 5. Mark each unsettled decision as an open question, and return the spec in the shape of step 4, with no publish.

## 1. Check that a spec is needed

A **small change** needs no spec and no tickets. A small change touches one module, has one reasonable design, and fits in one session. For a small change, tell the user and hand the work to `dotagents:implement`.

Done when the change is not small, or the user asks for a spec.

## 2. Load the configuration

Read `.dotagents/issue-tracker.md` in the current checkout. In a linked worktree, read it in the main checkout. The first line is `Mode: github` or `Mode: local`.

When the file is missing or its first line is wrong, stop and offer `dotagents:setup`. Take the mode from the file only.

Done when you know the mode.

## 3. Gather facts and decisions

Read the conversation for the decisions that the user made. Read the code, tests, and docs that the change touches. When `.dotagents/domain.md` says `Domain docs: yes`, use the words of its glossary, and respect the ADRs of the area.

If a decision that the spec needs is still open, list it and suggest `dotagents:grilling` before you go on. Facts are your job: look them up, and do not ask the user for them.

Choose the **seams**: the places where tests cover the feature, such as a command or a public function. Prefer an existing seam to a new one, and the highest seam that works. One seam is the ideal. Show the seams to the user, and wait for the user to confirm them.

Done when every decision has an answer, and the user confirmed the seams.

## 4. Write the spec

Use this shape:

```markdown
## Problem statement

<The problem, from the point of view of the user.>

## Solution

<The solution, from the point of view of the user.>

## User stories

1. As a <actor>, I want <feature>, so that <benefit>
2. ...

## Implementation decisions

- <Decision: a module, an interface, a rule, or a constraint.>

## Testing decisions

- <What makes a good test here, the modules to test, and prior art in the tests.>

## Out of scope

- <What the spec leaves out.>

## Further notes

<Anything else, or none.>
```

- Number the stories. Tickets and reviews cite the numbers, so keep the numbers of a published spec. Cover every actor and every path, such as errors and edge cases.
- Write the decisions as behavior and interfaces. Leave out file paths and code snippets, because they go stale. A prototype can add one snippet when prose cannot say the decision.
- List the removal steps first in the decisions: the dead code, the redundant checks, and the stubs that the change makes unnecessary. Put the riskiest unknown next.
- Let the stories and the decisions carry the requirements. Use no requirement IDs and no entity schemas.
- Test external behavior, not implementation details.

Show the spec to the user, and wait for the user to approve it. Change no file and publish nothing before that. Done when the user approves the spec.

## 5. Publish the spec

**GitHub mode**: add the spec as a comment on the existing issue of the effort. Never create an issue. Take the issue from the number or URL that the user gave. When there is none, ask the user for it.

Start the comment with the line `# Spec: <title>`. Post it with `gh issue comment <number> --body-file <file>`. A changed spec is a new comment. The spec comment rule in step 2 of `dotagents:tickets` says which comment counts. Apply the `ready-for-agent` label to the issue when the repository has it. Tell the user the comment URL.

**Local mode**: write the spec to `.dotagents/specs/<slug>/spec.md`, where `<slug>` is the title in lowercase words joined by hyphens. Create the folder when it does not exist. When the file exists, stop and ask the user whether to replace it. Tell the user the path.

Suggest that the user split the spec into tickets. Done when the user has the comment URL or the path.
