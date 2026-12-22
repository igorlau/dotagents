# HTML report

Render the review as one self-contained HTML file in the temporary directory. Tailwind and Mermaid load from CDNs.

Use Mermaid for graph-shaped diagrams. Use hand-built divs and inline SVG for editorial visuals, such as mass diagrams and cross-sections. Mix both, because Mermaid alone looks generic.

## Scaffold

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Architecture review for {{repo name}}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script type="module">
      import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
      mermaid.initialize({ startOnLoad: true, theme: "neutral", securityLevel: "strict" });
    </script>
    <style>
      .seam { stroke-dasharray: 4 4; }
      .leak { stroke: #dc2626; }
      .deep { background: linear-gradient(135deg, #0f172a, #1e293b); }
    </style>
  </head>
  <body class="bg-stone-50 text-slate-900 font-sans">
    <main class="max-w-5xl mx-auto px-6 py-12 space-y-12">
      <header>...</header>
      <section id="candidates" class="space-y-10">...</section>
      <section id="top-recommendation">...</section>
    </main>
  </body>
</html>
```

## Header

Show the repository name, the date, and a short legend: a solid box is a module, a dashed line is a seam, a red arrow is a leak, and a thick dark box is a deep module. Write no introduction. Go straight to the candidates.

## Candidate card

Make the diagrams the main content. Keep the prose short and plain. Each candidate is one `<article>` with these parts:

- A title that names the deepening, such as "Collapse the Order intake pipeline".
- A badge row with the strength (`Strong` is emerald, `Worth exploring` is amber, `Speculative` is slate) and a tag for the dependency category.
- The files, in a monospaced list.
- The before and after diagram, in two columns. This is the main part.
- The problem, in one sentence.
- The solution, in one sentence.
- The wins, as bullets of six words or fewer, such as "Tests hit one interface".
- An ADR callout, in an amber box of one line, when an ADR applies.

When a diagram needs a paragraph to explain it, draw the diagram again.

## Diagram patterns

Pick the pattern that fits the candidate. Do not make every diagram look the same.

- Mermaid graph: use a `flowchart` for calls and dependencies. Use a sequence diagram for "before: six round trips, after: one". Wrap it in a card. Color the leaking edges red with `classDef`. Color the deep module dark.

  ```html
  <div class="rounded-lg border border-slate-200 bg-white p-4">
    <pre class="mermaid">
      flowchart LR
        A[OrderHandler] --> B[OrderValidator]
        B --> C[OrderRepo]
        C -.leak.-> D[PricingClient]
        classDef leak stroke:#dc2626,stroke-width:2px;
        class C,D leak
    </pre>
  </div>
  ```

- Boxes and lines: use divs with borders for modules and inline SVG lines for the links. Use it when the after diagram must show one thick deep module with faded internals.
- Cross-section: stack horizontal bands (`h-12 border-l-4`) for the layers of a call. Before: six thin layers that do nothing. After: one thick band that names the whole responsibility.
- Mass diagram: draw two rectangles for each module, one for the interface and one for the implementation. A shallow module has an interface as tall as its implementation. A deep module has a short interface and a tall implementation.
- Call collapse: draw a tree of calls as nested boxes. Then draw the same tree in one box, with the internal calls faded.

## Style

- Use much whitespace. A serif heading font works with stone and slate.
- Use one accent color, emerald or indigo, with red for leaks and amber for warnings.
- Keep diagrams near 320 pixels tall, so that before and after fit side by side.
- Write module labels in `text-xs uppercase tracking-wider`.
- Load only the Tailwind script and the Mermaid import. Add no other script and no interaction.

## Top recommendation

Write one larger card with the candidate name, one sentence of reason, and a link to its card.

## Words

Use the terms of [`vocabulary.md`](vocabulary.md): module, interface, implementation, depth, deep, shallow, seam, adapter, payoff, and locality. Take the domain nouns from the glossary. Do not write "component", "service", "API", "boundary", "layer", or "wrapper" for these terms.

Phrases that fit:

- "The Order intake module is shallow. Its interface nearly matches its implementation."
- "Pricing leaks across the seam."
- "Deepen: one interface, one place to test."
- "Two adapters justify the seam: HTTP in production, in memory in tests."

Write wins in these terms: "locality: bugs concentrate in one module", "payoff: one interface, N call sites". Do not write "easier to maintain" or "cleaner code". Write no hedges and no introductions.
