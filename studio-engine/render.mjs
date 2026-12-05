import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const outDir = process.argv[2] || "frames";
const spec = process.argv[3] || "0-9";
fs.mkdirSync(outDir, { recursive: true });

// Parse "0-299" or "0,30,60,90"
let frames = [];
if (spec.includes("-")) {
  const [a, b] = spec.split("-").map(Number);
  for (let i = a; i <= b; i++) frames.push(i);
} else {
  frames = spec.split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
}

const WEB_DIR = path.resolve("web");
const MIME = { ".html": "text/html", ".js": "application/javascript", ".mjs": "application/javascript", ".css": "text/css" };

const server = http.createServer((req, res) => {
  const u = (req.url || "/").split("?")[0];
  const rel = u === "/" ? "studio.html" : u.replace(/^\/+/, "");
  const full = path.join(WEB_DIR, rel);
  if (!full.startsWith(WEB_DIR) || !fs.existsSync(full)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": MIME[path.extname(full)] || "application/octet-stream" });
  fs.createReadStream(full).pipe(res);
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const browser = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/studio.html`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.ready === true, { timeout: 30000 });

const t0 = Date.now();
for (const f of frames) {
  await page.evaluate((frame) => window.renderFrame(frame), f);
  const name = `f${String(f).padStart(4, "0")}.jpg`;
  await page.screenshot({ path: path.join(outDir, name), type: "jpeg", quality: 92 });
}

await browser.close();
server.close();
console.log(`done ${frames.length} frames, ${((Date.now() - t0) / 1000 / Math.max(1, frames.length)).toFixed(2)} s/frame`);
