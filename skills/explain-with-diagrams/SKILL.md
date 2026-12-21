---
name: explain-with-diagrams
description: Explain a repository, code, a refactor, or a spec as a diagram that the user opens in VS Code. Use when the user asks to draw, diagram, map, or explain how something works or what a change does.
argument-hint: "A repository, a folder, a file, a refactor, a branch, or a ticket to explain"
---

# Explain with diagrams

Draw one diagram for one request. The diagram is a tldraw file at `.dotagents/diagrams/<name>.tldr`. The user opens it in the tldraw VS Code extension. The text is on the canvas, and no other file goes with it.

You write a small content JSON. The script `scripts/generate.mjs` in the folder of this skill writes the `.tldr` file. It sizes the boxes, places them, binds the arrows, and stops on an arrow to a missing box. Never write or edit the `.tldr` file by hand.

## 1. Pick the style

Read the request, then pick the style.

| Request | Style |
| --- | --- |
| A repository (no argument, or "this repository") | `map` |
| A folder, a file, or a behavior: its structure | `map` |
| A folder, a file, or a behavior: a flow | `steps` |
| A refactor, as a description, a branch, or a diff | `steps` |
| A spec or a ticket, as an issue number or a local file | `steps`, in the order of the work |

A map has boxes and labeled arrows. Steps are numbered boxes from left to right, with a note below each box. For an issue number, read `.dotagents/issue-tracker.md` first. When it is missing or invalid, stop and offer `dotagents:setup`.

Done when you know the style and the scope. If the scope is open, ask one question.

## 2. Read the source

Read the code, the diff, the spec, or the ticket. Take every box, arrow, and label from what you read. Never draw a part that you did not see.

Keep one level of abstraction on each page. Keep about 9 boxes on each page. The script refuses more than 9. Split a larger subject into pages, one level of abstraction on each.

Done when every box names something that exists.

## 3. Write the content JSON

Write the JSON to a scratch path outside the repository. Use this shape:

```json
{
  "pages": [
    {
      "name": "Overview",
      "style": "steps",
      "title": "Change steps: how a skill reaches Copilot",
      "key": "Key: a box is a step. A yellow note explains the step. A red note is a risk.",
      "boxes": [
        { "id": "s1", "label": "1. Rename the directories", "note": "Skills and agents." },
        { "id": "s2", "label": "2. Release a major version", "risk": "Risk: test the built-in command first." }
      ],
      "arrows": [{ "from": "s1", "to": "s2", "label": "then" }]
    }
  ]
}
```

- A box `id` uses letters, digits, `-`, and `_`.
- A `steps` box can have a `note` (yellow) or a `risk` (red). Use a risk for what can go wrong.
- A `map` box needs a `column` and a `row`, both whole numbers from 0. Put the boxes of one layer in one column. Place the boxes so that arrows do not cross. A map box has no note.
- An arrow has a `from`, a `to`, and a `label` that names what moves or what happens.

Apply these rules to the content:

- The title states the diagram type and the scope.
- The key explains the colors, the shapes, and the lines.
- Each box says what it is. Each arrow has one direction and one specific label.
- Color is never the only cue. Say it in the text too.
- Keep only what is essential. Put each note next to the part it explains.
- Flow from left to right.
- Start each step label with its number, such as "1.".

Done when each arrow names two boxes and each box has a label.

## 4. Generate the file

Pick a short `<name>` in kebab case. Read `.dotagents/diagrams/<name>.tldr` if it exists, and keep the text edits of the user in the new content. Layout edits are lost, so tell the user.

Run the script. `<skill folder>` is the folder that holds this file.

```sh
node <skill folder>/scripts/generate.mjs <content.json> .dotagents/diagrams/<name>.tldr
```

On an error, fix the content JSON and run again. Delete the scratch JSON when the file is ready.

Done when the script prints the path of the new file.

## 5. Tell the user

Give the path of the file. Tell the user to open it in the tldraw VS Code extension. Tell the user to close and reopen the file after a rewrite, because an open tab does not reload.
