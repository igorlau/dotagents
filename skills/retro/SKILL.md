---
name: retro
description: Find what slowed or misled the agents in a session or in the history, then change the repository so the mistake cannot repeat. Use when the user asks for a retrospective, or names a mistake that agents repeat.
disable-model-invocation: true
argument-hint: "A session, a range of history, or a mistake that agents repeat"
---

# Retro

Improve the environment of the agents, not the code of one task. Assume every contributor is an agent. It sees only the files it opened and copies the nearest example. It takes the shortest path that compiles. A change that looks right from one file must be right for the whole repository.

Use the type checker, linter, and test framework that the repository already has.

## 1. Pick the source

Use what the user names: a session, a range of history, or one mistake. Otherwise, use the current session.

- Session: read the primary sources, such as the logs of the session on this machine.
- History: read the recent commits, reverts, review comments, agent instruction files, and comments that explain workarounds.
- Mistake: use the named class as the only candidate, and skip step 2.

Done when you can name the source and have read it.

## 2. Find candidates

Read [`references/candidates.md`](references/candidates.md). Look for a candidate in each category, and skip a category that has none.

A mistake class counts when it occurred two times. Keep two examples for each candidate as evidence: commits, lines, or corrections from the user.

Done when each candidate has a category, two examples, and a severity.

## 3. Choose

Present the candidates in order of severity. For each one, give the category, the evidence, and the level that you would fix it at. Ask the user which candidates to fix.

Stop when the user chooses none. Do not fix a candidate that the user did not choose.

Done when the user has chosen the candidates.

## 4. Fix and prove

Read [`references/levels.md`](references/levels.md). Fix one class at a time, in the repository where the mistake occurred.

Take the highest level that prevents the class. When a structural fix works, use only the structural fix. Ask the user before you add a dependency or change the lint configuration.

Prove that each new check fails on a real past mistake. Apply the mistake and run the check. Show the error, then remove the mistake. Run the same command that CI runs. When you edit a skill or an agent instruction file, call `dotagents:writing-for-agents` first.

Run the type checker, the linter, and the tests. Done when each new check has failed on a past mistake and all checks pass.

## 5. Report

For each class, report the evidence, the level that you picked, why a higher level did not work, and the output that proves the check. Suggest the `dotagents:commit` skill, with one commit for each class.
