# Make it yours

Change the workflow when it fails you. Put each lesson where the agent
cannot skip it: in the code, the types, the checks, or a skill.

## Stop a repeated mistake with dotagents:retro

When an agent makes the same mistake again, start
[`dotagents:retro`](../../skills/retro/SKILL.md) with the mistake:

```text
/dotagents:retro The agents add `as` casts to API responses again and again.
```

The agent names the class of mistake and shows the evidence. You choose what
to fix. The agent then picks the highest level that can
prevent it, in this order: architecture, a type, a lint rule, a test, then
docs. It makes the change and shows that the check catches the mistake.

## Run your checks when the agent stops

The `check` hook makes the agent fix type and lint errors before it stops.
To use the hook in a repository, do these steps:

1. Add a `check` script that runs the type checker and the linter, but not
   the tests. A `check` target in a `Makefile` also works. For example, in
   `package.json`:

    ```json
    {
      "scripts": {
        "check": "tsc --noEmit && eslint ."
      }
    }
    ```

1. In the repository, run `npx --yes @igorlau/dotagents check enable`.

The hook runs the script only after an agent or a subagent changed files. It
makes the agent continue one time at most, so it cannot loop. When the
script still fails after that, the hook shows you a warning. `dotagents scaffold`
writes an `AGENTS.md` that tells the agent about the script.

## Write your own skills

Put the skills for one repository in the repository, such as in
`.claude/skills/` or `.agents/skills/`. The conventions of the repository
come first in the always-on rules, so your skills and your `AGENTS.md`
change how the dotagents skills work there.

To write a skill or an `AGENTS.md`, start
[`dotagents:writing-for-agents`](../../skills/writing-for-agents/SKILL.md).
To add a skill to dotagents itself, see
[Add a skill](../../CONTRIBUTING.md#add-a-skill).

## Other skills

These skills stand outside the flow:

- [`dotagents:explain-with-diagrams`](../../skills/explain-with-diagrams/SKILL.md)
  draws a map or numbered steps of a repository, code, a refactor, or a spec
  as a tldraw file in `.dotagents/diagrams/`.
- [`dotagents:wizard`](../../skills/wizard/SKILL.md) generates a bash wizard
  that walks a person through steps that only that person can do.
- [`dotagents:handoff`](../../skills/handoff/SKILL.md) compacts a conversation
  into a document for another agent.

Back to the [guide index](README.md).
