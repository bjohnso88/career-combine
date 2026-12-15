// Field-question check (dev tool, needs the Playwright and Chromium that are already installed):
//   node tools/check-directions.mjs [index.html]
// Needs Playwright, the same as tools/make-og.mjs. It is loaded through createRequire (as
// tools/build-careers.mjs loads xlsx) so that NODE_PATH works, which a plain ESM import ignores:
//   NODE_PATH=/opt/node-tools/node_modules node tools/check-directions.mjs
//
// Two things calibrate.py and personas.py cannot see, because both answer as field "general"
// and so never run a single FIELDQ question:
//
//   1. Every direction in every field must be reachable. A FIELDQ option awards points to
//      directions and fieldDirs() divides by the largest, so directions compete. A direction
//      that no option awards real weight to can never be anyone's top result: it renders in the
//      app, it reads like a real answer, and nobody can ever get it. This has happened four
//      times (sports "Talent", nonprofit "Leadership" and "Advocacy", trades "Supervision").
//   2. Every {token} must resolve in every field. An unresolved one is printed literally.
//
// Reachability here is a greedy approximation: for each direction it picks the option that most
// favours it in each question, then checks that the direction out-scores the others. Where one
// option feeds several directions this can make a rival look stronger than it is, so a reported
// failure is a strong hint rather than a proof. A pass is reliable.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const file = path.resolve(process.argv[2] || new URL("../index.html", import.meta.url).pathname);
const root = path.dirname(file);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
                ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml" };
// The app fetches research/*.json, which a file:// page cannot do, so serve the folder over HTTP.
const srv = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => srv.listen(0, "127.0.0.1", r));

const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on("pageerror", e => errors.push("pageerror: " + e.message));
page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
await page.goto(`http://127.0.0.1:${srv.address().port}/${path.basename(file)}`);
await page.waitForFunction("typeof RESEARCH_INDEX!=='undefined'&&RESEARCH_INDEX!==null", { timeout: 20000 }).catch(() => {});

const result = await page.evaluate(() => {
  const unreachable = [], unresolved = [];
  const texts = [];
  for (const it of allItems()) {
    if (it.text) texts.push(it.text);
    if (it.a) { texts.push(it.a); texts.push(it.b); }
    if (it.opts) for (const o of it.opts) if (typeof o[0] === "string") texts.push(o[0]);
  }
  const field = state.profile.field;
  for (const f of Object.keys(FIELDS)) {
    state.profile.field = f;
    for (const t of texts) { const v = T(t); if (/\{\w+\}/.test(v)) unresolved.push(`${f}: ${v}`); }
    for (const q of (FQ_ITEMS[f] || [])) { const v = T(q.text); if (/\{\w+\}/.test(v)) unresolved.push(`${f}: ${v}`); }
  }
  state.profile.field = field;
  for (const [f, F] of Object.entries(FIELDQ)) {
    for (const dir of Object.keys(F.dirs)) {
      const pts = {};
      for (const [, , opts] of F.qs) {
        let pick = null, best = -Infinity;
        for (const o of opts) { const v = o[2][dir] || 0; if (v > best) { best = v; pick = o; } }
        for (const [k, w] of Object.entries(pick[2])) pts[k] = (pts[k] || 0) + w;
      }
      const mine = pts[dir] || 0;
      const rival = Math.max(0, ...Object.keys(F.dirs).filter(k => k !== dir).map(k => pts[k] || 0));
      if (!(mine > 0 && mine >= rival)) {
        unreachable.push({ field: f, dir, name: F.dirs[dir][0], mine, rival });
      }
    }
  }
  const fields = Object.keys(FIELDQ).length;
  const dirs = Object.values(FIELDQ).reduce((n, F) => n + Object.keys(F.dirs).length, 0);
  return { unreachable, unresolved: [...new Set(unresolved)], fields, dirs, tokenFields: Object.keys(FIELDS).length };
});

await browser.close();
srv.close();

const { unreachable, unresolved, fields, dirs, tokenFields } = result;
console.log(`${fields} fields - ${dirs} directions checked - {tokens} resolved in ${tokenFields} fields`);
for (const u of unreachable) {
  console.log(`  unreachable  ${u.field}.${u.dir} "${u.name}" - best ${u.mine} vs rival ${u.rival}`);
}
for (const u of unresolved) console.log(`  unresolved   ${u}`);
if (errors.length) for (const e of errors.slice(0, 5)) console.log(`  ${e}`);
const bad = unreachable.length + unresolved.length + errors.length;
console.log(bad ? `\nx ${bad} problems` : "\nok - every direction reachable, every token resolves, no page errors");
process.exit(bad ? 1 : 0);
