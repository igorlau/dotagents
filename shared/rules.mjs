export function installedRule(text) {
  return text.trim().replace(/^#/gm, "##");
}
