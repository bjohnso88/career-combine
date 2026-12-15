---
title: Checking a question or scoring change
type: operation
created: 2026-12-14
updated: 2026-12-15
sources:
  - code: tools/calibrate.py
  - code: tools/personas.py
  - code: index.html
verified_at: 1b9a7e6
---

# Checking a question or scoring change

Run both after any change to the question arrays or the scoring in
[[assessment-questions]], before and after, and compare.

Both tools need Python Playwright and the pre-installed Chromium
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
> missing `chromium_headless_shell-<n>` rather than the mismatch.

- `python3 tools/calibrate.py index.html 5 --verbose` — answers every question as an
  ideal fit for each career, then reports where that career ranks. `--verbose` also
  writes `tools/.calibrate-ranks.json` so two runs can be diffed.
- `python3 tools/personas.py` — 18 realistic people, checks that a sensible career lands
  in each one's **top 3**, counting a career folded into a family card as the card it is
  folded into. A persona may also assert `no_flag`, a "Watch out for" line that must not
  appear. Each line prints the top-10 fit spread.

> ⚠️ Read calibration's **aggregate** columns, not a single career's rank. Careers tie on
> fit in large blocks — most construction and production occupations score within a point
> of each other — so a one-point fit change moves a career tens of places and tells you
> almost nothing. Paving Equipment Operators sat at fit 96 against a top of 97 with 112
> careers at or above it; it read as rank 45. Check the fit scores before believing a
> rank swing.

> ⚠️ Calibration answers the job-security slider `s_secure` at 0, on purpose. Outlook is
> a property of the occupation (BLS growth, openings, AI exposure), not of the fit
> between a person and it, so an ideal respondent who wants security correctly pushes
> declining occupations down and the run reads as a regression. The personas cover the
> outlook path instead. Leaving it at the default costs about three generated ranks.

> ⚠️ Calibration picks a `TF` answer by which side is closer to the career's demand
> profile, so a one-sided weight change flips which answer the ideal respondent gives.
> That makes rank effects non-monotonic in the weight: `th 1/.2` and `th .9/.25` can land
> a career 36 places apart. Sweep a couple of weightings rather than trusting one.
