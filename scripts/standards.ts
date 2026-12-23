import { withoutFences } from "./markdown.ts";

const CONDITION = /^(always|optional|(technology|architecture) \S.*)$/;

export interface Problem {
  line: number;
  message: string;
}

/** Returns each problem of one catalog file, where each `###` heading starts one standard. Share `names` between the files of a catalog. */
export function checkStandards(catalog: string, names = new Set<string>()): Problem[] {
  const lines = catalog.split(/\r?\n/);
  const prose = withoutFences(lines.join("\n")).split("\n");
  const starts = prose.flatMap((line, index) => (/^#{1,3} /.test(line) ? [index] : []));
  return starts.flatMap((start, position) => {
    if (!prose[start].startsWith("### ")) return [];
    const name = prose[start].slice(4).trim();
    const end = starts[position + 1];
    const text = prose.slice(start, end).join("\n");
    const source = lines.slice(start, end).join("\n");
    const messages: string[] = [];
    if (names.has(name)) messages.push("repeats the name of another standard");
    names.add(name);
    const condition = /^- Condition:[ \t]*(\S.*)$/m.exec(text)?.[1].trim();
    if (!condition) messages.push("has no condition");
    if (condition && !CONDITION.test(condition)) messages.push(`has the unknown condition "${condition}"`);
    for (const part of ["Avoid", "Instead"]) {
      if (!new RegExp(`^- ${part}:[ \\t]*\\S`, "m").test(text)) messages.push(`has no "${part}" text`);
    }
    for (const example of ["Bad", "Good"]) {
      const count = source.match(new RegExp(`^${example}:\\n\\n\`\`\`.*\\n(?!\`\`\`)`, "gm"))?.length;
      if (count !== 1) messages.push(`needs one "${example}" example`);
    }
    return messages.map((message) => ({ line: start + 1, message: `standard "${name}" ${message}` }));
  });
}
