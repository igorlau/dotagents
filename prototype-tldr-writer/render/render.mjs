import fs from "node:fs";
import http from "node:http";
import { chromium } from "playwright-core";
const dist = process.argv[2];
const server = http.createServer((req, res) => {
  const f = { "/app.js": "app.js", "/app.css": "app.css" }[req.url];
  if (f) { res.setHeader("content-type", f.endsWith("js") ? "text/javascript" : "text/css"); return res.end(fs.readFileSync(`${dist}/${f}`)); }
  res.setHeader("content-type", "text/html");
  res.end('<!doctype html><meta charset=utf-8><link rel=stylesheet href=/app.css><div id=root></div><script src=/app.js></script>');
}).listen(0);
const browser = await chromium.launch({ executablePath: fs.globSync(process.env.HOME + "/.cache/ms-playwright/chromium-1259/chrome-linux*/chrome")[0] });
for (const file of process.argv.slice(3)) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  await page.goto("http://localhost:" + server.address().port);
  await page.waitForFunction(() => window.render);
  const { png, error } = await page.evaluate((j) => window.render(j), fs.readFileSync(file, "utf8"));
  console.log(file, error ?? "parsed");
  if (png) fs.writeFileSync(`${dist}/${file.split("/")[0]}.png`, Buffer.from(png, "base64"));
  await page.close();
}
await browser.close(); server.close();
