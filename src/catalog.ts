import fs from "node:fs";
import path from "node:path";
import { packageRoot } from "./paths.ts";
import { parseFrontmatter } from "./frontmatter.ts";

export interface SkillFile {
  rel: string;
  content: string;
  executable: boolean;
}

export interface Skill {
  name: string;
  description: string;
  files: SkillFile[];
}

export interface Catalog {
  rules: string;
  skills: Skill[];
  names: string[];
}

export const PREFIX = "dot-";
export const CITATION = /(?<![\w-])dotagents:([a-z0-9]+(?:-[a-z0-9]+)*)/g;

export function installedName(name: string): string {
  return PREFIX + name;
}

/** Turns each `dotagents:<name>` citation of a catalog name into the prefixed name, for installs with no namespace. */
export function prefixCitations(text: string, names: string[]): string {
  return text.replace(CITATION, (citation, name: string) => (names.includes(name) ? installedName(name) : citation));
}

/** Gives a skill file the prefixed name, citations, and links to sibling skills. */
export function prefixFile(file: SkillFile, names: string[]): string {
  const content = prefixCitations(file.content, names).replace(/\.\.\/([a-z0-9-]+)\//g, (link, name: string) => (names.includes(name) ? `../${installedName(name)}/` : link));
  if (file.rel !== "SKILL.md") return content;
  return content.replace(/^name: (.+)$/m, `name: ${PREFIX}$1`);
}

export function loadCatalog(root: string = packageRoot): Catalog {
  const rules = loadRules(path.join(root, "rules"));
  const skillsDir = path.join(root, "skills");
  const skills = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => loadSkill(path.join(skillsDir, entry.name)))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { rules, skills, names: [...skills.map((skill) => skill.name), ...listNames(path.join(root, "claude", "skills"), (entry) => entry.isDirectory()), ...listNames(path.join(root, "claude", "agents"), (entry) => entry.name.endsWith(".md"))] };
}

function listNames(dir: string, keep: (entry: fs.Dirent) => boolean): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(keep)
    .map((entry) => path.basename(entry.name, ".md"));
}

// Joins rules/*.md, core first. Headings drop one level because the rules
// often land inside someone else's AGENTS.md, which owns the top level.
function loadRules(dir: string): string {
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort((a, b) => Number(b === "core.md") - Number(a === "core.md") || a.localeCompare(b))
    .map((name) => fs.readFileSync(path.join(dir, name), "utf8").trim().replace(/^#/gm, "##"))
    .join("\n\n");
}

function loadSkill(dir: string): Skill {
  const name = path.basename(dir);
  const files = listFiles(dir).map((rel) => {
    const abs = path.join(dir, rel);
    return {
      rel,
      content: fs.readFileSync(abs, "utf8"),
      executable: (fs.statSync(abs).mode & 0o111) !== 0,
    };
  });
  const skillMd = files.find((file) => file.rel === "SKILL.md");
  if (!skillMd) throw new Error(`Skill ${name} has no SKILL.md`);
  const description = parseFrontmatter(skillMd.content)?.data.description ?? "";
  return { name, description, files };
}

export interface ScaffoldFile {
  rel: string;
  content: string;
}

// Templates carry a .tmpl suffix, so agents and Git working in this repository
// don't load them as its own AGENTS.md, CLAUDE.md, or .gitattributes.
export function loadScaffold(root: string = packageRoot): ScaffoldFile[] {
  const dir = path.join(root, "scaffold");
  return listFiles(dir).map((rel) => ({ rel: rel.replace(/\.tmpl$/, ""), content: fs.readFileSync(path.join(dir, rel), "utf8") }));
}

function listFiles(dir: string, prefix = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? listFiles(path.join(dir, entry.name), rel) : [rel];
  });
}
