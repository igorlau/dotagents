---
name: prototype
description: Build a throwaway prototype to answer a design question. Use when the user wants to check that a state model or logic is right, or to explore what a UI should look like.
argument-hint: "The question that the prototype answers"
---

# Prototype

A prototype is throwaway code that answers a question. The question decides the shape.

## 1. Pick a branch

Find the question from the words of the user, from the code around it, or by asking when the user is present.

- Does this logic or state model work? Read [`references/logic.md`](references/logic.md). You build one shareable HTML file that pushes the state model through hard cases.
- What should this look like? Read [`references/ui.md`](references/ui.md). You build several different UI variants on one route.

The two branches make different artifacts. When the question is ambiguous and the user is away, choose by the code around it. A backend module means logic. A page or a component means UI. State the assumption at the top of the prototype.

Done when you know the branch and can state the question in one sentence.

## 2. Follow the rules for both branches

1. Mark the prototype as throwaway. Put it next to the module or page that it tests, and name it so that a reader sees it is a prototype. For a UI route, follow the routing convention of the project.
2. Make it trivial to run. A UI prototype starts with one command of the task runner of the project. A logic demo is one HTML file that opens with a double click.
3. Keep state in memory. Persistence is something the prototype can check, not something it can use. When the question is about a database, use a scratch database or file with the name "PROTOTYPE, wipe me".
4. Skip the polish. Write no tests, no error handling beyond what makes it run, and no abstractions.
5. Show the state. After each action or variant switch, show the full state that matters.

## 3. Capture the answer and the prototype

Read `.dotagents/issue-tracker.md` in the current checkout. In a linked worktree, read it in the main checkout. The first line is `Mode: github` or `Mode: local`. When the file is missing or its first line is wrong, stop and offer `dotagents:setup`.

1. Fold the validated decision into the real code, or into the ticket that asked for it.
2. Commit the prototype to a throwaway branch named `prototype/<name>`, and keep it out of the main branch. Push that branch in GitHub mode, and open no pull request.
3. Record the verdict and the question that it settled. In GitHub mode, write it as a comment on the ticket issue. In local mode, append it to the ticket file. Add a pointer to the throwaway branch.

The main branch keeps only the validated decision.

Done when the verdict is recorded and the main branch has no prototype code.
