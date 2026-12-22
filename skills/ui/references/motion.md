# Motion

This is the reference of [`dotagents:ui`](../SKILL.md) for interactions. Each entry gives the purpose, the behavior, and the limit.

| Name | Use it when | Duration |
| ---- | ----------- | -------- |
| [Pulse to confirm](#pulse-to-confirm) | An action is complete | 300 to 400ms, one time |
| [Expand the same element](#expand-the-same-element) | An item opens into its details | 200 to 300ms |
| [Icon crossfade](#icon-crossfade) | An icon changes its meaning | 150 to 250ms |
| [Rubber band](#rubber-band) | A drag or scroll reaches its end | Follows the finger, 300ms back |
| [Mask reveal](#mask-reveal) | Content appears for the first time | 300 to 500ms |
| [Focus dim](#focus-dim) | One thing needs all the attention | 150 to 250ms |

Use the easing and durations of the project. When it has none, use `cubic-bezier(.22, 1, .36, 1)`.

## Pulse to confirm

The text "Saved" is easy to miss. A pulse on the icon makes the person feel that the action worked.

- Scale the icon up a little and back one time, with an optional ring that fades. Keep the text next to it.
- Start the pulse when the action is complete, not when the person presses the button. If the action fails, show the error instead.
- For a save that occurs while the person types, wait until the typing stops, then pulse one time.
- Announce the result with `role="status"`, because the pulse is only visual.

## Expand the same element

When a card, row, or button opens, the element itself grows, so the eye keeps its place.

- Use the View Transitions API with the same `view-transition-name` before and after, or the layout animation of the library that the project has.
- For a section that opens in place, animate `grid-template-rows` from `0fr` to `1fr`.
- Closing goes back to the origin, and the keyboard focus goes back with it.
- Without support for the API, the change is immediate. The content is the same.

## Icon crossfade

Put both icons in the same grid cell. One fades out with a blur of 4 to 6px and a smaller scale, while the other fades in. Change the accessible name of the button at the same moment.

Use it for a state change of one control, such as a theme, copy, or play button.

## Rubber band

Past the end, the content continues to move, but less for each pixel of the drag, and it goes back when the person lets go. This says "you reached the end", where a hard stop can look like a frozen page.

- Resistance: `offset = limit * (1 - 1 / (distance * 0.55 / limit + 1))`, with a `limit` of 60 to 100px.
- Go back with the easing of the product and no oscillation.
- Phones already do this for native scroll. Add it only to a custom drag, such as a slider, a carousel, or a board. Add it to a scroll area with a mouse only when it matters there.
- The value that the person sets stays inside its range. Only the drawing moves past the end.

## Mask reveal

Uncover the content with `clip-path: inset()` or a mask, in the reading direction, instead of a fade. A chart opens from its start to its end, and a title from its baseline.

- Use it on the first visit to a page, for one to three elements.
- The content is in the page and visible without the script. The mask is only an animation that starts from hidden, never a hidden state that waits for a scroll event.

## Focus dim

Darken what is around the element that needs attention: a modal, a menu on a phone, or the current question of a form.

- Use a native `<dialog>` with `showModal()`, because it also traps the focus and closes with Escape.
- Dim to about 50 to 60% black behind a modal. For a form step, lower the opacity of the other steps, and restore it when one gets the focus or the pointer.
- Use it for one level. A modal above a modal means that the flow needs a page.
- Ask for a confirmation only when the action is hard to reverse. When you can offer Undo, offer Undo instead.
