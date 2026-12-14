---
title: Checking a question or scoring change
type: operation
created: 2026-12-14
updated: 2026-12-14
sources:
  - code: tools/calibrate.py
  - code: tools/personas.py
  - code: index.html
verified_at: cdf5e02
---

# Checking a question or scoring change

Run both after any change to the question arrays or the scoring in
[[assessment-questions]], before and after, and compare.

Both tools need Python Playwright and the pre-installed Chromium
(`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`); the Python `playwright` package version
must match the installed browser build.

- `python3 tools/calibrate.py index.html 5 --verbose` — answers every question as an
  ideal fit for each career, then reports where that career ranks. `--verbose` also
  writes `tools/.calibrate-ranks.json` so two runs can be diffed.
- `python3 tools/personas.py` — 15 realistic people, checks sensible careers land in
  each top 10.

> ⚠️ Read calibration's **aggregate** columns, not a single career's rank. Careers tie on
> fit in large blocks — most construction and production occupations score within a point
> of each other — so a one-point fit change moves a career tens of places and tells you
> almost nothing. Paving Equipment Operators sat at fit 96 against a top of 97 with 112
> careers at or above it; it read as rank 45. Check the fit scores before believing a
> rank swing.

> ⚠️ Calibration picks a `TF` answer by which side is closer to the career's demand
> profile, so a one-sided weight change flips which answer the ideal respondent gives.
> That makes rank effects non-monotonic in the weight: `th 1/.2` and `th .9/.25` can land
> a career 36 places apart. Sweep a couple of weightings rather than trusting one.
