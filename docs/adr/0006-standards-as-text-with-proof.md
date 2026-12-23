# Keep coding standards as text with proof, not as a shared lint package

`dotagents:standards` holds each coding standard as text: what to avoid, what to do instead, one bad example, and one good example. The skill adapts each standard to the linter and the framework of the repository. A lint rule counts only after proof. The linter must refuse the bad example and accept the good one. A custom rule keeps those examples in the repository as its tests. A standard that no linter rule can hold becomes an agent instruction.

## Considered options

- A shared lint package: rejected. Repositories use different linters and frameworks, so a package would need one build of each rule for each of them. It would also give nothing for a standard that no tool checks.

## Consequences

- An agent can adapt a rule incorrectly or skip it. The proof finds an incorrect rule, and the report lists each standard that has no rule.
- The rules live in each repository, and collaborators follow them without dotagents. A change to a standard reaches a repository only when the user runs the skill again.
- `npm run lint:content` checks the structure of the catalog, not the behavior of a model.
