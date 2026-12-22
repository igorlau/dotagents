# UI prototype

Build several different UI variants on one route, with a floating bar to switch between them. The user flips between the variants, picks one or takes parts of each, and discards the rest.

For a question about logic or state, use [`logic.md`](logic.md) instead.

## 1. Pick the shape

A variant is easier to judge next to the rest of the app: the real header, the real data, and the real density. A route alone hides design problems.

- Shape A, a change to an existing page (default). Render the variants on the same route, selected by the `?variant=` search parameter. Keep the data fetching, parameters, and authentication. Change only the rendering. When the new part would live inside an existing page, use this shape and mount the variants in that page.
- Shape B, a new page (last resort). Use it only when no existing page can host the variants. Create a throwaway route that follows the routing convention of the project, and put the word `prototype` in its name. Use the same `?variant=` parameter. First check again that no existing page fits.

## 2. State the question and choose the count

Use 3 variants by default. Do not use more than 5, because more variants stop being different. Write the plan in one line where the prototype lives, for example: "Three variants of the settings page, selected by `?variant=`, on the existing `/settings` route."

## 3. Write different variants

Give each variant the purpose of the page, the data that it can use, and the component library and styling of the project. Export each one as a named component, such as `VariantA`.

Variants must differ in structure: layout, information hierarchy, and main action. A change of color or copy is a tweak. When two drafts look alike, redo one and forbid its layout, for example "do not use a card grid".

## 4. Wire the variants

Add one switcher component on the route. It reads the `variant` search parameter, with `A` as default, and renders the matching variant. In shape A, keep the data fetching above the switcher and swap only the rendered tree. Adapt the code to the framework of the project.

## 5. Build the floating bar

Put a small fixed bar at the bottom center of the screen. It has:

- A left arrow that shows the previous variant, with wrap-around.
- The key of the current variant and its name when it has one, for example `B (Sidebar layout)`.
- A right arrow that shows the next variant.

The bar must:

- Update the URL search parameter with the router of the framework. Then the variant survives a reload and can be shared.
- Respond to the left and right arrow keys, except when an `<input>`, `<textarea>`, or `[contenteditable]` element has focus.
- Look different from the page, for example a high-contrast pill with a shadow.
- Stay out of production builds. Gate it on `process.env.NODE_ENV !== 'production'` or the equivalent.

Put the bar in one shared component in the place where the project keeps shared UI.

## 6. Hand it over

Give the user the URL and the variant keys. The best feedback often combines variants, such as "the header of B with the sidebar of C".

## 7. Capture and clean up

When a variant wins, record which one and why. Then follow step 3 of [`SKILL.md`](../SKILL.md). Fold the winner into the real code. Rewrite it properly, because the prototype has no tests and little error handling.

- Shape A: put the winner into the existing page. Remove the other variants and the switcher from the main branch.
- Shape B: promote the winner to a real route. Remove the throwaway route and the switcher from the main branch.

All variants go to the throwaway branch, which is the primary source. Variants left in the main branch go stale and confuse the next reader.

## Do not

- Make variants that differ only in color or copy.
- Share a layout between variants. A shared `<Header>` is fine. A shared `<Layout>` removes the point.
- Connect a variant to real mutations. Use a stub when a variant must change data.
- Promote the prototype code to production without a rewrite.
