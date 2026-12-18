const b = (id, x, y, text, o = {}) => ({ id, x, y, text, ...o });
const a = (from, to, text, o = {}) => ({ from, to, text, ...o });
const solid = (color) => ({ color, fill: "semi" });
const green = solid("green"), blue = solid("blue"), orange = solid("orange"), grey = solid("grey"), violet = solid("violet");

export default {
  "a-map/repository": [{ name: "Delivery map",
    texts: [
      { x: 0, y: -260, size: "l", text: "Delivery map: how dotagents reaches coding agents" },
      { x: 0, y: 290, text: "Key: grey = source files. Blue = delivery path. Green = coding agent. An arrow shows what moves." },
    ],
    boxes: [
      b("src", 0, 0, "Catalog\nsource files in this repository", { w: 260, ...grey }),
      b("plugin", 560, -140, "Plugin\nClaude Code package", { w: 240, ...blue }),
      b("cli", 560, 140, "CLI\nNode.js installer", { w: 240, ...blue }),
      b("cc", 1100, -140, "Claude Code\ncoding agent", green),
      b("cop", 1100, 140, "Copilot\ncoding agent", green),
    ],
    arrows: [
      a("src", "plugin", "skills, agents, hooks"),
      a("src", "cli", "skills, rules"),
      a("plugin", "cc", "skills, agents, hooks"),
      a("cli", "cc", "rules"),
      a("cli", "cop", "skills, rules"),
    ] }],
  "b-walkthrough/refactor": [{ name: "Order of the change",
    texts: [
      { x: 0, y: -110, size: "l", text: "Change steps: drop the dot- prefix from skill names" },
      { x: 0, y: 400, text: "Key: a box is a step. A yellow note explains the step above it. A red note is a risk." },
    ],
    boxes: [
      b("s1", 0, 0, "1. Rename directories"), b("s2", 340, 0, "2. Cite as dotagents:<name>"),
      b("s3", 680, 0, "3. CLI adds dot-"), b("s4", 1020, 0, "4. Lint checks names"),
      b("s5", 1360, 0, "5. Release a major version"),
    ],
    notes: [
      { x: 10, y: 140, text: "Skills and agents." },
      { x: 350, y: 140, text: "The new form in source text." },
      { x: 690, y: 140, text: "For Copilot and repository installs." },
      { x: 1030, y: 140, text: "An unknown name fails the build." },
      { x: 1370, y: 140, color: "red", text: "Risk: /code-review can run the built-in command. Test it first." },
    ],
    arrows: [a("s1", "s2", "then"), a("s2", "s3", "then"), a("s3", "s4", "then"), a("s4", "s5", "then")] }],
};
