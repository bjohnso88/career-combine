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
