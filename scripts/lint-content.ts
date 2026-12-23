// Checks the structure of the catalog and the plugin: skill and agent frontmatter, relative links and
// anchors, the rules and skill size budgets, scaffold templates, and
// the plugin and marketplace manifests, and the parts of each standard in the standards
// catalog. Also checks that the top-level docs and docs/
// name only real skills and agents, with the right counts, and that the prose follows
// the mechanical part of rules/writing.md. Exits 1 on any problem.
import fs from "node:fs";
import path from "node:path";
import { packageRoot } from "../src/paths.ts";
import { CITATION, PREFIX } from "../src/catalog.ts";
import { parseFrontmatter } from "../src/frontmatter.ts";
import { headingAnchors, withoutFences } from "./markdown.ts";
import { checkStandards } from "./standards.ts";

// Rules load into every conversation, so they cost tokens on every turn.
// Raise this only with a reason. About 4 characters make one token.
const RULES_CHAR_BUDGET = 8000;
// A SKILL.md loads in full when its skill runs; conditional content belongs in references/.
const SKILL_CHAR_BUDGET = 8000;
const MARKERS = new Set(["start", "end"]);
// Limits from the Agent Skills specification.
const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const NAME_MAX = 64;
const DESCRIPTION_MAX = 1024;
const AGENT_MODELS = ["sonnet", "opus"];
const AGENT_EFFORTS = ["low", "medium", "high", "xhigh", "max"];
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

// The part of rules/writing.md that a pattern can check. The rule names the words
// to use; the words to avoid are here, so that no agent reads them on every turn.
const PROSE_PATTERNS: [RegExp, string][] = [
  [/—/g, "em dash"],
  [/→|->|=>/g, "arrow"],
  [/\b\w+(?:n['’]t|['’](?:re|ve|ll))\b|\b(?:it|that|there|what|let)['’]s\b/gi, "contraction"],
  [/\b(?:leverag\w*|utiliz\w*|delv\w*|pivotal|crucial|showcas\w*|serves? as|stands? as|boasts?)\b/gi, "word that writing.md replaces with a plain word"],
  [/\b(?:paradigms?|ratchet\w*|flywheels?)\b/gi, "metaphor noun that writing.md replaces with a concrete word"],
];
// The word list of dotagents:docs-writing names the words to avoid.
const PROSE_EXEMPT = new Set(["word-list.md"]);

const problems: string[] = [];
const fail = (file: string, message: string, line?: number) => problems.push(`${path.relative(packageRoot, file)}${line ? `:${line}` : ""}: ${message}`);

const rulesDir = path.join(packageRoot, "rules");
let ruleChars = 0;
for (const name of fs.readdirSync(rulesDir)) {
  const file = path.join(rulesDir, name);
  if (!name.endsWith(".md")) {
    fail(file, "unexpected file; rules are .md files");
    continue;
  }
  ruleChars += fs.readFileSync(file, "utf8").length;
  checkLinks(file);
  checkProse(file);
}
if (ruleChars > RULES_CHAR_BUDGET) fail(rulesDir, `${ruleChars} characters exceeds the budget of ${RULES_CHAR_BUDGET}`);

const skillDirs = [path.join(packageRoot, "skills"), path.join(packageRoot, "claude", "skills")].flatMap((root) => fs.readdirSync(root).map((name) => path.join(root, name)));
// Claude Code can't preload a skill that sets disable-model-invocation into an agent.
const preloadableSkills = new Set<string>();
const skillNames = new Set<string>();
for (const dir of skillDirs) {
  const name = path.basename(dir);
  if (!fs.statSync(dir).isDirectory()) continue;
  const skillFile = path.join(dir, "SKILL.md");
  if (!fs.existsSync(skillFile)) {
    fail(dir, "missing SKILL.md");
    continue;
  }

  const skillText = fs.readFileSync(skillFile, "utf8");
  if (skillText.length > SKILL_CHAR_BUDGET) fail(skillFile, `${skillText.length} characters exceeds the budget of ${SKILL_CHAR_BUDGET}; move conditional content to references/`);

  if (skillNames.has(name)) fail(dir, `a skill named "${name}" already exists`);
  skillNames.add(name);
  const data = readFrontmatter(skillFile, skillText);
  if (!data) continue;
  if (data.name !== name) fail(skillFile, `name "${data.name}" must match the directory name "${name}"`);
  if (!NAME_PATTERN.test(name) || name.length > NAME_MAX) fail(skillFile, `name must be lowercase words joined by hyphens, at most ${NAME_MAX} characters`);
  if (name.startsWith(PREFIX)) fail(skillFile, `name must not start with "${PREFIX}"; the CLI adds the prefix`);
  if (!data.description) fail(skillFile, "missing description");
  else if (data.description.length > DESCRIPTION_MAX) fail(skillFile, `description exceeds ${DESCRIPTION_MAX} characters`);
  const userInvoked = data["disable-model-invocation"] === "true";
  if (!userInvoked) preloadableSkills.add(name);

  for (const file of markdownFiles(dir)) {
    checkLinks(file);
    checkProse(file);
  }
}

const referencesDir = path.join(packageRoot, "skills", "standards", "references");
const standardNames = new Set<string>();
for (const file of markdownFiles(referencesDir).filter((file) => path.basename(file).startsWith("catalog"))) {
  for (const { line, message } of checkStandards(fs.readFileSync(file, "utf8"), standardNames)) fail(file, message, line);
}

// Scaffold templates need the .tmpl suffix; see loadScaffold in src/catalog.ts.
const scaffoldDir = path.join(packageRoot, "scaffold");
for (const file of allFiles(scaffoldDir)) {
  if (!file.endsWith(".tmpl")) fail(file, "scaffold templates must end in .tmpl");
  else if (file.endsWith(".json.tmpl")) {
    try {
      JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (error) {
      fail(file, `invalid JSON: ${(error as Error).message}`);
    }
  }
}

const agentsDir = path.join(packageRoot, "claude", "agents");
const pluginName = checkManifests();
if (pluginName) checkAgents(pluginName);

const agentNames = new Set(fs.readdirSync(agentsDir).filter((name) => name.endsWith(".md")).map((name) => path.basename(name, ".md")));
const docsDir = path.join(packageRoot, "docs");
const readmeFile = path.join(packageRoot, "README.md");
const docFiles = [readmeFile, ...["SPEC.md", "CONTRIBUTING.md"].map((name) => path.join(packageRoot, name))];
if (fs.existsSync(docsDir)) docFiles.push(...markdownFiles(docsDir));
for (const file of docFiles) checkDoc(file);
for (const dir of ["rules", "skills", "claude"]) for (const file of markdownFiles(path.join(packageRoot, dir))) checkCitations(file);

function checkCitations(file: string): void {
  const text = fs.readFileSync(file, "utf8");
  const catalog = new Set([...skillNames, ...agentNames]);
  for (const match of text.matchAll(CITATION)) {
    if (!catalog.has(match[1]) && !MARKERS.has(match[1])) fail(file, `"${match[0]}" is not a skill or an agent`, lineOf(text, match.index));
  }
}

/**
 * Checks a doc's links, that every dotagents:<name> citation in code or a link target is a real skill or agent,
 * and that a count before "skills" or "agents" matches the catalog. The README must name every one.
 */
function checkDoc(file: string): void {
  checkLinks(file);
  checkProse(file);
  const text = withoutFences(fs.readFileSync(file, "utf8"));
  const catalog = new Set([...skillNames, ...agentNames]);
  const named = new Set<string>();
  // Inline code spans and link targets.
  for (const span of text.matchAll(/`[^`\n]+`|\]\([^)\s]+\)/g)) {
    for (const name of span[0].matchAll(CITATION)) {
      if (!MARKERS.has(name[1])) named.add(name[1]);
      if (!catalog.has(name[1]) && !MARKERS.has(name[1])) fail(file, `"${name[0]}" is not a skill or an agent`, lineOf(text, span.index));
    }
  }
  if (file === readmeFile) {
    for (const name of catalog) if (!named.has(name)) fail(file, `does not list "${name}"`);
  }
  const counts: Record<string, number> = { skills: skillNames.size, agents: agentNames.size };
  for (const match of text.matchAll(new RegExp(`\\b(\\d+|${NUMBER_WORDS.join("|")})\\s+(skills|agents)\\b`, "gi"))) {
    const stated = /^\d+$/.test(match[1]) ? Number(match[1]) : NUMBER_WORDS.indexOf(match[1].toLowerCase());
    const actual = counts[match[2].toLowerCase()];
    if (stated !== actual) fail(file, `"${match[0].replace(/\s+/g, " ")}" must be ${actual} ${match[2]}`, lineOf(text, match.index));
  }
}

function lineOf(text: string, index: number): number {
  return text.slice(0, index).split("\n").length;
}

/**
 * Checks agent frontmatter. Each preloaded skill must carry the plugin's namespace: a bare
 * name loads a same-named skill from ~/.claude/skills/ first, such as a stale copy.
 */
function checkAgents(pluginName: string): void {
  for (const name of fs.readdirSync(agentsDir)) {
    const file = path.join(agentsDir, name);
    if (!name.endsWith(".md")) {
      fail(file, "unexpected file; agents are .md files");
      continue;
    }
    const data = readFrontmatter(file, fs.readFileSync(file, "utf8"));
    if (!data) continue;
    if (data.name !== path.basename(name, ".md")) fail(file, `name "${data.name}" must match the file name`);
    if (!data.description) fail(file, "missing description");
    if (!data.tools) fail(file, "missing tools; list the tools that the agent needs");
    if (!AGENT_MODELS.includes(data.model)) fail(file, `model must be one of ${AGENT_MODELS.join(", ")}`);
    if (!AGENT_EFFORTS.includes(data.effort)) fail(file, `effort must be one of ${AGENT_EFFORTS.join(", ")}`);
    for (const entry of (data.skills ?? "").split(",").map((skill) => skill.trim()).filter(Boolean)) {
      const prefix = `${pluginName}:`;
      if (!entry.startsWith(prefix)) fail(file, `skill "${entry}" must start with "${prefix}"`);
      else if (!preloadableSkills.has(entry.slice(prefix.length))) fail(file, `skill "${entry}" isn't a plugin skill that Claude can invoke`);
    }
    checkLinks(file);
    checkProse(file);
  }
}

/**
 * Checks that the marketplace lists this plugin by name, that the plugin has no fixed version,
 * that plugin.json lists every agent file of claude/agents/ and names existing skills and hooks paths,
 * and that each file that hooks.json runs exists.
 * Returns the plugin name, or undefined when plugin.json can't be read.
 */
function checkManifests(): string | undefined {
  const pluginFile = path.join(packageRoot, ".claude-plugin", "plugin.json");
  const marketplaceFile = path.join(packageRoot, ".claude-plugin", "marketplace.json");
  const plugin = readJson(pluginFile);
  const marketplace = readJson(marketplaceFile);
  if (!plugin || !marketplace) return plugin?.name;

  const entry = marketplace.plugins?.find((candidate: { source?: string }) => candidate.source === "./");
  if (!entry) fail(marketplaceFile, "no plugin entry whose source is ./");
  else if (entry.name !== plugin.name) fail(marketplaceFile, `plugin name "${entry.name}" must match plugin.json name "${plugin.name}"`);
  const packageVersion = readJson(path.join(packageRoot, "package.json"))?.version;
  if (plugin.version !== packageVersion) fail(pluginFile, `"version" must equal the package.json version "${packageVersion}"`);
  const listed = [...(Array.isArray(plugin.agents) ? plugin.agents : [])].sort();
  const expected = fs.readdirSync(agentsDir).filter((name) => name.endsWith(".md")).sort().map((name) => `./${path.relative(packageRoot, path.join(agentsDir, name))}`);
  if (JSON.stringify(listed) !== JSON.stringify(expected)) fail(pluginFile, `"agents" must list exactly ${JSON.stringify(expected)}`);
  checkPluginPaths(pluginFile, plugin);
  return plugin.name;
}

/** Fails when plugin.json names a skills or hooks path that does not exist, or hooks.json runs a missing file. */
function checkPluginPaths(pluginFile: string, plugin: { hooks?: string; skills?: string[] }): void {
  for (const skills of plugin.skills ?? []) if (!fs.existsSync(path.join(packageRoot, skills))) fail(pluginFile, `"skills" path ${skills} does not exist`);
  if (!plugin.hooks) return;
  const hooksFile = path.join(packageRoot, plugin.hooks);
  if (!fs.existsSync(hooksFile)) {
    fail(pluginFile, `"hooks" path ${plugin.hooks} does not exist`);
    return;
  }
  for (const [, script] of fs.readFileSync(hooksFile, "utf8").matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/([^"\\\s]+)/g)) {
    if (!fs.existsSync(path.join(packageRoot, script))) fail(hooksFile, `command runs missing file ${script}`);
  }
}

/** Returns the frontmatter fields of a file, or reports why it has none and returns undefined. */
function readFrontmatter(file: string, text: string): Record<string, string> | undefined {
  try {
    const frontmatter = parseFrontmatter(text);
    if (!frontmatter) fail(file, "missing frontmatter");
    return frontmatter?.data;
  } catch (error) {
    fail(file, (error as Error).message);
    return undefined;
  }
}

function readJson(file: string) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    fail(file, (error as Error).message);
    return undefined;
  }
}

function allFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const abs = path.join(dir, entry.name);
    return entry.isDirectory() ? allFiles(abs) : [abs];
  });
}

function markdownFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(abs);
    return entry.name.endsWith(".md") ? [abs] : [];
  });
}

/**
 * Checks the prose of a markdown file, without its code and its quoted examples, against PROSE_PATTERNS.
 * shortcut: a line with an odd number of double quotes pairs them wrong, parse the quotes when that hides a real finding.
 */
function checkProse(file: string): void {
  if (PROSE_EXEMPT.has(path.basename(file))) return;
  const blank = (match: string) => match.replace(/[^\n]/g, " ");
  const text = withoutFences(fs.readFileSync(file, "utf8")).replace(/`[^`\n]*`/g, blank).replace(/"[^"\n]*"|“[^”\n]*”/g, blank);
  for (const [pattern, label] of PROSE_PATTERNS) {
    for (const match of text.matchAll(pattern)) fail(file, `${label} "${match[0]}"; see rules/writing.md`, lineOf(text, match.index));
  }
}

/** Checks that relative links resolve, and that each #anchor matches a heading in the target markdown file. */
function checkLinks(file: string): void {
  const text = withoutFences(fs.readFileSync(file, "utf8"));
  for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const [target, anchor] = match[1].split("#");
    if (/^[a-z]+:/i.test(target)) continue;
    const line = lineOf(text, match.index);
    const targetFile = target === "" ? file : path.resolve(path.dirname(file), target);
    let heading = anchor;
    try {
      heading = decodeURIComponent(anchor);
    } catch {
      // A malformed escape stays as written, and the anchor check reports it.
    }
    if (!fs.existsSync(targetFile)) fail(file, `broken link to ${match[1]}`, line);
    else if (anchor && targetFile.endsWith(".md") && !headingAnchors(fs.readFileSync(targetFile, "utf8")).has(heading)) {
      fail(file, `no heading in ${target || "this file"} matches #${anchor}`, line);
    }
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`✗ ${problem}`);
  process.exitCode = 1;
} else {
  console.log("Content OK.");
}
