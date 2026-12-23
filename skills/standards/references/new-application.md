# A new application

The steps of [`dotagents:standards`](../SKILL.md) for a repository with no application code. They create a skeleton, an application that runs with only the starting code of its generators, and then apply the standards to it. The skeleton has no features, cloud resources, or deploy.

## 1. Read the mode

An empty repository often has no configuration. When `.dotagents/issue-tracker.md` is missing, run `git init` if the folder is not a repository, offer the `dotagents:setup` skill, and continue after it writes the files.

A new application needs `github` mode, also before the repository has a remote, because `local` mode writes no file. Say this before the user chooses the mode. In `local` mode, stop.

## 2. Ask for the stack

The catalog is for TypeScript web applications. Ask the user for each of these choices, with a recommendation:

- each application, such as an API or a web application, and its framework
- the architecture of each one: DDD or not for an API, feature folders or not for a web application
- the package manager
- the linter and the test runner

Then show the generator commands, and wait for the user to confirm.

Done when the user has confirmed each choice.

## 3. Create the skeleton

Create each application with the official generator of its framework at its latest version, such as `npx @nestjs/cli@latest new` or `npm create vite@latest`.

- Read the `--help` of the generator first, and answer each prompt with a flag, because your shell cannot answer a prompt.
- Decline each offer to link an outside service, such as a deploy platform, a hosted database, or telemetry. Remove what the generator added for one or for a deploy, such as a script, a dependency, or a part of a document.
- Run the generator in a new temporary folder, because a generator can refuse a folder with files. Then copy its files, without `.git`, into the repository. Merge `.gitignore`, and keep the other files of the repository.
- With more than one application, use workspaces of the package manager, with each application in `apps/NAME`.

The choice of the user wins over the default of a generator. When the generator ships another linter or test runner, remove it with its configuration and dependencies. Then set up the chosen one with its recommended rules.

Then add what the generator left out:

- **Ignored files**: `.gitignore` names the dependencies, the build output, and the `.env` files. A generator that skips Git can write none.
- **Strict TypeScript**: each `tsconfig.json` has `strict`, and no option turns a part of it off.
- **Scripts**: `build`, `check`, `start`, and `test`. `check` runs the type checker and the linter, and the linter fixes nothing there.
- **Test**: one example test of the starting code. `test` runs each test of the skeleton.
- **CI**: `.github/workflows/ci.yml` runs on each pull request and on each push to the default branch. It installs from the lockfile, then runs `check`, `test`, and `build`, with read permission only. Look up the latest major version of each action.
- **Agent instructions**: `AGENTS.md` is an index of the stack, the architecture, the commands, and the rule files. Each rule file holds one topic, in `.agents/rules/`, such as `testing.md`. `.claude/rules` is a symbolic link to `../.agents/rules`, and `CLAUDE.md` has the line `@AGENTS.md`. Move the project facts that a generator wrote there to a rule file.

Done when the application starts and answers, `check`, `test`, and `build` pass, and `git status` shows no build output or cache.

## 4. Apply the standards

Do the steps of the skill from step 1, with these changes:

- A default of a generator is not a convention of the repository, so it makes no divergence. An accepted standard changes it.
- The starting code has no old violations to keep. Fix each one, and ask no question about them.
- Write each instruction to the rule file of its catalog topic, and link the file from `AGENTS.md`.
- In step 6, also start the application again and run `build`, because the fixes change the code.
