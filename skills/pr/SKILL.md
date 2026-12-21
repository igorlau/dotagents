---
name: pr
description: Write a pull request from the template of the repository, link the ticket issues, and open it after the user confirms. Use when the user asks to open, create, or write a pull request.
argument-hint: "The base branch, or nothing for the default branch"
---

# Pull request

Write the title and the body of a pull request. Show them to the user. Open the pull request only after the user confirms. Run `dotagents:commit` first when changes are not committed. Run `dotagents:close-pr` to merge it.

## 1. Inspect the branch

Read `Default branch` and the mode in `.dotagents/issue-tracker.md`. In a linked worktree, read it in the main checkout, the first entry of `git worktree list`. When the file is missing, treat the mode as GitHub. Take the default branch from `gh repo view --json defaultBranchRef`.

The base is the branch that the user passed, or else the default branch. Run these commands:

- `git status --porcelain`
- `git log <base>..HEAD --format='%h %s%n%b'`
- `git diff <base>...HEAD --stat`
- `gh pr list --head <branch> --state open --json number,url`

Stop in these cases:

- The current branch is the base. Ask the user for the branch.
- The branch has no commit ahead of the base.
- An open pull request exists for the branch. Show its URL.
- Uncommitted changes exist. Tell the user, and offer `dotagents:commit`.

Done when you know the head branch, the base branch, the commits, and the changed files.

## 2. Find the template

Take the first file that exists:

1. `.github/pull_request_template.md`, in any letter case.
2. `pull_request_template.md` in the root or in `docs/`.
3. A file in a `.github/PULL_REQUEST_TEMPLATE/` directory. When there are several, ask the user which one fits.

When no file exists, use these headings: `Summary`, `Changes`, `Verification`, and `Risk`.

## 3. Find the tickets

- **GitHub mode:** collect the issue numbers from the commit messages, the branch name, and the user's words. Keep an issue only when it is a ticket that the change implements. Do not link the spec issue, because the merge must not close it.
- **Local mode:** read the `Branch:` line of the ticket, and name the ticket file in the body. Do not write an issue link.

When no source names a ticket, ask the user once. Open the pull request with no ticket when the user names none.

## 4. Write the title and the body

The title follows the commit convention of the repository, from `CONTRIBUTING.md` or the log. With one commit, take its subject.

Fill every section of the template. Keep these rules:

- Describe the change itself. Name the content, not a local roadmap, a phase, a task number, or a pull request that this one replaces.
- State only what you checked. Name the command and its result in the verification section. Write "Not verified" with the reason for the rest.
- Keep a section that does not apply and write "None", unless the template allows its removal.
- In GitHub mode, end the body with one line for each ticket: `Closes #<n>`. GitHub then lists the pull request in the Development section of the issue.

## 5. Ask, then open

Show the title, the base, the head, the body, and these actions:

- Push the branch, when the remote lacks the commits. Use `git push -u origin <head>`.
- Open the pull request on `<remote>` into `<base>`.

Wait for the user's answer. When the user asks for changes, change the text and show it again. Open the pull request as a draft only when the user asks.

After the approval, push the branch. Then write the body to a temporary file outside the repository. Run `gh pr create --base <base> --head <head> --title <title> --body-file <file>`.

## 6. Report

In GitHub mode, run `gh pr view <url> --json closingIssuesReferences`. Compare the result with the tickets of step 3. When an issue is missing, tell the user and show the cause.

Give the URL, the base, the head, and the linked tickets. Suggest `dotagents:close-pr` for the merge.

Done when the user has the URL of the pull request, or declined at step 5.
