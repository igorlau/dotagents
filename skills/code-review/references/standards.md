# Standards axis

Check the change against the documented standards of the repository, and judge its structure. Use `lens` `standards`.

Read the repository's agent instructions, `CONTRIBUTING.md`, style guides, and linter and formatter configuration. A documented standard of the repository wins over every rule below. Where it endorses something that a rule flags, drop the finding. Skip what a tool already enforces. Report each breach of a documented standard as a finding, and cite the file and the rule.

Judge the structure of the change, not only its behavior. Do not approve code because it works. Code that works and makes the codebase messier is a finding.

Each rule below finds candidates. The proof rules of [`findings-json.md`](findings-json.md) decide if a candidate is a finding or a suggestion.

Be direct and strict. Do not soften a structural problem into a mild suggestion. If the change makes the code messier, say so. If it missed a much simpler design, say that too. Give a few findings that you are sure of, not a long list of cosmetic notes.

## Code judo

First, look for a restructure that keeps the behavior and deletes whole branches, modes, helpers, or layers. Assume that one often exists: a new arrangement that uses the current architecture better and makes the change much smaller. A refactor that moves complexity around and deletes none of it is not enough. When you see a path to delete complexity, push for it.

## Presumed blockers

Report each of these as `high`, unless the author gives a clear reason:

- The diff keeps a lot of incidental complexity, and a code judo move would delete it.
- The diff pushes a file from under 1,000 lines to over 1,000 lines. Ask to split the file first.
- The diff adds ad hoc branches to a flow, or scatters feature checks across shared code.
- The diff adds an abstraction, a wrapper, or a cast that makes the design more indirect.
- The diff duplicates a helper that the codebase already has, or puts logic in the wrong layer.

## Smells

Report each of these as `medium`:

- Spaghetti growth: new conditionals, special cases, or one-off branches in unrelated flows. One-off booleans, nullable modes, and "temporary" branches that will stay.
- Thin wrappers and pass-through helpers: a wrapper with one caller, an adapter with no second implementation, a layer that repeats the methods and arguments of the layer below it. Inline them.
- Casts, `any`, `unknown`, and extra optional parameters that hide the real contract. Ask for an explicit type at the boundary.
- Silent fallbacks that hide an unclear invariant. Make the boundary explicit, so the invalid state fails.
- Layer leaks: feature logic in a shared module, or implementation details that leak through an API. Move the logic to the module that owns the concept.
- Duplicated helpers: copied logic, or a new helper next to a canonical one that does the same job.
- Needless sequential work: independent steps that run one after the other for no reason.
- Half-applied state: related updates that can stop part of the way through. Ask for an atomic structure.
- Stray class helpers: a module-level function or constant that uses the data of one class, and has that class as its main caller. Move it into the class as a method or a static member.

## Reader load

Count two costs for the reader: the layers to trace from the question to the answer, and the state to hold in mind. A new reader must answer "where does X come from?" and "what can change X?" in 30 seconds. If not, cut layers or cut state.

- A layer must hide a real decision. Collapse a layer that costs more than it saves.
- Shrink the scope of state: return values over mutation, locals over fields, fields over module state, module state over globals. Derive a value instead of two copies that you keep in sync.
- State an invariant once, at the boundary, not in each consumer.

## Domain model

Flag these signs that the change skipped the domain model: an if/else chain that grows by one branch, a second boolean that must stay in sync with the first, a shape assumption repeated across files, or modules named after steps (load, validate, save) that repeat the same domain rules. Propose the structure that fits: a state machine, a typed model, a lookup table, a discriminated union, or a reducer. Do not force an abstraction when the current shape is clear, local, and unlikely to grow.

## Smell baseline

These smells apply when the repository documents nothing about them. Each one is a judgement call. Report it as `medium`, or as `low` for a name. Name the smell, and quote the hunk.

- Mysterious name: a name that does not say what the function, variable, or type does or holds. Rename it. Class `naming`.
- Feature envy: a method that uses the data of another object more than its own. Move it to that data.
- Data clumps: the same few fields or parameters that travel together. Bundle them in one type.
- Primitive obsession: a primitive or a string that stands for a domain concept. Give the concept its own small type.
- Repeated switches: the same `switch` or `if` cascade on the same type in more than one place. Use one map or polymorphism.
- Shotgun surgery: one logical change that forces edits in many files. Gather what changes together in one module.
- Divergent change: one file or module that changes for several unrelated reasons. Split it.
- Message chains: a long `a.b().c().d()` walk that the caller must not depend on. Hide the walk behind one method.
- Refused bequest: a subclass that ignores or overrides most of what it inherits. Use composition.

## Reduction

Look for lines that the change can delete without a loss of behavior. For each one, count the lines that the fix removes, and put the count in the `cost`. Report each one as `medium`, or as `low` when the saving is under 5 lines. Use the class in parentheses.

- Dead code that the diff adds or leaves behind: unused functions, exports, parameters, branches, and flags (`dead-code`).
- Copied logic in the diff, or logic that a function of the codebase already has (`duplication`).
- Code that restates the platform, the language, or an installed dependency: a hand-written helper for what the standard library does (`complexity`).
- Layers, options, and parameters that only one caller uses, or that no caller sets (`complexity`).
- A test that no change of the code can fail: it asserts a mock, a constant, or the language, or it has no assertion (`test-redundancy`).
- Two tests that fail for the same change, such as the same case with a different name, or a case that a broader test already covers. Keep the one that names the behavior (`test-redundancy`).
- A test of a private detail, which breaks when the code is refactored and the behavior stays the same (`test-redundancy`).
- Test setup and fixtures that repeat in each case. Move them to the factory of the suite (`duplication`).

Do not report a test that covers an edge case, an error path, or a bug that was fixed. Check that no other test covers a behavior before you call a test redundant, and name the test that covers it.

## Comments

Run step 1 of the `dotagents:comments` skill on the diff. Report each Delete, Reshape, and Encode flag as a `low` finding with the class `comment`, with the change that the flag proposes. Do not apply the flags.

## UI code and docs

- For a changed file of UI code, call the `Skill` tool with `dotagents:ux-review`, for the code only. Do not start a browser. Add each finding with the class `ux` or `accessibility`.
- For each changed `*.md` file, call the `Skill` tool with `dotagents:docs-writing`, and apply it. Add each finding with the class `docs-accuracy` or `docs-style`.

When a skill is missing, add its lens to `skipped` with the reason.

Done when you checked the diff against each section of this file, including the Reduction section.

## Example phrases

- "This pushes the file past 1,000 lines. Split it first."
- "This adds one more special case to a busy flow. Move it behind its own abstraction."
- "This works, but it tangles the code around it. Keep the behavior and restructure the code."
- "This wrapper adds a layer and hides nothing. Call the function directly."
- "Why does this need a cast? Make the boundary explicit."
- "This refactor moves the complexity and deletes none of it. A code judo move removes these branches."
