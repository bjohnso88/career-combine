---
title: Checking a question or scoring change
type: operation
created: 2026-12-14
updated: 2026-12-17
sources:
  - code: tools/calibrate.py
  - code: tools/personas.py
  - code: tools/check-directions.mjs
  - code: tools/check-skills.mjs
  - code: index.html
  - code: .github/workflows/check-scoring.yml
verified_at: e56b1ad
---

# Checking a question or scoring change

Run all four after any change to the question arrays, the scoring or the resume skill
patterns in [[assessment-questions]] — the first two before and after, and compare.

`.github/workflows/check-scoring.yml` also runs all four on a pull request that touches
`index.html`, the career data, `research/` or the tools themselves. Three of them gate the
pull request; `tools/calibrate.py` cannot, because it has no pass mark (see
[Reading a calibration run](#reading-a-calibration-run)), so it runs for the record and
its output goes to the job summary — compare it against the same step on an earlier run.

> ⚠️ The `pull_request` trigger cannot see a commit the data build makes: a push with
> `github.token` starts no workflows, so a monthly `careers-bls.js` rebuild lands with no
> run against it. `build-careers.yml` dispatches this workflow itself to cover that
> ([[careers-data-build]]); a dispatched run gates nothing, so read it before merging a
> data refresh.

> ⚠️ `tools/personas.py` exits non-zero when a persona misses, so it can gate a pull request.
> It used to print `MISS` and exit 0, which is why a scoring regression could reach
> `main` with a green tick. Keep any new check the same way round: if it has a real
> pass/fail, make the exit code carry it, because the workflow reads nothing else.

All three need Python Playwright and the pre-installed Chromium
(`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`); the Python `playwright` package version
must match the installed browser build. Both serve the repository over a local HTTP
server on a random port and load the page from it.

> ⚠️ Serving over HTTP is load-bearing, not tidiness. The page fetches
> `research/index.json` and `research/<id>.json`, and `fetch()` fails outright from a
> `file://` page. Point either tool at a `file://` URL and it still passes — it just
> silently scores with no research at all, so every AI-exposure term drops out. Both
> tools wait for `RESEARCH_INDEX !== null` before answering anything.

> ⚠️ The Python `playwright` package is pinned to the version matching the container's
> browser build (1.63.0 against build 1243). A bare `pip install playwright` pulls a
> newer one that looks for a browser directory that is not there, and the error names a
> missing `chromium_headless_shell-<n>` rather than the mismatch. This is about the dev
> container's **pre-installed** browsers. CI installs both the package and its browser
> together and so pins neither on purpose: pinning the package there without pinning the
> browser download is what would reintroduce the mismatch.

> ⚠️ Both Python tools call
> `os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/opt/pw-browsers")`, so anywhere
> that is not the dev container has to set that variable or they look in a path that does
> not exist. The workflow sets it for the whole job, which is also how the Python and Node
> packages end up sharing one browser directory.

> ⚠️ `check-directions.mjs` loads Playwright through `createRequire`, the way
> `tools/build-careers.mjs` loads `xlsx`, because `NODE_PATH` does not apply to ESM
> imports — a plain `import ... from "playwright"` fails with `ERR_MODULE_NOT_FOUND`
> however `NODE_PATH` is set. Playwright is deliberately **not** in `tools/package.json`:
> the `build-careers` workflow ([[careers-data-build]]) runs `npm ci` there and would
> download a browser driver on every data build. `tools/make-og.mjs` has the plain import and the same limitation.
> `.github/workflows/check-scoring.yml` therefore installs it with `npm install --no-save` inside `tools/`,
> which is where `createRequire` resolves from and leaves `tools/package.json` untouched.

- `python3 tools/calibrate.py index.html 5 --verbose` — answers every question as an
  ideal fit for each career, then reports where that career ranks. `--verbose` also
  writes `tools/.calibrate-ranks.json` so two runs can be diffed.
- `python3 tools/personas.py` — 21 realistic people, checks that a sensible career lands
  in each one's **top 3**, counting a career folded into a family card as the card it is
  folded into. A persona may also assert `no_flag`, a "Watch out for" line that must not
  appear. Each line prints the top-10 fit spread.

> ⚠️ A persona answers only the sliders listed in its `sl` dict; one left out is **unanswered**,
> not defaulted. That is how a persona exercises a skipped question — `Early-career IT help
> desk` omits `s_travel` on purpose — so adding a slider to `sl` to "complete" a persona
> silently removes the case it was written for.
> ⚠️ **Career ratings are checked by two personas and nothing else.** Calibration never rates
> and `check-directions.mjs` never reaches the rate page. `IT help desk, rates in-field` and
> `Nurse type, rates against field` carry a `rate` dict (career *name* → `y`/`m`/`n`, resolved
> to ids in the page so a renamed career fails loudly). A rated persona is also scored with its
> ratings removed, and fails if any career moves more than `RATE_MAX_MOVE` (15), if a Like moves
> its own career less than `RATE_MIN_LIKE` or a Not-for-me less than `RATE_MIN_NO` (both
> allowing for a career pinned at 100 or 0), or if a Like moves no career besides the rated ones.
> The last one matters: `expect_why: "Because you liked"` alone passed with spill switched off,
> because the line was still written for careers whose score never moved. Each rated persona
> prints its moves and, with `--verbose`, the shortlist it would have been shown.

> ⚠️ The against-field persona is the cap test: its ratings like two office careers and turn
> down nursing, and its `expect` is still the care careers. If raising a rating weight passes the
> in-field persona but makes this one miss, the rating is burying the work-style match.

- `NODE_PATH=/opt/node-tools/node_modules node tools/check-directions.mjs` — walks every
  field's `FIELDQ` section, checks that each direction can be made to win and that every
  `{token}` resolves in every field, and exits non-zero if not. Covers what calibration
  structurally cannot; see [[assessment-questions]].
- `NODE_PATH=/opt/node-tools/node_modules node tools/check-skills.mjs` — runs the page's own
  `detectSkills` on invented resume lines and exits non-zero if a known false match comes back
  (Teaching from "staff and students", Events from "ticketing system", Lab work from "computer
  lab", Events from "security events", Device admin from "cleaned windows") or a real one stops
  matching. On `main` before `e56b1ad` it failed 5 of its first 11 lines.

> ⚠️ Every "must not match" line in `check-skills.mjs` has a "must match" twin. Without it the
> cheapest fix for a false match is deleting the pattern, and the check would pass on a
> detector that finds nothing. Add new cases in pairs, and only invented text: the repository
> is public.

> ⚠️ Neither calibration nor the personas give a resume, so **neither can see a skill-pattern
> change**: both were identical to the digit before and after `e56b1ad`. `check-skills.mjs` is
> the only tool that covers `SK`.

## Reading a calibration run

Fit is a rounded percentage and whole families of careers ask the same things of a
person, so they tie in large blocks. Rank is therefore not a measurement. Each career is
reported with `fit`, `gap` (how many points behind the best fit in that run) and `band`
(how many **distinct** fit scores beat it, plus one; band 1 is tied for the best score).
Band and gap are stable under ties. Rank is still printed so older runs compare.

> ⚠️ Judge a change on `band` and `gap`, never on rank. Paving Equipment Operators sat
> at fit 96 against a top of 97 with 112 careers at or above it, and read as rank 45 —
> a one-point move across one tie cluster, reported as a 38-place regression. In a
> healthy run the median band is 1 and the median gap is 0, and the furthest career off
> the lead is a handful of points: a rank table of the same run looks alarming.

> ⚠️ `--verbose` writes `tools/.calibrate-ranks.json` keyed by career name, but the value
> is an object (`band`, `gap`, `fit`, `rank`, `tied`), not the bare rank it used to be.
> A script that diffs two runs by reading the value as a number silently compares
> objects and reports everything as changed.

> ⚠️ **Calibration never picks more than three subjects** (`tools/calibrate.py:53` takes the
> career's top three tags at `.6` or above), so the subject-breadth shrink in
> [[assessment-questions]] never engages in a calibration run and cannot be measured by one.
> The personas are again the only tool that sees it.

> ⚠️ **Calibration is blind to trait trust, by construction.** It answers every question, so
> every trait scores trust 1.00 and the damping in [[assessment-questions]] changes nothing it
> measures. A change to how thinly answered traits are treated that reports "0 careers changed"
> has been checked only for side effects; the personas, which skip questions the way people do,
> are the only tool that sees it. Conversely, a calibration run that *does* move after such a
> change means the trust maths is leaking into fully answered profiles — treat that as the bug,
> not as the measurement.

> ⚠️ Calibration answers the job-security slider `s_secure` at 0, on purpose. Outlook is
> a property of the occupation (BLS growth, openings, AI exposure), not of the fit
> between a person and it, so an ideal respondent who wants security correctly pushes
> declining occupations down and the run reads as a regression. The personas cover the
> outlook path instead. Leaving it at the default costs about three generated ranks.

> ⚠️ Calibration picks a `TF` answer by which side is closer to the career's demand
> profile, so a one-sided weight change flips which answer the ideal respondent gives.
> That makes rank effects non-monotonic in the weight: `th 1/.2` and `th .9/.25` can land
> a career 36 places apart. Sweep a couple of weightings rather than trusting one.
