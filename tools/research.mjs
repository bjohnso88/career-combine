// Career research helper (no dependencies; Node 18+).
//
//   node tools/research.mjs next [N]   which careers to research next (default 20), as JSON
//   node tools/research.mjs check      validate careers-research.js and check research/ is in step
//                      check --source-only   validate the source only, without that comparison
//   node tools/research.mjs split      write research/ from careers-research.js (run after editing it)
//   node tools/research.mjs status     how many careers are researched, and how old the oldest is
//
// careers-research.js is the source: one file, about 3 MB, edited by the weekly research task and
// reviewed in a pull request. The app never loads it (see .assetsignore). "split" turns it into
// what the browser fetches:
//   research/index.json   id -> [AI exposure rating, date checked], about 26 KB, fetched once
//   research/<id>.json    one career's full record, about 4 KB, fetched only when it's on screen
// Run "split" and commit research/ whenever careers-research.js changes.
//
// Order for "next":
//   1. Careers with no research yet: the hand-tuned careers (careers.js) first, since they
//      show up in the most results; then generated careers in tech, healthcare, and the
//      trades (SOC groups 15, 29, 31, 47, 49), biggest employment first; then everything
//      else, biggest employment first.
//   2. Once every career has research: the oldest "checked" date first, so each career
//      gets re-checked about once a year.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = (file, name) => {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return null;
  const ctx = {};
  vm.runInNewContext(fs.readFileSync(p, "utf8") + `;this.__v=typeof ${name}!=="undefined"?${name}:null;`, ctx, { filename: file });
  return ctx.__v;
};

const hand = load("careers.js", "CAREERS_HAND") || [];
const gen = load("careers-bls.js", "CAREERS_BLS") || [];
const research = load("careers-research.js", "CAREER_RESEARCH") || {};

// Generated careers already covered by a hand-tuned one are researched under the hand-tuned id.
const handSoc = new Set(hand.flatMap(h => h.soc || []));
const careers = [
  ...hand.map((c, i) => ({ id: c.id, n: c.n, soc: (c.soc || []).join(", "), group: 0, order: i, emp: 0, hand: true })),
  ...gen.filter(g => !(g.bls && handSoc.has(g.bls.soc))).map(g => {
    const major = (g.bls && g.bls.soc || "").slice(0, 2);
    return { id: g.id, n: g.n, soc: g.bls ? g.bls.soc : "", group: ["15", "29", "31", "47", "49"].includes(major) ? 1 : 2, order: 0, emp: (g.bls && g.bls.emp) || 0, hand: false };
  }),
];
const byId = Object.fromEntries(careers.map(c => [c.id, c]));

const cmd = process.argv[2] || "status";

if (cmd === "next") {
  const n = Math.max(1, parseInt(process.argv[3] || "20", 10));
  const fresh = careers.filter(c => !research[c.id])
    .sort((a, b) => a.group - b.group || a.order - b.order || b.emp - a.emp);
  const stale = careers.filter(c => research[c.id])
    .sort((a, b) => String(research[a.id].checked).localeCompare(String(research[b.id].checked)));
  const pick = [...fresh, ...stale].slice(0, n).map(c => ({
    id: c.id, name: c.n, soc: c.soc, file: c.hand ? "careers.js" : "careers-bls.js",
    lastChecked: research[c.id] ? research[c.id].checked : null,
  }));
  console.log(JSON.stringify(pick, null, 1));
} else if (cmd === "check") {
  const sourceOnly = process.argv.includes("--source-only");
  const problems = [];
  const today = new Date().toISOString().slice(0, 10);
  const TEXT = ["pay", "growth", "sentiment", "path", "notes"];
  for (const [id, r] of Object.entries(research)) {
    const at = `${id}:`;
    if (!byId[id]) problems.push(`${at} no career has this id (hand-tuned ids are used for careers that cover a BLS job)`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.checked || "") || r.checked > today) problems.push(`${at} "checked" must be a YYYY-MM-DD date, not in the future`);
    for (const k of TEXT) if (typeof r[k] !== "string" || r[k].trim().length < 20) problems.push(`${at} "${k}" is missing or too short`);
    for (const k of TEXT) if (typeof r[k] === "string" && r[k].length > 700) problems.push(`${at} "${k}" is over 700 characters; tighten it`);
    if (!r.ai || !["Low", "Low–Medium", "Medium", "Medium–High", "High"].includes(r.ai.rating)) problems.push(`${at} ai.rating must be Low, Low–Medium, Medium, Medium–High, or High (en dash)`);
    if (!r.ai || typeof r.ai.text !== "string" || r.ai.text.trim().length < 20) problems.push(`${at} ai.text is missing or too short`);
    if (!Array.isArray(r.sources) || r.sources.length < 3) problems.push(`${at} needs at least 3 sources`);
    else r.sources.forEach((s, i) => {
      if (!Array.isArray(s) || typeof s[0] !== "string" || !/^https:\/\//.test(s[1] || "")) problems.push(`${at} source ${i + 1} must be ["Title", "https://..."]`);
    });
    const extra = Object.keys(r).filter(k => ![...TEXT, "ai", "sources", "checked"].includes(k));
    if (extra.length) problems.push(`${at} unknown field(s): ${extra.join(", ")}`);
  }
  /* research/ is what the app actually fetches, so it has to match the source. Skipped by
     --source-only, which the Action uses before it splits: there the answer is never useful.
     Before a split it is "out of step" by definition -- that is why the Action is running --
     and after one it matches by construction, so it can never catch anything either way.
     What the Action does need is the validation above, before `split` meets a bad record and
     dies on a stack trace instead of the problem list. */
  const dir = path.join(ROOT, "research");
  if (sourceOnly) { /* nothing to compare */ }
  else if (!fs.existsSync(dir)) problems.push(`research/ is missing; run: node tools/research.mjs split`);
  else {
    const onDisk = new Set(fs.readdirSync(dir));
    const out = [];
    for (const [id, r] of Object.entries(research)) {
      const at = path.join(dir, id + ".json");
      if (!onDisk.has(id + ".json")) out.push(id);
      else if (fs.readFileSync(at, "utf8") !== JSON.stringify(r)) out.push(id);
    }
    const extra = [...onDisk].filter(f => f !== "index.json" && !research[f.replace(/\.json$/, "")]);
    if (out.length || extra.length || !onDisk.has("index.json"))
      problems.push(`research/ is out of step with careers-research.js (${out.length} to write, ${extra.length} to remove); run: node tools/research.mjs split`);
  }
  if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
  console.log(`careers-research.js OK: ${Object.keys(research).length} careers` + (sourceOnly ? "" : ", research/ in step"));
} else if (cmd === "split") {
  const dir = path.join(ROOT, "research");
  fs.mkdirSync(dir, { recursive: true });
  const index = {};
  const wanted = new Set(["index.json"]);
  for (const [id, r] of Object.entries(research)) {
    index[id] = [r.ai.rating, r.checked];
    const file = id + ".json";
    wanted.add(file);
    const body = JSON.stringify(r);
    const at = path.join(dir, file);
    // Only rewrite what changed, so a split after one new career makes a one-file diff.
    if (!fs.existsSync(at) || fs.readFileSync(at, "utf8") !== body) fs.writeFileSync(at, body);
  }
  fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(index));
  const stale = fs.readdirSync(dir).filter(f => !wanted.has(f));
  stale.forEach(f => fs.unlinkSync(path.join(dir, f)));
  console.log(`research/: ${Object.keys(index).length} careers` + (stale.length ? `, removed ${stale.length} no longer in careers-research.js` : ""));
} else if (cmd === "status") {
  const done = careers.filter(c => research[c.id]);
  const dates = done.map(c => research[c.id].checked).sort();
  console.log(`${done.length} of ${careers.length} careers researched` + (dates.length ? `; oldest check ${dates[0]}, newest ${dates[dates.length - 1]}` : ""));
} else {
  console.error("usage: node tools/research.mjs next [N] | check [--source-only] | split | status");
  process.exit(2);
}
