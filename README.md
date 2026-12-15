# Career Combine

**Live at [careercombine.bixjohnson.com](https://careercombine.bixjohnson.com)** ·
write-up at [bixjohnson.com/projects/career-combine](https://bixjohnson.com/projects/career-combine)

A free, private career assessment that runs entirely in the browser. You drop in
your resume and answer a few rounds of questions about what you enjoy and how you
like to work. You get back a scouting report: about 760 careers (every U.S. occupation with national wage data) ranked by fit, the reasons
behind each one, red flags, and stepping-stone jobs you could land now.

It's built like a sports combine. Instead of drafting on vibes, you run the
drills and the results come from your answers.

## What it covers

| Section | Questions | What it measures |
| --- | --- | --- |
| Check-in | Resume + basics | Skills found on your resume, experience, education, the field you work in, and optionally the state whose pay you want to see |
| Interests | 30 activities, each rated twice | How much you'd **enjoy** each kind of work and how **good** you are at it now (Holland RIASEC) |
| What you'd work with | Pick any of 22 | Subjects you'd enjoy working with (animals, food, machines, kids, money…). Only lifts careers that match |
| Personality | 30 statements | Big Five traits, using public-domain IPIP items |
| Values | Ranking of 9 + 3 sliders | What matters most, how much job security matters, and your pay floor and 5-year pay target (both shown with a rough hourly equivalent) |
| Work style | 7 sliders | Travel, coding, commission, hours, remote vs. on-site, people time, more school (up to a graduate degree) |
| True/false | 13 | Quick gut calls on work preferences |
| This or that | 6 | Forced choices between two kinds of work |
| Scenarios | 11 | What you'd actually do in real work situations, worded for your field |
| Your path | 7 | Where you are now, why you're looking, what's in the way, and how long you could take a pay cut |
| Your field | 4–6 | Questions only for your field, like law school and practice areas for legal, or shifts and patient care for healthcare. 19 fields have their own section; "Something else" lets people type their field and uses the general questions |
| Your words | 8 open-ended | Not scored. These go into the AI summary |

Interests stay broad on purpose and cover every kind of work, not just your
current field. Rating things outside your world is how the tool rules careers out.

## What you get

- **Best-fit careers:** every career is scored, and the top 10 are shown in detail with
  reasons, red flags, pay ranges, ease of entry, typical education, AI exposure,
  job titles to search for, a first move, and official BLS numbers (median pay,
  pay range, how many people do the job, projected growth) with links.
- **Look up any career:** a search box shows where any job lands for you, even
  if it isn't in your top 10. It handles plurals and everyday words for jobs
  ("cop", "programmer", "trucker", "shrink"), so you don't have to know the
  official title.
- **One card per family:** when several BLS variants of the same occupation
  (Cooks, Special Education Teachers) would fill the top 10, they're folded into
  one card that lists the variants, so you see ten different ideas rather than
  the same job five times. Search still finds every variant.
- **A warning when it's close:** if the top ten are within a few points of each
  other, the page says so, because at that spread the order isn't meaningful.
- **Within your field:** if you picked a field, which corner of it suits you
  (for example family law vs. corporate vs. legal ops).
- **Your profile:** interest code, Big Five, an "enjoy vs. good at" breakdown,
  work-style meters, and your values.
- **Stepping-stone jobs:** roles you could likely get hired for soon with skills
  already on your resume, and where each one leads.
- **AI coach summary:** a copy-paste prompt with every answer, your resume, and
  instructions, for Claude, ChatGPT, or any AI assistant to go deeper.

## Privacy

Nothing leaves the browser. There's no server, account, or tracking. The resume
is read on the visitor's device, and answers are saved in that browser's
`localStorage` so people can stop and come back. A backup/restore option on the
start page moves answers between devices.

Fonts are served from this site, so **loading the page makes no third-party
request at all**. The woff2 files are in `fonts/` (Barlow and IBM Plex, both SIL
Open Font License 1.1, licenses alongside them), taken from the `@fontsource`
packages and subset to Latin. There are no Google Fonts preconnects and no
Google requests.

Four libraries are still loaded from jsDelivr, but only at the moment they're
needed and never on a first page load: [pdf.js](https://github.com/mozilla/pdf.js)
and [mammoth](https://github.com/mwilliamson/mammoth.js) when someone uploads a
PDF or Word resume, and [jsPDF](https://github.com/parallax/jsPDF) and
[html2canvas](https://github.com/niklasvh/html2canvas) when someone clicks
Download PDF. Each is pinned to a version *and* to a subresource-integrity
hash with `crossorigin="anonymous"`, so a file that doesn't match the hash is
refused by the browser instead of run, and no cookies go with the request. Run
`bash tools/sri.sh` to regenerate the hashes after bumping a version. All of
them run in the browser; nothing about the visitor is sent anywhere.

The one remaining unhashed file is pdf.js's worker, which pdf.js fetches itself
rather than through a `<script>` tag, so it can't carry an integrity attribute.
It's pinned to the same version as pdf.js.

The link preview image (`og.png`) is a fixed card built from
`tools/og-image.html`; it never contains anything about a visitor. Rebuild it
with `node tools/make-og.mjs` (needs Playwright installed).

## Files

| File | What it is |
| --- | --- |
| `index.html` | The app: page, styles, questions, scoring, and results |
| `careers.js` | The 46 hand-tuned careers. Edit these by hand |
| `careers-bls.js` | Every other U.S. occupation, generated from BLS and O*NET data. Don't edit by hand; rebuild it (see [Career data](#career-data)) |
| `careers-research.js` | A deeper look at each career (pay right now, outlook, AI impact, what people in the job say, how people get there), with sources and a "last checked" date. Added about 20 careers a week (see [Career research](#career-research)). The source file; the app never loads it |
| `research/` | What the browser actually fetches: `index.json` (AI rating and check date per career, about 26 KB) and one small file per career, generated from `careers-research.js` |
| `fonts/` | The three fonts, served from this site instead of Google (see [Privacy](#privacy)) |
| `og.png` | The link preview image, built from `tools/og-image.html` |
| `tools/` | The script that builds `careers-bls.js` and its download helper. Not published |
| `source-data/bls/` | The BLS files the build uses (see [Career data](#career-data)). Not published |
| `wages/` | Pay by state, one small file per state, generated from the OEWS state file. Fetched only when someone picks a state (see [Local pay](#local-pay)) |
| `.github/workflows/build-careers.yml` | The GitHub Action that rebuilds `careers-bls.js` on GitHub's servers |
| `wrangler.jsonc` | Tells Cloudflare the app's name and to serve this folder as static files (no server code) |
| `.assetsignore` | Keeps `.git`, this README, the build tools, and the config files from being published with the app |
| `README.md` | This file |

## Making changes

There's no build step for the app itself and nothing to install.

1. **Edit `index.html` or `careers.js`.** See [Editing it](#editing-it) for where
   each question set and the career list live.
2. **Check it locally:** open `index.html` in a browser and click through. Try a
   phone-sized window too.
3. **Push to `main`.** Cloudflare rebuilds automatically, and
   careercombine.bixjohnson.com updates in a minute or two. Branches and pull
   requests get their own preview link instead of changing the live app.

To check that Cloudflare will accept the files before pushing, run
`npx wrangler deploy --dry-run` in this folder.

The app is fully separate from the main website. It has its own styles, and it
links to bixjohnson.com only in its header and footer, so changes to the website
never break it.

## How scoring works

Every answer adds evidence to 17 work-style traits: coding, travel, selling,
people time, leading, independence, variety, pressure, data, hands-on work,
commission pay, long hours, on-site work, writing, presenting, building your own
thing, and purpose. Each career has a demand level on the same traits.

A career's fit score blends:

- **Interest match (about a third):** your RIASEC profile against the career's
  three-letter code.
- **Work-style match (about half):** the gap between what you want and what the
  job demands. Gaps count more when a job demands *more* of something you want to
  avoid (coding, selling, commission, travel, hours) than when it offers less.
- **Subject match:** careers tagged with the subjects you picked (animals, food,
  machines, kids, money…) get a real lift. Careers with no subject tags are
  treated as neutral rather than penalized.
- **Pay match:** typical pay against your floor and 5-year target, weighted by
  how high you ranked pay. If you picked a state, that state's pay is used.
- **Outlook:** projected growth, annual openings per worker, and AI exposure,
  scaled by how much you said job security matters. With the security slider at
  zero it has no effect at all.
- **Smaller boosts:** abilities you rated high, skills on your resume, and your
  field-question answers.

Dealbreakers subtract points and show up as "Watch out for" flags, for example
heavy selling when you said you'd avoid it, or a degree you said you won't get.

**Weak data counts for less.** The build measures how well each generated trait
agrees with the 46 hand-tuned careers and writes the correlations into
`careers-bls.js`. For a generated career, any trait below r=0.3 is scaled down in
proportion, and traits with no agreement at all (long hours, at r=0.01) barely
count and never raise a flag on their own. Hand-tuned careers use every trait at
full weight.

**Nothing is presumed.** Only real answers count:

- Unanswered questions add nothing. They aren't filled in with a "middle" answer.
- Pay only matters once you've set your pay numbers.
- Picking a field doesn't push careers up or down by itself. Your answers to the
  field questions do, and they count extra because they're things you said directly
  (like "I'd rather avoid blood completely").
- No ranking is shown until you've answered at least 20 questions, including some
  interests or work-style questions.
- Early scores are pulled toward the middle and grow to full strength as you
  answer more, so a handful of answers can't look like a sure thing. This changes
  the numbers, not the order.

**Live matches.** Once there's enough to go on, a bar at the bottom of every
question page shows your current top matches. It updates after each answer, with
arrows when a career moves up or down. Tap **Top 5** to expand it.

## Editing it

Everything lives in the `<script>` section of `index.html`, organized as plain
data you can edit without touching the logic.

| To change… | Edit |
| --- | --- |
| Interest activities | `RI` |
| Personality items | `B5` (keep the IPIP wording) |
| Values, sliders | `VALUES`, `SLIDERS` |
| True/false, this-or-that | `TF`, `AB` |
| Scenarios | `SJT` (uses `{tokens}` filled in per field) |
| Field wording for scenarios, and the order of the field picker | `FIELDS`, `FIELD_ORDER` |
| Field-specific questions and directions | `FIELDQ` |
| Career-path questions | `PATHQ` |
| Open-ended questions | `OPEN` |
| Hand-tuned careers | `CAREERS_HAND` in `careers.js` |
| All other careers | `careers-bls.js` (generated; see below) |
| Stepping-stone jobs | `STEPS` |
| Skills detected from a resume | `SK` |
| How much each trait matters | `SPEC` |

Answer options carry their scoring inline. In `["Love it — run with it",{au:1,v:.9}]`,
picking that answer is evidence for high independence (`au`) and high variety (`v`).
The trait keys are listed at the top of the script.

**Adding or hand-tuning a career:** copy an entry in `careers.js`, then set its
RIASEC code (`r`), pay (entry, about year 4, senior, in $k), demand levels (`d`),
education level (`edu`: 0 none, 1 certificate, 2 bachelor's, 3 graduate), core
skills (`sk`), and the text fields. Add `soc` with the BLS occupation codes it
covers (for example `["15-1252"]` for software developers). The generated entry
for that code is then folded into yours: your profile is used for scoring and
the card shows the official BLS numbers.

## Career data

Besides the 46 hand-tuned careers, the app includes every occupation the Bureau
of Labor Statistics publishes national wages for, about 710 more after overlaps (catch-all "All Other" groups are left out). They live in
`careers-bls.js`, which `tools/build-careers.mjs` builds from three public sources:

- **BLS Occupational Employment and Wage Statistics (OEWS):** pay percentiles and
  how many people do each job. Pay is `[entry, ~year 4, senior]` = average of the
  10th/25th percentiles, the median, and average of the 75th/90th percentiles.
- **BLS Employment Projections:** 10-year growth, yearly openings, and typical
  education and experience needed to start.
- **O\*NET 31.0** (U.S. Department of Labor): interest scores and ratings of what
  each job involves. These become the RIASEC code and the 17 demand levels. Each
  trait is then scaled with a straight-line fit against the hand-tuned careers
  that cover the same job, so both kinds of career score on the same scale.
  Travel and commission pay have no O\*NET measure and use rules by job family.
  Jobs with thin O\*NET data borrow from similar jobs and are marked on their card.

Generated careers also keep their full O\*NET interest profile (`ri`, six scores), so two
careers with the same three-letter code can still be told apart, and subject areas (`sub`)
for the "What you'd work with" question, from O\*NET knowledge areas plus job-family rules for
animals, food, kids, nature, sports, and electrical work. Hand-tuned careers set `sub` by hand.

**Checking calibration.** `python3 tools/calibrate.py` answers every question the way an
ideal fit for each career would, then reports where that career lands (needs Python
Playwright). A well-calibrated build puts nearly every career in its own top 10. Add
`--verbose` to list every sampled career with its rank and write `tools/.calibrate-ranks.json`,
so two runs can be diffed after a scoring change.

**Checking realistic people.** `python3 tools/personas.py` answers the whole assessment the way
18 realistic people would (a nurse type, a salesperson, an animal lover, a part-time seeker, a
10-year career changer, an undecided new grad, and so on), not tailored to any career, and checks
that a sensible career lands in each person's **top 3** — the cards they actually read — counting
the variants folded into a card. It also prints each person's top-10 spread, so a scoring change
that flattens the results shows up. Add `--verbose` to see the "Why it fits" reasons. Both tools
serve the folder over HTTP, because the app fetches `research/` and `wages/`. Run both after
changing scoring or questions.

**Reviewed overrides.** A few generated careers have a value that career research showed is
off (for example, pay for jobs where most workers are self-employed, which BLS wage surveys
leave out). These live in the `OVERRIDES` list near the end of `tools/build-careers.mjs`, each
with its reason, and are applied after the computed values so the monthly rebuild keeps them.

`tools/build-report.md` lists how well each trait agrees with the hand-tuned
careers, which occupations were skipped and why, and a spot check of the results.

**Rebuilding it.** The GitHub Action in `.github/workflows/build-careers.yml` does
this on GitHub's servers. It downloads the newest O\*NET release, rebuilds
`careers-bls.js`, and saves the exact source files it used to the `career-data`
branch. It runs:

- **On the 1st of each month**, to pick up new O\*NET releases.
- **When `tools/` or `source-data/` changes** on any branch.
- **By hand**, from the repo's **Actions** tab → **Build career data** → **Run workflow**.

It never changes `main` (the live app) directly. On `main`, a changed result goes
to a new `data-refresh/<date>` branch with a pull request to review and merge. On
any other branch, it commits the rebuilt file to that branch.

bls.gov blocks downloads from cloud servers, so the BLS files are added by
hand to `source-data/bls/` once a year: the OEWS national zip (wages, released
each spring), `occupation.xlsx` (projections, released each fall), and
optionally the OEWS state zip for [local pay](#local-pay). Links are in
`source-data/bls/README.md`.

To build on your own computer instead: `bash tools/fetch-data.sh`, then
`cd tools && npm ci && cd ..`, then `node tools/build-careers.mjs`.

## Local pay

National pay is the default and stays the default. On Check-in there's an optional
**"State you live in, or want to work in."** Pick one and every pay range on the page,
the median on each card, and the pay side of the scoring switch to that state's wages
from the same BLS release. Leave it alone and nothing changes. It also goes into the AI
summary either way, so an assistant knows where you are.

The state numbers come from the **OEWS state file**, the same May release as the national
one, added by hand to `source-data/bls/` (see that folder's README). From it the build
writes:

| File | Size | When it's fetched |
| --- | --- | --- |
| `wages/index.json` | <1 KB | Which states the build had data for, and the BLS year |
| `wages/<code>.json` | ~25 KB | Only once someone picks that state |

Each entry is `[entry, ~year 4, senior, p10, p25, median, p75, p90]` in thousands.
Generated careers use their state's own percentiles with the same formula as the national
numbers. Hand-tuned careers' pay is a judgment call rather than a BLS figure, so it's
scaled by the state-to-national ratio of the median for the BLS job behind it, not
replaced. Careers whose national pay is a [reviewed override](#career-data) are left out
of the state files, because the override exists where the published percentiles are wrong
for that job, and they're wrong per state too: those keep their national numbers.

**If `source-data/bls/` has no state file**, the build writes no `wages/` folder. The
state menu is still there and still feeds the AI summary, the fetch comes back empty, and
every pay number stays national. Nothing else changes.

## Career research

Research adds a "Deeper look" section to each researched career's card (collapsed by
default, with sources and a "last checked" date), replaces "AI exposure: Not rated yet"
with a researched rating, and feeds the outlook part of the score. Careers without
research just don't show the section.

**How it's stored.** `careers-research.js` is the source: one file, about 3 MB, which
the research task edits and a pull request reviews. The app never loads it (it's in
`.assetsignore`). `node tools/research.mjs split` turns it into what the browser
fetches, which is committed as `research/`:

| File | Size | When it's fetched |
| --- | --- | --- |
| `research/index.json` | ~26 KB | Once, in the background after the page is up. Holds each career's AI rating and check date, which is all the scoring needs |
| `research/<id>.json` | ~4 KB | Only for the cards on screen: the ten results, and any career someone looks up |

That took the first load from about 4 MB to about 1 MB. Scoring and the page work the
same before any of it arrives — a career with no research yet behaves exactly as it did.
The [Split career research](.github/workflows/split-research.yml) Action reruns `split`
and commits `research/` whenever `careers-research.js` changes, so the research task
doesn't have to.

A weekly Claude scheduled task researches the next 20 careers and opens a new pull
request each time (title starting "Career research:"); nothing goes live until it's
reviewed and merged. It skips careers already researched, including ones waiting in a
research pull request that isn't merged yet. If merging one research pull request causes
a conflict in another, the next run merges main into the older one to fix it. Order: the 46 hand-tuned careers first,
then tech, healthcare, and trades jobs (biggest employment first), then everything else;
once every career is done, the oldest check comes up again (about once a year).

- `node tools/research.mjs next 20` lists the next careers to research
- `node tools/research.mjs check` validates the file (fields, dates, sources) and that
  `research/` matches it
- `node tools/research.mjs split` rewrites `research/` from `careers-research.js`
- `node tools/research.mjs status` shows how many are done

Research never edits `careers-bls.js` (it's rebuilt monthly). If research shows a
generated career's profile is off, the pull request lists the proposed change instead;
hand-tuned careers in `careers.js` can be corrected directly.

## Limits

This is a self-reflection tool, not a validated psychological assessment. The
hand-tuned careers' profiles and pay are judgment calls. The generated careers
use official BLS pay and O\*NET job data, but turning that data into the app's
17 traits is an approximation, and national pay can differ a lot from local pay.
AI exposure isn't rated for the generated careers yet. Treat the top results as
a shortlist to test against real job postings and conversations, not a verdict.

## Background

Interests are modeled on Holland's RIASEC types, the framework behind the U.S.
Department of Labor's O*NET Interest Profiler. Personality items come from
Goldberg's public-domain International Personality Item Pool (IPIP). The
scenarios use the situational-judgment format.

This app includes information from [O\*NET OnLine](https://www.onetonline.org/)
and the O\*NET 31.0 Database by the U.S. Department of Labor, Employment and
Training Administration (USDOL/ETA), used under the
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. USDOL/ETA has
not approved, endorsed, or tested these modifications. O\*NET® is a trademark of
USDOL/ETA. Wage and projection data come from the U.S. Bureau of Labor Statistics.

---

Built by [Bix Johnson](https://bixjohnson.com).
