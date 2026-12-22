---
name: wizard
description: Generate an interactive bash wizard that walks a human through steps only they can do. Use to provision infrastructure, set up credentials or CI secrets, walk an unfamiliar third-party dashboard, or run a one-off migration. Do not use it for steps that the agent can do itself.
argument-hint: "The procedure that the wizard walks through"
---

# Wizard

A wizard is a bash script that walks a human through a manual procedure. It opens each URL and says what to click and copy. It captures the values and writes them where they belong, such as `.env` or GitHub secrets. It asks for confirmation at each stage and shows how many stages remain. It can set up third-party services, run a one-off migration, or move the project from one state to another.

[`references/template.sh`](references/template.sh) already holds the user experience. It shows stage progress and asks for confirmation. It opens URLs on every platform, including WSL. It hides secret input, writes `.env` idempotently, and sets `gh secret` and `gh variable` values. It ends with a summary.

Your job is to scope the procedure and write its stages. Every wizard has the same library above the `STAGES` marker. Do not edit it.

A wizard is temporary by default. Save it to a scratch path or to `scripts/`, and delete it when the job ends. Commit it only when the user wants a repeatable setup path in the repository.

## 1. Scope the procedure

List every manual step that the human must take and every value that the steps capture. Read the repository before you ask the user:

- For a setup, read `.env`, `.env.example`, `README`, the `docker-compose*` files, the framework configuration, and `.github/workflows/*`. Each `secrets.*` and `vars.*` reference is a value that the wizard must produce.
- For a migration, read the current state, the target state, and the irreversible actions between them.

Show the user the ordered stages and the values that each stage produces. The user can add, drop, or reorder stages.

Done when every stage has a name and a place in the order. For each value, you know where the human gets it, where it is written (`.env`, a GitHub secret, both, or nowhere), and whether it is secret.

## 2. Map each stage

Write the exact path that a human follows in each stage. Give the URL to open and the action to take. Say where a value appears and which variable it fills. Example: "Dashboard, Developers, API keys, Reveal test key, copy".

When you do not know the current screen or the exact command, say so. Ask the user or read the docs. Do not invent a step.

Done when a stranger can follow every stage.

## 3. Write the wizard

Copy `references/template.sh` to the target path. Replace the example stage with one `stage` for each step, in dependency order. Use the helpers: `stage`, `say`, `step`, `open_url`, `ask`, `ask_secret`, `write_env`, `set_secret`, `set_var`, `pause`, and `confirm`. Set `TOTAL_STAGES` to the number of stages.

Follow these rules:

- Open the URL before you ask for its value.
- Use `ask_secret` for every secret.
- Call `write_env` for every value that must persist.
- Call `set_secret` only for the values that CI needs.
- Call `confirm` before every irreversible action.
- Keep each stage to one task, because each `stage` clears the screen.

Done when the script has one stage for each step of step 1.

## 4. Verify and hand off

1. Run `bash -n <script>`. Run `shellcheck` when it is installed.
2. Run `chmod +x <script>`.
3. Do not run the wizard to the end, because it opens browsers and waits for input. Trace it by reading. Check that every value from step 1 lands where step 1 says. Check that every `set_secret` name matches a `secrets.*` reference in CI.
4. Tell the user how to run it. When it is a repeatable setup path, commit it and link it from the README.

Done when the checks pass and the user knows the command.
