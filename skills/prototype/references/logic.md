# Logic prototype

A shareable demo is one self-contained HTML file in which anyone drives a state model with buttons. Use it when the question is about business logic, state transitions, or the shape of data. Such a model looks right on paper and fails on real cases.

A non-developer can use the file. Write it in their language, not in the language of the code.

For the question "what should this look like", use [`ui.md`](ui.md) instead.

## 1. State the question

Write one paragraph that names the state model and the question. Put it in a visible introduction in the demo, not only in a comment. A reader who returns later can then check that the demo answers the right question.

## 2. Isolate the logic

Put the logic in one `<script>` block, as a small pure module that you can lift into the real code later. The page around it is throwaway. The module is not.

Choose the shape that fits the question:

- A pure reducer, `(state, action) => state`, when actions are discrete events and the state is one value.
- A state machine, when the question includes which actions are legal now.
- A set of pure functions over a plain data type, when no current state exists.
- A class with a clear method surface, when the logic owns internal state.

Keep the module pure. It must not use the DOM, `document`, or button handlers. The page calls the module. The module never calls the page.

## 3. Build the file

Write plain HTML, CSS, and JavaScript. Use no framework, bundler, or server. Put everything inline, so that the file opens with a double click and can be sent by email.

Name every button and every state in domain language. Explain in plain words what happens. From top to bottom, the page has:

1. The title and a one-line description of the question.
2. The current state, as a readable panel with labeled fields. Do not show raw JSON. Draw again after each click, and show what changed.
3. Free-play buttons, one for each action, always available.
4. Guided walkthroughs, one for each tab. Each tab describes a scenario and lists the buttons to press in order. A walkthrough starts from a known initial state.

Choose scenarios that show the awkward cases: the happy path, a hard edge case, and an attempt at something that must be illegal. Keep the style plain: clean type, wide spacing, one accent color, and no animation.

## 4. Hand it over

Send the file or open it for the user. Their comments, such as "that must not be possible", show the faults in the idea. Add actions or scenarios when they ask.

## 5. Capture

Follow step 3 of [`SKILL.md`](../SKILL.md). The validated module goes into the real code. The HTML page goes to the throwaway branch.

## Do not

- Add tests. A prototype that needs tests is no longer a prototype.
- Connect it to the real database.
- Generalize for later needs. The prototype answers one question.
- Mix the logic with the page.
- Use a framework, bundler, or server.
- Ship the HTML page to production. Keep the logic module only.
