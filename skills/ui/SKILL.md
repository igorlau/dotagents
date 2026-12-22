---
name: ui
description: Design and build web interfaces with named rules for color, shape, motion, and interaction. Use when you create a site, landing page, portfolio, or app screen, when you add or change a visible feature or component in a page that exists, when the user asks to restyle or polish a UI, or when the user names an effect or interaction such as before/after hero, exploded view, particle portrait, pulse, rubber band, or mask reveal. Do not use it for a review with no edits: use `dotagents:ui-review` or `dotagents:ux-review`.
---

# UI

Make an interface that looks designed for this product, and that responds to the person who uses it. The rules have names, so that the user can ask for one by name, such as "use rubber band here".

Visual finish is part of the scope of a UI task. The smallest-change rule applies to the code, such as dependencies and abstractions. It does not remove the states, the spacing, or the feedback that the rules below ask for.

## 1. Pick the case

The case decides who owns the look:

| Case | Owner of the look | First action |
| ---- | ----------------- | ------------ |
| **New**: a site, a page, or a product with no look yet | The direction that the user picks | Read [`references/new-site.md`](references/new-site.md) and set the direction |
| **Feature**: an addition to a page or product that exists | The look that exists | Do the survey below |

A new page inside a product that exists is a **Feature**. A task with no clear case is a **Feature** when the repository has any UI.

### Survey

Read these before you design a Feature:

1. `DESIGN.md`, when the repository has one, and the project skills for UI work.
2. The tokens: CSS custom properties, the Tailwind theme, or the theme file.
3. The shared components, and the two screens nearest to the change.
4. The motion that exists: easing, durations, the animation library, and any showpiece effect on the same page.

The survey is complete when you can name the token or component that you reuse for each color, radius, space, and control of the change. A value of the project wins over a value in this skill: when the project uses a 12px radius, use 12px. Add a token only when no token has the role that you need, and say so in your reply.

## 2. Apply the rules

In a Feature, apply these rules to what you add. Report a problem in the rest of the page instead of fixing it. This step is complete when each part that you add follows each rule below, or your report says why not.

### Color

- **60/30/10**: about 60% of the area is the primary color, 30% is the secondary color, and 10% is the accent. The secondary color must be a real field, such as a band, a sidebar, or a panel. In a working screen, such as a dashboard, the accent drops to a few percent and marks only the main action and the current place.
- **Accent is not alert**: keep a separate color for errors and warnings, with an icon or a label next to it.
- **Accent on light**: a bright accent rarely has enough contrast as text. Put dark text on it, and use a darker shade when it must be text.
- Text needs a contrast of 4.5:1. Large text, icons, and control borders need 3:1. Examine each theme separately, because a pair that passes in light mode can fail in dark mode.
- Show depth in dark mode with lighter surfaces, not shadows.

### Shape and space

- **Nested radius**: outer radius = inner radius + the gap between them. Compute it with `calc()`, so it stays true when a value changes.
- **Few radii**: use at most 4 fixed radius values, and derive the others with `calc()`.
- **4px grid**: each padding, margin, and gap is a multiple of 4px. Use less space inside a group than between groups.
- One icon set, one stroke width, and one size for each context.
- Few text sizes and weights. Use size and color for hierarchy before weight.

### Decisions and targets

- **Fitts**: make frequent targets large and near the place where the hand or pointer already is. Touch targets are at least 44px.
- **Hick**: one main action on each screen, and at most one secondary action next to it. Put rare actions in a menu.
- **Doherty**: show a response in less than 400ms. When the work takes longer, show the new state at once and confirm it later, or show progress.

### Motion

- **Frequency of use**: the more often a person does an action, the less it animates. A daily action gets 150ms or nothing. A long reveal belongs to a first visit. Pulse to confirm is the exception, because it starts after the action and does not delay it.
- Use one easing curve and a small set of durations for the product. Animate `transform`, `opacity`, `clip-path`, and color. The two exceptions are in `references/motion.md`: `grid-template-rows` for a section that opens, and the small blur of icon crossfade.
- Each motion answers a question: did it work, where did it go, what matters now. Remove a motion that answers none.
- With `prefers-reduced-motion`, the content and the feedback stay, and the movement goes.

Read [`references/motion.md`](references/motion.md) when the change has a state change, a confirmation, a list, an overlay, or a reveal. It defines **pulse to confirm**, **expand the same element**, **icon crossfade**, **rubber band**, **mask reveal**, and **focus dim**.

Read [`references/effects.md`](references/effects.md) when the user asks for a showpiece effect, or when a New landing page or portfolio needs one.

### Words

- A title names the content or the state, such as "Questionnaires for this week", not a greeting.
- A button says what it does, with the same verb in the confirmation and in the message after it.
- A change in a number says what it is compared to.
- Proof, such as counts, ratings, quotes, names, and logos, comes only from the user or the page. Never invent it, even on request. Show a placeholder, such as `[clinic count]`, or remove it, and report it. Preview data can look real.

## 3. Cover the states

For each part that you add, build the states that can occur: empty, loading, error, long content, disabled, focus, and done. Use real content lengths, because short sample text hides overflow. This step is complete when each state that can occur is built.

## 4. Verify

1. Run the checker on the files that you changed. Give it each text and background pair that you use:

   ```bash
   node SKILL_DIR/scripts/check-ui.mjs --pair ink/bg --pair on-accent/accent --pair edge/bg:3 src/styles.css
   ```

   Replace `SKILL_DIR` with the directory of this skill. The checker reads CSS, style blocks and `style` attributes in markup, and Tailwind classes. It examines the contrast of each `--pair`, and of each rule that sets both colors as hex, `rgb()`, `hsl()`, `oklch()`, black, or white. It skips a rule whose tokens change in a theme or a selector, so give those colors as a `--pair`. It does not read style objects in scripts. A finding is a lead: fix it, or say why the project needs it.
2. Open the page in a browser, when you have one. Look at it at 375px, 720px, and 1280px, in each theme. Use the new part with the keyboard and with touch.
3. Do the **template test**: replace the product name in your mind. If the screen still fits another product, the direction is too weak. In a Feature, do the opposite test: the new part must look as if it was always there.

The work is complete when the checker has no finding without an explanation, and you looked at each width and theme. If you could not open a browser, say so.

## 5. Report

Give the case, the rules that you used by name, the tokens that you reused or added, and what you did not verify. The report is complete when it covers all four.

The color, spacing, type, copy, and motion rules are adapted in part from [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (@heydamir), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected, reworded, and changed.
