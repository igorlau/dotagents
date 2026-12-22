# Vocabulary of deep modules

Design deep modules: much behavior behind a small interface, placed at a clean seam, and tested through that interface. Use these terms exactly. Do not replace them with "component", "service", "API", or "boundary".

## Terms

- Module: anything with an interface and an implementation. It can be a function, a class, a package, or a slice across tiers. Avoid "unit" and "component".
- Interface: everything a caller must know to use the module correctly. It includes the type signature and the invariants. It includes the order of calls, the error modes, the configuration, and the performance. Avoid "API" and "signature", which name only the types.
- Implementation: the code inside a module. It differs from an adapter. A Postgres repository is a small adapter with a large implementation. An in-memory fake is a large adapter with a small implementation. Say "adapter" when the seam is the topic, and "implementation" otherwise.
- Depth: the behavior that a caller or a test can use for each unit of interface that it must learn. A module is deep when much behavior sits behind a small interface. It is shallow when the interface is nearly as complex as the implementation.
- Seam (from Michael Feathers): a place where you can change behavior without editing that place. It is where the interface of a module lives. Choosing the seam is a separate decision from choosing what sits behind it. Avoid "boundary", which means a bounded context in DDD.
- Adapter: a concrete thing that satisfies an interface at a seam. The word names a role, not what is inside.
- Payoff: what callers get from depth. One implementation serves N call sites and M tests.
- Locality: what maintainers get from depth. Changes, bugs, knowledge, and checks concentrate in one place. A fix applies everywhere.

When you design an interface, ask three questions. Can you reduce the number of methods? Can you simplify the parameters? Can you hide more complexity inside?

## Relationships

- A module has one interface.
- Depth is a property of a module, measured against its interface.
- A seam is where the interface of a module lives.
- An adapter sits at a seam and satisfies the interface.
- Depth gives payoff to callers and locality to maintainers.

## Principles

- Depth is a property of the interface, not of the implementation. A deep module can have small, swappable parts inside. A module can have internal seams, which its own tests use, and an external seam at its interface.
- The deletion test: imagine you delete the module. If the complexity vanishes, the module only passed calls through. If the complexity reappears in N callers, the module earned its place.
- The interface is the test surface. Callers and tests cross the same seam. A need to test past the interface means the module has the wrong shape.
- One adapter is a hypothetical seam. Two adapters are a real seam. Add a seam only when something varies across it.

## Design for testing

1. Accept dependencies. Do not create them inside the module.
2. Return results. Do not change the arguments.
3. Keep the surface small. Fewer methods need fewer tests, and fewer parameters make a simpler setup.

## Rejected framings

- Depth as the ratio of implementation lines to interface lines. It rewards padding.
- "Interface" as the `interface` keyword or the public methods of a class. It is too narrow.
- "Boundary". Say "seam" or "interface".
