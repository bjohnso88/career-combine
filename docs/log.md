# Work log

Append-only. Newest entries at the bottom.

---

## [2026-12-14] setup | docs/ wiki scaffolded

- Categories: concepts - architecture - subsystems - decisions - reference - operations - history
- Baseline commit: `cdf5e02`
- Created: `docs/{CLAUDE,index,log}.md`, `raw/`, 4 `.claude/commands/docs-*`,
  and `.claude/scripts/docs-lint.py`

## 2026-12-14 -- started in grow mode

Scaffolded with `/project-docs-setup --lite` after a run of question and scoring fixes
(PRs #73 and #74). Two pages written, for the area that work touched:
[[assessment-questions]] and [[calibration-checks]]. Their traps are the ones those PRs actually hit -- the `{token}`
fallback hiding a wording bug, unreachable `FIELDQ` directions, the `s_school` ceiling
moving independently of the slider, and calibration ranks being dominated by ties.

Nothing else is covered yet, by design: pages get added as work reaches new areas.

## 2026-12-15 -- thirteen improvements beyond the questions (PR #75)

Branch `claude/confident-archimedes-aqxizu`. Bug fixes, better use of the BLS/O*NET data,
a faster first load, self-hosted fonts, and the assessment's first non-question scoring
terms. Both existing pages updated rather than new ones added, because the work landed in
the areas they already cover:

- [[assessment-questions]] -- the job-security slider and the position-based `SLIDERS`
  split, the new outlook and trait-trust terms, and the optional state on Check-in
- [[calibration-checks]] -- personas now assert a grouped top 3 and number 18, both tools
  serve over HTTP because the page `fetch`es its research, and the ideal respondent
  answers `s_secure` at 0 on purpose

Uncovered areas this work touched and that still have no page: the O*NET/OEWS build in
`tools/build-careers.mjs` (subject rules, trait calibration, the `wages/` writer) and the
`research/` split. Worth a page each when work next goes there.
