# Second review

A second review checks the saved findings and the changes since the saved review. The rest of the diff keeps its first review.

1. Run the full review instead when `git merge-base --is-ancestor <head> HEAD` fails, or when `git cat-file -e <tree>` fails.
2. Make the tree of the current state, as step 3 of the skill says. The fix diff is `git diff <tree of the saved review> <current tree>`.
3. When the fix diff is empty, report the saved findings and suggestions, and start no reviewer.
4. An axis runs when it has a saved finding, or when the rule of step 3 of the skill starts it for the fix diff.
5. In the prompt of each reviewer, give the fix diff as **Diff**, and add this line: `Previous: <path of the saved review>`.
6. In the report, say that this is a second review, and give the number of saved findings that are now fixed.
