/** @type {typeof import("./rules.d.mts").installedRule} */
export function installedRule(text) {
  return text.trim().replace(/^#/gm, "##");
}
