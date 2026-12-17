// Resume skill check (dev tool, needs the Playwright and Chromium that are already installed):
//   node tools/check-skills.mjs [index.html]
// Loads playwright through createRequire, the same as tools/check-directions.mjs, so NODE_PATH works:
//   NODE_PATH=/opt/node-tools/node_modules node tools/check-skills.mjs
//
// Runs the page's own detectSkills() on made-up resume lines and checks which SK ids come back.
// The cases are false matches that actually happened: a single common word ("students",
// "classroom", "ticketing") was enough to give an IT help-desk resume Teaching and Events.
// Each "must not" case has a "must" twin, so a pattern cannot be fixed by deleting it.
// Resume skills are a small part of the fit score, but they decide the stepping-stone jobs, and a
// wrong chip is the first thing a person sees after uploading.
//
// To add a case, write a realistic invented line (never a real resume) and the ids it must or
// must not produce.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const CASES = [
  { text: "IT support specialist. Help desk support for staff and students. Managed a ticketing system. Maintained classroom technology.",
    has: ["troubleshooting"], not: ["teaching", "events"] },
  { text: "Taught 5th grade math, wrote lesson plans, handled classroom management.",
    has: ["teaching"] },
  { text: "Ran event ticketing and game day operations at the venue.",
    has: ["events"] },
  { text: "Box office lead: ticket sales for concerts and touring shows.",
    has: ["events"], not: ["troubleshooting"] },
  { text: "Resolved 40 support tickets a week in the service ticket queue.",
    has: ["troubleshooting"] },
  { text: "Set up and maintained the computer lab for 600 students.",
    not: ["lab", "teaching"] },
  { text: "Lab technician: ran PCR assays and kept lab equipment calibrated.",
    has: ["lab"] },
  { text: "Mentored at-risk students in an after-school program.",
    not: ["risk", "teaching"] },
  { text: "Led risk assessments and kept the risk register for a regional bank.",
    has: ["risk"] },
  { text: "Monitored security events in Splunk and reviewed Event Viewer logs; set up SIEM (security information and event management) alerts.",
    has: ["security"], not: ["events"] },
  { text: "Event coordinator for a nonprofit: planned 40 events a year and managed event logistics.",
    has: ["events"] },
  { text: "Coordinated events across three campuses.",
    has: ["events"] },
  { text: "Windows support for 200 staff; deployed Windows to new PCs.",
    has: ["endpoint"] },
  { text: "Custodian. Cleaned windows, floors and restrooms; restocked supplies.",
    not: ["endpoint"] },
  { text: "Supported Windows and Mac users; reimaged Windows 11 laptops.",
    has: ["endpoint"] },
  { text: "Substitute teacher in grades K-8; taught students reading and writing.",
    has: ["teaching"] },
  { text: "Library aide. Checked out books to students and helped them find sources.",
    not: ["teaching"] },
];

const file = path.resolve(process.argv[2] || new URL("../index.html", import.meta.url).pathname);
const root = path.dirname(file);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
                ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml" };
// Served over HTTP rather than file:// so the page loads exactly as it does for the other checks.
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
await page.goto(`http://127.0.0.1:${srv.address().port}/${path.basename(file)}`);
await page.waitForFunction("typeof detectSkills==='function'", { timeout: 20000 });
const found = await page.evaluate(cs => cs.map(c => detectSkills(c.text)), CASES);
await browser.close();
srv.close();

let bad = 0;
CASES.forEach((c, i) => {
  const got = found[i];
  const missing = (c.has || []).filter(id => !got.includes(id));
  const wrong = (c.not || []).filter(id => got.includes(id));
  const ok = !missing.length && !wrong.length;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"}  "${c.text.slice(0, 60)}${c.text.length > 60 ? "…" : ""}"`);
  console.log(`      found: ${got.join(", ") || "(none)"}`);
  if (missing.length) console.log(`      missing: ${missing.join(", ")}`);
  if (wrong.length) console.log(`      should not find: ${wrong.join(", ")}`);
});
for (const e of errors.slice(0, 5)) { console.log(`  ${e}`); bad++; }
console.log(bad ? `\nx ${bad} problems` : `\nok - ${CASES.length} resume lines, no false skill matches`);
process.exit(bad ? 1 : 0);
