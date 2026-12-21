# Deepening

Use the terms of [`vocabulary.md`](vocabulary.md).

## Dependency categories

The category of a dependency decides how the deepened module is tested across its seam.

1. In-process: pure computation or memory state, with no I/O. Merge the modules and test through the new interface. No adapter is needed.
2. Local-substitutable: the dependency has a local stand-in, such as PGLite for Postgres or an in-memory file system. Run the stand-in in the test suite. The seam stays internal, and the interface has no port.
3. Remote but owned: your own service across a network. Define a port at the seam. The deep module owns the logic, and the transport is an injected adapter. Production uses an HTTP, gRPC, or queue adapter, and tests use an in-memory adapter.
4. True external: a third-party service that you do not control. The module takes the dependency as an injected port, and tests provide a mock adapter.

## Seam discipline

- Add a port only when you can justify two adapters, usually production and test. A seam with one adapter is only indirection.
- Keep internal seams out of the interface. Tests that use an internal seam do not make it part of the interface.

## Tests: replace, do not layer

- Delete the old unit tests of the shallow modules after tests exist at the interface of the deepened module.
- Write the new tests at that interface, and assert on outcomes that a caller can see.
- A test must survive an internal refactor. A test that changes with the implementation tests past the interface.

## Design it twice

Use this pattern when the user wants to compare interfaces for a chosen candidate. The first idea is rarely the best (John Ousterhout, "A Philosophy of Software Design").

1. Frame the problem for the user. Show the constraints of any new interface, the dependencies and their categories, and a rough code sketch that makes the constraints concrete. Then go to step 2 at once, so that the user reads while the subagents work.
2. Spawn three or more subagents in parallel. Each one designs a radically different interface, from a separate technical brief with the file paths, the coupling, the dependency category, and what sits behind the seam. Give each one a different constraint:
   - Minimize the interface to one to three entry points, with the most payoff for each.
   - Maximize flexibility for many uses and extensions.
   - Make the most common caller trivial.
   - For cross-seam dependencies, design around ports and adapters.
3. Include the vocabulary and the glossary terms in each brief. Ask each subagent for the interface with its invariants and error modes, a usage example, what the implementation hides, the dependency strategy, and the trade-offs.
4. Show the designs one at a time. Compare them in prose by depth, locality, and seam placement. Then give your own recommendation, and propose a hybrid when parts of the designs combine well.
