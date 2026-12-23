# dotagents

dotagents gives Claude Code and GitHub Copilot the same skills, rules, and
flow of work in every repository.

## Delivery

**Coding agent**:
A tool that loads the skills and rules, such as Claude Code or GitHub Copilot.
_Avoid_: AI, assistant

**Skill**:
Instructions that a coding agent loads for one kind of work.
_Avoid_: Command

**Rule**:
An instruction that a coding agent follows in every session.
_Avoid_: Guideline

**Agent**:
A worker with its own context that a session starts for one task.
_Avoid_: Using "agent" alone for a coding agent

**Plugin**:
The part of dotagents that Claude Code installs by itself.

**Global install**:
An install that covers every repository of one computer and writes nothing to them.

**Repository install**:
An install that writes skills and rules into one repository, to commit them.
_Avoid_: Project install

## Configuration

**Setup**:
The step that asks how a repository works and records the answers.
_Avoid_: Install

**GitHub mode**:
The choice to keep specs as issue comments and tickets as sub-issues, and to share the configuration.

**Local mode**:
The choice to keep specs, tickets, and configuration on one computer, outside the history of the repository.

## Flow

**Spec**:
The problem, the solution, the user stories, and the decisions of one effort.
_Avoid_: Plan

**Ticket**:
A vertical slice of a spec that one session can build.
_Avoid_: Task, step

**Blocker**:
A ticket whose change another ticket needs before it can start.

**Merged**:
The state of a ticket whose change is merged, and is not yet in production or has open items that the user did not confirm.

**Done**:
The state of a ticket whose change is in production, with no open item that waits for the user.
_Avoid_: Using "done" for a change that is only committed or merged

**Axis**:
One of the three views of a review: Correctness, Standards, or Spec. Each axis runs in its own subagent.

**Finding**:
A problem that a review proves with a failure scenario, a documented rule, a spec criterion, or a cost that a reader can verify.
_Avoid_: Issue, which is a GitHub issue

**Suggestion**:
A change that a review proposes without a proof, and that waits for the user to pick it.

**Saved review**:
The findings, the suggestions, and the reviewed state of the last review of a branch.

**Follow-up review**:
A review that checks the saved findings and the changes since the saved review.
_Avoid_: Second review, re-review

**Full review**:
A review that reads the whole diff of its target.

## Standards

**Standard**:
A coding convention of the standards catalog that a repository can adopt.
_Avoid_: Rule, which is an instruction for every session

**Standards record**:
The saved choices of one repository about each standard.

## Implement-spec

**Integration branch**:
The branch where `implement-spec` collects the tickets of a spec, and from which it opens the pull request.

**Gate**:
The script that runs the check and the tests of a change before `implement-spec` accepts it.
