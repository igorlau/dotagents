# Prototype: explain-with-diagrams

Throwaway code for #22. Do not merge.

`a-map/repository.tldr` and `b-walkthrough/refactor.tldr` show the chosen styles. `c-layers/` and the other files are rejected or older variants.

`generator/` built the files with the tldraw 5.7.0 editor in headless Chromium. It needs `tldraw@5.7.0`, `react`, `react-dom`, `esbuild`, and `playwright-core`. The last run of `diagrams.mjs` defines only the two chosen files.
