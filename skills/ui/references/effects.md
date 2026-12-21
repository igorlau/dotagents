# Showpiece effects

This is the reference of [`dotagents:ui`](../SKILL.md) for effects with high impact. They work in a new page and as a feature of a page that exists.

## Choose

1. **Count**: a page has at most one. If the page already has one, tell the user, and offer to replace it or to use a smaller motion.
2. **Place**: use it on a public page, such as a landing page, a portfolio, or a product page. In a screen that people use every day, it becomes an obstacle.
3. **Meaning**: the effect must explain something about the subject. Say that meaning in one sentence. If the sentence also fits another product, pick another effect.
4. **Material**: examine the "Needs" column. Without the material, pick another effect or ask the user for it. Do not fill the gap with a stock or generated photo of a person who is presented as real.

When the user names an effect, use that one. If it fails step 3 or 4, say why in one sentence and offer the nearest one that works.

| Effect | What it does | Says | Needs |
| ------ | ------------ | ---- | ----- |
| **Before/after hero** | A divider that the person drags between two states | "This is what changes" or "there is another side" | Two views of the same thing, with the same frame |
| **Exploded view** | On scroll, an object separates into parts with labels, then joins again | "This is how it is made" | An object with real parts, in layers or 3D |
| **Image accordion** | Panels side by side, and the active one grows | "These are the options" | 3 to 6 images of the same quality |
| **Spiral gallery** | Images on a spiral that turns with scroll or drag | "There is a lot of work here" | 12 or more good images |
| **Particle portrait** | A photo becomes a 3D cloud of points that reacts to the pointer | "A person, and the data behind the person" | One photo with high contrast, and permission to use it |
| **3D parallax** | A photo gets depth from a depth map | "You are in this place" | A photo with clear planes, and its depth map |
| **ASCII animation** | An image or a shape drawn with characters | "We are technical" | A simple shape with strong contrast |
| **Dither explosion** | An image breaks into dither dots and forms again | "Digital, with a print feel" | An image that is readable in one or two colors |
| **Liquid distortion** | The image bends like a liquid near the pointer | "Fluid, sensory" | A strong image with no text in it |
| **Venom button** | The button stretches toward the pointer like a thick liquid | "Play with this" | One main action, and a playful tone |

## Build

Use the platform first. Before/after, accordion, and exploded view in layers need only CSS and a little script. Spiral, particles, and depth need canvas or WebGL: use the library that the project has, and tell the user before you add one.

The effects that draw characters, dots, or liquid need these steps:

- **ASCII animation**: map the brightness of each cell to a character, and write the frames into a `<pre>` with `aria-hidden="true"`.
- **Dither explosion**: draw the image on a canvas, threshold it with a Bayer matrix, and move each dot from its origin and back.
- **Liquid distortion**: draw the image as a WebGL texture, and offset the texture coordinates near the pointer in the fragment shader.
- **Venom button**: keep a native `<button>`. Behind it, move a circle toward the pointer, and join the two shapes with an SVG blur and threshold filter.

Each effect obeys these rules:

- **Without the effect**: the content and the action are complete before the script runs, and when it fails.
- **Touch**: a horizontal drag must not block the vertical scroll of the page. Use `touch-action: pan-y`. An effect that depends on hover needs another trigger on a phone.
- **Keyboard**: anything that a person can drag also works with the arrow keys. For a divider, use a native `<input type="range">` with an accessible name on top of the drawing.
- **Reduced motion**: show the final state, or the two states side by side.
- **Cost**: draw only while the effect is on screen, and limit the pixel ratio to 2. Reserve the space, so the page does not move when the effect loads.
- **Scroll**: the person controls the scroll. Tie the progress to the scroll position, and do not capture the wheel.
- **Labels**: text inside the effect must stay readable in each position and width. A label that the divider cuts in half looks like a bug, so give each side its own space.
- **Honesty**: when the data is an example, the caption says so.

Use the colors, the radius, and the easing of the page. In a page that exists, the effect replaces or extends a section, and the layout around it stays the same.

## Verify

Examine the start, the middle, and the end of the effect at 375px, 720px, and 1280px. Operate it with the keyboard only. Turn on reduced motion. Turn off JavaScript, and make sure that the content is still there.
