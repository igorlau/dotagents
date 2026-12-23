# Follow-up review

The saved review of a branch is this file:

```bash
echo "$(git rev-parse --git-common-dir)/dotagents/review/$(git branch --show-current).json"
```

A follow-up review checks the saved findings and the changes since the saved review.

## Snapshot

Before the reviewers start, make the tree of the state that they read. It holds the untracked files, and the real index stays as it is:

```bash
index="$(mktemp -u)"; cp -p "$(git rev-parse --git-path index)" "$index"
GIT_INDEX_FILE="$index" git add -A && GIT_INDEX_FILE="$index" git write-tree; rm -f "$index"
```

## Follow up

When the saved review exists, do these steps. Skip them when the user asks for a full review.

1. Run the full review instead when one of these applies:
   - `git merge-base --is-ancestor <head> HEAD` fails.
   - `git cat-file -e <tree>` fails.
   - `git rev-list --merges <head>..HEAD` prints a commit.
   - `git merge-base --is-ancestor <base> <new base>` fails, so the new target holds commits that no review read.
2. Take the fix diff: `git diff <saved tree> <current tree>`.
3. Pick the axes. An axis of the saved review runs when it has a saved finding, or when step 3 of the skill starts it for the fix diff. Give it the fix diff as **Diff**, and add the line `Previous: <path of the saved review>`.
4. An axis that is not in `axes` runs when step 3 of the skill starts it for the whole target. Give it the whole diff, and no `Previous` line.
5. When no axis runs, report the saved findings and suggestions.
6. In the report, say that this is a follow-up review. Give the number of saved findings that are now fixed.

## Save

After the report, write the saved review, and replace any older file:

```json
{"base": "<sha>", "head": "<git rev-parse HEAD>", "tree": "<tree>", "axes": [], "findings": [], "suggestions": []}
```

- `base` is `HEAD` for option 2, and the merge base for option 3. A follow-up review keeps the saved `base`.
- `axes` lists each axis that ran on this branch, such as `"spec"`.
- Each finding and suggestion keeps the fields of its axis file.
- A follow-up review also keeps each saved suggestion that the change did not apply.
