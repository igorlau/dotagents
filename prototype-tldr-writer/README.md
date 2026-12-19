# PROTOTYPE, throwaway: how explain-with-diagrams writes .tldr files (#28)

Both writers draw `content.json` from the records in `template.json`.

- `a-template/`: copy the template records, pick fixed sizes. `node a-template/fill.mjs`
- `b-generator/`: a script computes sizes, ids and bindings, and rejects an arrow to a missing step.
  `node b-generator/generate.mjs content.json b-generator/steps.tldr`

`render/` checks each file with the `tldraw@5.7.0` parser and exports a PNG.
