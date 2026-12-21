# New site

This is the branch of [`dotagents:ui`](../SKILL.md) for a site or product with no look yet.

## 1. Find the subject

Get these facts from the conversation and the files. Ask the user only for the facts that you cannot find:

- Who visits, and what must they do before they leave?
- What does the product have that a competitor does not? Look for an object, a process, or a type of data from its world.
- Which material is real now: photos, text, numbers, a logo?
- Which looks must it avoid?

This step is complete when each question has an answer, or a placeholder that the user can see.

## 2. Set the direction

Offer two or three directions that differ in structure, not only in color. For each one, give one sentence for the idea, the palette in its 60/30/10 roles, the typeface, and the signature detail. Recommend one. When the user already gave a direction, use it and continue. This step is complete when the user picked or gave a direction.

Take the palette from the world of the product. Do not reuse a palette from an earlier project of the user, because each product needs its own. Give each color a role:

| Role | Use |
| ---- | --- |
| `--bg` | Primary, 60%. The page |
| `--secondary`, `--on-secondary` | Secondary, 30%. Bands, sidebar, panels, and the text on them |
| `--accent`, `--on-accent` | Accent, 10%. The main action and the current place |
| `--ink`, `--muted` | Text and secondary text on the primary color |
| `--surface`, `--edge` | A small step from the primary color, and control borders |
| `--alert` | Errors and warnings only |

In dark mode, the primary and secondary colors can change places. Examine the accent again on both fields: an accent that is clear on one can disappear on the other.

## 3. Start the tokens

In a project with no tokens, copy [`../assets/tokens.css`](../assets/tokens.css) into the styles. In a project with a theme system, such as Tailwind, put the same roles in that system. The colors in the file are neutral placeholders: replace all of them.

This step is complete when each role has a color from the palette, and no placeholder remains.

## 4. Compose the first screen

- The headline says what the product does for the visitor. One main action follows it.
- The signature detail comes from the subject and appears in the first screen. It can be a showpiece effect from [`effects.md`](effects.md), but a strong typographic or data detail is also enough.
- The first screen shows the start of the next section, so the visitor sees that the page continues.

This step is complete when the first screen has all three parts.

## 5. Record the decisions

Write `DESIGN.md` at the root of the project, so that the next feature starts from it. Keep it to what the code does not show:

```markdown
# Design

- Idea: ONE_SENTENCE
- Audience and tone: ONE_SENTENCE
- Palette: PRIMARY (60), SECONDARY (30), ACCENT (10), and the reason
- Typeface: NAME, and the reason
- Signature detail: WHAT and WHERE
- Showpiece effect: NAME and PAGE, or none
- Avoid: LOOKS_AND_WORDS
- Tokens: PATH
```

Then add one line to the agent instructions of the project: "For any change to the interface, read `DESIGN.md` and use the `dotagents:ui` skill." This step is complete when both files have the change.
