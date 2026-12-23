# A review finding needs a proof, and a second review reads the fixes

Each run of `dotagents:code-review` on the same code found new items, and nothing separated a defect from a design preference. A finding now needs a proof, and the rest are suggestions that no fix changes by itself. A second review of a branch checks the saved findings and the changes since the first review. The saved review is in the Git directory, so no commit can hold it.

## Considered options

- One subagent that finds every problem, and one that validates them: rejected, because one finder splits its attention across all the axes.
- A validator subagent after the axes: rejected. On 10 past `high` and `medium` findings it found none false and moved 1 to a suggestion, for about 158,000 units.
- Report no `low` finding: rejected, because the user wants each proven finding fixed.

## Consequences

- A structural improvement without a proof, such as a file that passes 1,000 lines, is now a suggestion.
- A second review does not find a problem that the first review missed in unchanged code. Ask for a full review for that.
