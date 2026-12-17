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

## 2026-12-15 -- unreachable field directions, and a calibration metric that survives ties

Branch `claude/sharp-hypatia-69p0li`. Two findings from the question work, both about
checks that could not see what they were meant to check. Six `FIELDQ` directions were
unwinnable; calibration ranks moved tens of places on one-point fit changes. Existing
pages updated, plus a new dev tool they now point at:

- [[assessment-questions]] -- the six unwinnable directions and how they were fixed, the
  fact that neither calibration tool ever answers a `FIELDQ` question, and what happens
  to a career-fit nudge whose key matches no career
- [[calibration-checks]] -- `band` and `gap` as the columns to judge a change on, the new
  `tools/check-directions.mjs`, the changed shape of `.calibrate-ranks.json`, and why
  that tool loads Playwright through `createRequire`

## 2026-12-15 -- the career data build gets a page

Branch `claude/sharp-hypatia-69p0li`. The O*NET/OEWS pipeline was the largest uncovered
area and the one place a hand edit is silently lost, so it gets its own page rather than
an extension of an existing one:

- [[careers-data-build]] -- the stages from `tools/fetch-data.sh` to `careers-bls.js` and
  `wages/`, why the BLS files are committed by hand, the gap fill and `est` tag, the
  straight-line calibration against `careers.js` and the agreement footer it writes, the
  reviewed overrides, the pay points and BLS top-coding, and how the workflow runs

Cross-links added from [[assessment-questions]] (where the agreement footer is read) and
[[calibration-checks]] (why `tools/package.json` stays lean). Neither page's body was
re-read against the code, so their `verified_at` was left alone.

Still uncovered: the `research/` split (`tools/research.mjs`,
`.github/workflows/split-research.yml`) and the app's own rendering and results pages.

## 2026-12-14 -- saved answers from another build could brick the page

Branch `fix/saved-answers-crash`, after a repo-wide audit. A `VALUES` key the running
build does not have made three label lookups throw inside `render()`, and since the
answers were already in storage a reload threw again at startup. Fixed at the boundary
(`cleanAnswers`) rather than at the three call sites, so the invariant lives in one
place; `restore` now draws before it saves, and a saved `state.page` past the end of
`PAGES` is clamped.

- [[assessment-questions]] -- a trap on the Values section: a `VALUES` key is not a local
  edit, it meets saved answers in visitors' browsers, and what keeps that safe

Body re-read against the code for [[assessment-questions]]; [[calibration-checks]] was
read and its prose still holds (the change touches no question array, dimension or tool),
so its `verified_at` moved alone.

Still uncovered: the `research/` split (`tools/research.mjs`,
`.github/workflows/split-research.yml`) and the app's own rendering and results pages.

## 2026-12-14 -- the scoring checks now run on pull requests

Branch `ci/check-scoring`. The three tools in [[calibration-checks]] only ran when someone
remembered to type them, which is how the fix in #80 reached `main` with nothing but a
Cloudflare preview build next to it. `.github/workflows/check-scoring.yml` runs all three
on any pull request touching `index.html`, the career data, `research/` or the tools.

`tools/personas.py` printed `MISS` and exited 0, so it could not gate anything; it now exits
non-zero on a miss. `tools/calibrate.py` is left as a report, not a gate: it has no pass mark,
and this page is explicit that an absolute threshold on rank would mislead.

- [[calibration-checks]] -- the workflow and which tools gate, the `tools/personas.py` exit code,
  why neither Playwright package is pinned in CI, and that `PLAYWRIGHT_BROWSERS_PATH` must
  be set outside the dev container

## 2026-12-15 -- the results page stops drawing itself twice

Branch `fix/results-double-draw`, audit finding 3. `renderResults()` drew the page and then
called itself once `research/index.json` resolved. Since the index is started at page load
and is small, it had normally already resolved, so every first visit scored 759 careers
twice and rebuilt the DOM twice; when it landed later the visitor watched one ranking be
replaced by another. It now redraws only when the index is still missing and `P.secure` is
set, which is the only way the index can move a score at all.

- [[results-and-research]] -- new page for an area no page covered: the two research files
  and when each is fetched, the one path (`outlookOf`, weighted by `P.secure`) by which
  research reaches a score, the old double draw, and that a failed index fetch resolves to
  `{}` rather than null on purpose

Still uncovered: the question pages' own rendering, the résumé readers, and the PDF export.

## 2026-12-15 -- the state / local pay feature is gone

Branch `remove/state-local-pay`, audit finding 4. Check-in had an optional state picker
that promised that state's BLS wages. The data was never there: `source-data/bls/` holds
only the national OEWS zip, so the build wrote no `wages/` folder, `fetch("wages/TX.json")`
404'd for every visitor, and the picker's note sat at "Loading Texas wages…" forever. The
choice was to fix the message or remove the feature; the user chose to remove it for now.

Out of `index.html`: `STATES`, `LOCAL`, `loadLocalPay`, `payOf`, `localPay`, `isLocal`, the
picker and its note, the change handler, the startup refetch, the state line in the AI
summary, and the state wording in four display paths. 58 lines deleted, 8 added.

Scoring did not move, and this was checked rather than assumed: on production, with the old
code, picking Texas left `LOCAL.pay` null, `isLocal` false for all 759 careers, and
`payOf(c)` returning the identical array as `c.pay` for every one.

- [[careers-data-build]] -- the `wages/` trap rewritten: the build still reads an OEWS state
  file and still writes `wages/`, but nothing fetches it. Kept because it is the expensive
  half to rewrite. A green build is not evidence that local pay works.

Still open from the audit: no CSP (#5, now awkward -- Cloudflare injects its own inline
script into the served page), dead `state.rankDraft` and `LOCAL.tried` (#6, and `LOCAL` is
now gone so only `rankDraft` remains), `groupMean`'s dead filter (#7), validator ordering in
`.github/workflows/split-research.yml` (#8), duplicate throwaway servers (#9), career data blocking first
paint (#10), duplicated `TOPK` (#11).

## 2026-12-15 -- the wages generator is gone too

Branch `remove/wages-generator`, following `48e703e`. The build was still writing
`wages/<code>.json` for a feature the app no longer has, and `tools/fetch-data.sh` was
still hunting an OEWS state zip to write it from. 104 lines, all deletion.

Out of `tools/build-careers.mjs`: the `AREA_TITLE` state-wages reader, the `US_STATES`
table, and the whole per-state write block -- percentile output, the physician special
case, the hand-tuned pay scaling by state-to-national median ratio, its per-state index file, and the
stale-file sweep. Out of `tools/fetch-data.sh`: the state-zip download and its
same-May-release year check. `HAND` and `payPoint` stay; the national build uses them.

Kept for exactly one commit before being judged dead weight, which was the right call in
the end: keeping an expensive generator is only worth it while something reads it.

Verified without being able to run the build (no `data/oews` on this machine, as
[[careers-data-build]] records): both files parse, no reference to `stateWages`,
`US_STATES`, `wagesDir`, `state_zip`, `state_xlsx` or `got_state` survives, and the build
fails at the identical line with the identical `ENOENT data/oews` as before the deletion.
The first real exercise is the next monthly data build.

- [[careers-data-build]] -- the trap rewritten: a state zip in `source-data/bls/` is now
  ignored outright, and reviving local pay needs both halves written again, with the
  commits to recover each from. Eleven line citations in the page were re-pointed, since
  deleting 83 lines moved every stage of the pipeline table.

## 2026-12-15 -- data rebuilds now get the scoring checks

Branch `ci/check-data-rebuilds`. Found while merging `ebe3da3`: the monthly data build's
own commits were never checked. A push made with `github.token` starts no workflows --
GitHub stops a run from triggering itself -- so `careers-bls.js` rebuilds were landing with
no run against them, and the pull request the build opens on `main` got none either, even
though `careers-bls.js` is in the check workflow's paths. `ebe3da3` is the example: an O*NET
db_31_1 rebuild of 19 careers reached `main` unchecked, inside an unrelated pull request,
because the bot had committed to that branch after the description was written.

`.github/workflows/build-careers.yml` now records which branch it pushed to and dispatches
`.github/workflows/check-scoring.yml` against it, with `actions: write` added. A dispatched
run shows under Actions and gates nothing, so a bad refresh is still mergeable -- it just
stops being silent. A required check would need a personal access token in place of
`github.token`, which is a new secret and was not worth it.

Also dropped the `wages/` staging from the commit step, dead since `45192b8`.

Checked after the fact that `main` was sound: `check-scoring` dispatched on `main` gave
18/18 personas, 127 directions, and calibration identical to the pre-rebuild baseline
(hand-tuned band 1: 44, band<=3: 46; generated band 1: 24, band<=3: 37). The db_31_1 change
was skill-tag reshuffles, no pay or trait movement.

- [[careers-data-build]] -- the `github.token` trap, and a note on re-reading a pull
  request's commit list just before merging
- [[calibration-checks]] -- what the `pull_request` trigger cannot see

## 2026-12-15 -- careers-research.js is validated before it is split

Branch `fix/research-check-order`, audit finding 8. The finding was overstated when I wrote
it: I said a malformed source got committed and then flagged. It did not. Workflow steps are
fail-fast, so a failing `check` always stopped the job before the commit step.

What the old order actually cost was the error message. `split` runs first and reads
`r.ai.rating`, so a record with no `ai` block killed it with
`TypeError: Cannot read properties of null (reading 'rating')` and a stack trace, where
`check` would have listed every problem in the file.

The obvious fix is wrong. `check` also compares `research/` against the source, and that is
out of step by definition at the moment this Action runs -- which is why it is running. A
plain reorder fails on exactly the case the Action exists to handle. `check` therefore takes
`--source-only`, and the workflow is `check --source-only`, `split`, commit, with no check
after the split (there the comparison matches by construction).

Verified by breaking one record's `ai` block: the bad source exits 1 with the problem list;
a good source passes with and without the flag; with `research/se.json` removed the full
check exits 1 while `--source-only` exits 0, so `split` still runs; and `split` then rewrote
that file byte-identically. `careers-research.js` was restored from a backup and its SHA
re-checked afterwards.

- [[results-and-research]] -- two traps: why `check` cannot simply be moved above `split`,
  and that the ordering is about diagnosis rather than safety

## 2026-12-17 — Trait trust, resume-match coverage, PDF overlap

Three of four scoring/layout defects fixed on `claude/quirky-pascal-av9qmk` (PR #87).

- Every work-style trait now carries `P.trust`, the share of its own evidence that arrived.
  Thinly answered traits are pulled toward the middle, weigh less in the work-style penalty,
  and raise no flag or reason. Travel was the motivating case: two real sources, so skipping
  the slider let one scenario answer set it to 0 or 1.
- `skillFit` is now coverage of a career's skill weight, with generic skills discounted,
  instead of 100% for any three hits.
- PDF: html2canvas paints collapsed `<details>` bodies, which put the "Deeper look" text over
  the match-score line. Fixed by opening it for the capture and giving the wrapper a class.
- New persona `Early-career IT help desk`, which skips the travel slider.
- Checks: personas 18/18 → 19/19, check-directions ok both times, calibrate.py identical to
  the digit (it answers everything, so trust is 1 everywhere — that was the intended result).

Pages updated: [[assessment-questions]], [[calibration-checks]], [[results-and-research]].
Then the fourth: subject picks lifting far-field careers. Of four simulated variants, the one
chosen pulls the whole subject score toward `SUBJ_NONE` past `SUBJ_SHARP` picks. Detectives and
Criminal Investigators leaves the IT help-desk persona's top ten, Business Systems Analyst rises
#9 to #5, and the one-to-three-pick personas are unchanged to the digit. Calibration is again
identical, because it never picks more than three subjects.

## 2026-12-17 — Career ratings

New "Rate jobs" section on `claude/sweet-ritchie-bgatel`, before "In your own words": a
shortlist of the top 12 careers plus 6 from outside the person's lane, each rated Like / Maybe /
Not for me. Ratings go through `P.boost` and its existing clamp; a Like spills onto careers with
the same subjects and a similar interest code with a "Because you liked X" line.

- Checks: personas 19/19 → 21/21 (two new rated personas; the 19 unrated ones identical to the
  digit), calibrate.py byte-identical including `.calibrate-ranks.json`, check-directions ok both
  times. Rated personas: Business Systems Analyst 75→87 and Implementation Consultant 79→91 on a
  Like, Detectives 75→67 on Not for me and out of the top ten; for the nurse, Registered Nurse
  89→82 and two liked office careers +13 each while care careers keep the top 3. Largest single
  move 13 points.
- Mutation-tested the persona checks: zeroing the rating weights and switching off spill both
  fail; the spill case only after adding the "a Like moved no other career" check.

Pages updated: [[assessment-questions]], [[calibration-checks]]; [[results-and-research]]
re-read, `verified_at` moved.

## 2026-12-17 — Resume skill false matches and Check-in copy

On `claude/focused-archimedes-w7tn4x`. Single words in `SK` awarded skills to unrelated resumes:
an IT help-desk line about "staff and students", a "ticketing system" and "classroom technology"
came back as Teaching and Events. Replaced with specific phrases for teaching, events, lab,
risk and troubleshooting; no id renamed. Other single words that could be argued either way were
listed rather than changed. The Check-in heading now says the resume unlocks stepping-stone jobs
and only nudges the ranking, since resume skills are about 6% of the score.

- New `tools/check-skills.mjs`, in the check-scoring workflow: 5 of 11 lines fail on `main`, all
  pass after.
- Checks: personas 21/21 and calibrate.py identical before and after (neither gives a resume),
  check-directions ok.

Pages updated: [[assessment-questions]], [[calibration-checks]]; [[results-and-research]]
re-read, `verified_at` moved.

Follow-up, same day: `event*` and `windows` tightened as well, at the maintainer's request. Bare
`event*` matched "security events" and the SIEM expansion; bare `windows` matched "cleaned
windows". Both are now phrase lists, with the common real phrasings ("coordinated events",
"events a year", "Windows support", "deployed Windows") added back after a probe. check-skills
grew to 17 lines; personas 21/21 and calibrate.py still identical to `main`.
