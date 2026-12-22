# Write diagrams with a generator script

`dotagents:explain-with-diagrams` does not write the `.tldr` file itself. The agent writes a small content JSON with labels, positions, and arrows. The script `scripts/generate.mjs` in the folder of the skill writes the file. The script has no dependencies and runs with Node in both coding agents.

The script sizes each box from the length of its text. It sets the gap between boxes from the length of the arrow labels. It stops on an arrow to a missing box, which the tldraw parser accepts without an error.

## Considered options

- A template that the agent fills: rejected. With fixed box sizes, long labels touched or crossed the borders.

## Consequences

- The record defaults and the schema block in `scripts/template.json` come from a file that the tldraw editor saved, at the schema of tldraw 5.7.0 (see #28). A newer viewer migrates the file forward. An older viewer rejects it.
- The script estimates the text width and does not measure it.
- An open tab in VS Code does not reload after a rewrite. The user closes and reopens the file.
