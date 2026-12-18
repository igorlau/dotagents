import fs from "node:fs";
import http from "node:http";
import { chromium } from "playwright-core";
import diagrams from "./diagrams.mjs";
const out = process.argv[2], shotDir = "shots";
fs.mkdirSync(shotDir, { recursive: true });
const server = http.createServer((req, res) => {
  const f = req.url === "/app.js" ? "out/app.js" : req.url === "/app.css" ? "out/app.css" : undefined;
  if (f) { res.setHeader("content-type", f.endsWith("js") ? "text/javascript" : "text/css"); return res.end(fs.readFileSync(f)); }
  res.setHeader("content-type", "text/html");
  res.end('<!doctype html><meta charset=utf-8><link rel=stylesheet href=/app.css><div id=root></div><script src=/app.js></script>');
}).listen(0);
const exe = fs.globSync(process.env.HOME + "/.cache/ms-playwright/chromium-1259/chrome-linux*/chrome")[0];
const browser = await chromium.launch({ executablePath: exe });
for (const [name, pages] of Object.entries(diagrams)) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  page.on("pageerror", (e) => console.error(e.message));
  await page.goto("http://localhost:" + server.address().port);
  await page.waitForFunction(() => window.build);
  const { json, shots } = await page.evaluate((p) => window.build(p), pages);
  fs.mkdirSync(`${out}/${name.split("/")[0]}`, { recursive: true });
  fs.writeFileSync(`${out}/${name}.tldr`, json);
  shots.forEach((s, i) => fs.writeFileSync(`${shotDir}/${name.replace("/", "-")}-${i + 1}.png`, Buffer.from(s, "base64")));
  await page.close();
}
await browser.close(); server.close();
