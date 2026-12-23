# Keep the code that the CLI and the hooks share as plain JavaScript

The top-level `shared/` folder holds the code that the CLI, the plugin hooks, and the Gate script use. That code is plain JavaScript that uses only the Node standard library, with a type declaration file for each module. The published npm package includes the folder. The plugin needs it because a hook runs from the files of the plugin, with no build step and no installed dependencies. See [#59](https://github.com/igorlau/dotagents/issues/59).

## Considered options

- A copy of each fact in the hooks and in the CLI: rejected. The copies differed, and the session hook ran fewer configuration checks than `dotagents doctor`.
- TypeScript with a build step: rejected. A plugin installation runs no build, so the repository would need the built files in Git.

## Consequences

- The declaration files are written by hand. `npm run typecheck` checks each module against its declaration with `tsconfig.shared.json`.
- An export needs a JSDoc type that names its declaration. Without that type, the type checker does not compare the two.
