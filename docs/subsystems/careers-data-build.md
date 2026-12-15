---
title: The career data build
type: subsystem
created: 2026-12-15
updated: 2026-12-15
sources:
  - code: tools/build-careers.mjs
  - code: tools/fetch-data.sh
  - code: .github/workflows/build-careers.yml
  - code: source-data/bls/README.md
  - code: careers.js
verified_at: a5d8625
---

# The career data build

`tools/build-careers.mjs` turns public BLS and O*NET files into `careers-bls.js`: one
career for every U.S. occupation BLS publishes an annual wage for, carrying the same keys
as a hand-tuned career in `careers.js`, so the app scores both the same way. It also
also writes a human-readable `tools/build-report.md`. The app has no
build step; this is the only generator, and it runs monthly rather than on demand.

## Shape of the pipeline

| Stage | Where | What it does |
|---|---|---|
| Fetch | `tools/fetch-data.sh` | Downloads O*NET and BLS files into `data/` |
| Read | `tools/build-careers.mjs:36`, `:60` | Finds the header row in each sheet; tolerates O*NET's file renames |
| Reduce | `:123` | One value per SOC code per O*NET element |
| Features | `:261` | 17 raw 0-1 traits from activities, context, skills, knowledge |
| Calibrate | `:323` | Rescales each trait to agree with `careers.js` |
| Assemble | `:488` | One career object per occupation, then `OVERRIDES` (`:541`) |
| Write | `:876` | `careers-bls.js` with its agreement footer |

`careers-bls.js` is generated. Edit the generator or add an override; a hand edit is lost
at the next rebuild.

## Where the data comes from

O*NET is downloaded live: `tools/fetch-data.sh` scrapes onetcenter.org for the newest database
zip. The BLS files are **committed by hand** to `source-data/bls/`, because bls.gov blocks
downloads from cloud servers; a direct download is still attempted first in case it works.

> ⚠️ `data/` is gitignored and the fetch needs onetcenter.org and bls.gov, neither of which
> this container's proxy allows. A local rebuild is therefore impossible from a cloud
> session: `node tools/build-careers.mjs` fails on `ENOENT data/oews` and no amount of
> `npm ci` fixes it. Let the workflow build it instead (see below) and read the diff.

> ⚠️ **This build has no local pay, and an OEWS state file in `source-data/bls/` is
> ignored.** It once read one and wrote `wages/<code>.json` per state. The app side went
> first (`48e703e`), because the state file was never added and the fetch 404'd for every
> visitor; the generator followed (`45192b8`) once it was writing for nobody. Reviving
> local pay means writing both halves again: the state reader and `wages/` writer here
> (recoverable from `45192b8^`, with the physician special case and the hand-tuned
> state-to-national median scaling), and the picker and lookups in `index.html`
> (`48e703e^`). Dropping the zip in on its own does nothing at all.

## How it reaches one number per occupation

O*NET codes are SOC codes plus a suffix. `bySoc()` prefers the `.00` profile and falls
back to the mean of the detailed profiles under that code, skipping rows O*NET marks
"Recommend Suppress" or "Not Relevant" (`:141`). Gaps are then filled from the most
specific SOC prefix that has a value, trying 6 characters then 5, 4, 3 — for `29-1240`
that is `29-124`, `29-12`, `29-1`, `29-` (`:306`).

> ⚠️ A career whose fingerprint was filled from group averages 6 or more times is tagged
> `est: 1` (`:522`), and the app shows that. Deleting the tag does not make the data real;
> a career with many gaps is a group average wearing an occupation's name.

> ⚠️ Travel (`tr`), commission pay (`rp`) and "building your own thing" have no O*NET
> measure. The first two come from SOC-prefix tables (`:292`, `:296`) where the **longest
> matching prefix wins**, and `tr` defaults to 0.1, which `travelText` reads as "Rare". Add
> a specific code rather than widening a family prefix.

## Calibration against the hand-tuned careers

Every O*NET-derived trait is rescaled by a straight-line fit from its raw value to the
hand-tuned value, over the hand-tuned careers that list the same SOC code (`:357`). The
fitted slope is used only where agreement is real: at r ≤ 0.3 the build instead matches
the hand-tuned mean and spread, and the slope is clamped to 0.5-4. Traits with fewer than
8 pairs pass through unscaled. The per-trait r is written to `careers-bls.js` as the
`CAREERS_BLS_AGREEMENT` footer, which the app reads to discount noisy traits —
see [[assessment-questions]].

> ⚠️ `careers.js` is an input to this build, not just a parallel data file: editing a
> hand-tuned career's `d` moves the scale every generated career is mapped onto. The push
> trigger does not watch `careers.js`, so the change ships without a rebuild and the two
> sets drift apart until something in `tools/` or `source-data/` triggers one.

## Reviewed overrides

`OVERRIDES` (`:563`) is a SOC-keyed table applied after the computed values, so a fix
survives the monthly rebuild. Each entry carries its reason and the date it was researched.
`pay` may be a function of that occupation's percentiles.

> ⚠️ An override of `d` refreshes the travel and work-life labels built from it, but an
> explicit `wlb` in the same entry wins. An override of `edu` recomputes `ease`, while an
> explicit `ease` is kept as written. Set the label only when the computed one is wrong for
> a reason the levels cannot express.

> ⚠️ A `pay` override exists because the published percentiles are wrong for that
> occupation. If local pay is ever revived, those careers must be left out of the per-state
> output again: percentiles wrong nationally are wrong per state too.

## Pay points

Entry/mid/senior are the average of the 10th and 25th percentiles, the median, and the
average of the 75th and 90th. Physicians and surgeons (`29-12[1-4]\d`) shift up one step,
because their low percentiles include part-time and reduced-hours doctors.

> ⚠️ BLS top-codes very high wages as `#`, which the build reads as `TOP = 239.2`
> (`:83`). It is a floor, not a wage: a career showing `$239.2k+` may pay far more, and
> averaging it with a real percentile understates nothing but means nothing either.

## Running it

The `Build career data` workflow runs on the 1st of each month, on `workflow_dispatch`,
and on any push touching `tools/**`, `source-data/**` or the workflow file. It snapshots
the exact source files to a force-pushed `career-data` branch, excluding files over 90 MB.

> ⚠️ On `main` the workflow never commits to `main`: a changed result goes to
> `data-refresh/<date>` with a pull request. On **any other branch it commits the rebuilt
> `careers-bls.js` straight to that branch**, so a branch that only touched `tools/` can
> gain a data commit you did not write. Fetch before pushing again, and re-read a pull
> request's commit list just before merging it, not only when opening it: `ebe3da3` merged
> an O*NET rebuild of 19 careers that arrived after the description was written.

> ⚠️ **A push made with `github.token` starts no workflows**, because GitHub stops a run
> from triggering itself. Nothing this workflow commits is checked by the `pull_request`
> trigger, and neither is the pull request it opens on `main`, even though `careers-bls.js`
> is in `.github/workflows/check-scoring.yml`'s paths. Its last step therefore dispatches `.github/workflows/check-scoring.yml`
> against whichever branch it pushed to (`a5d8625`), which needs `actions: write`. That is a
> dispatched run under Actions, **not** a check on the pull request, so nothing blocks a bad
> data refresh from being merged — read the run before merging one. Making it a required
> check would mean pushing with a personal access token instead.

> ⚠️ The build step installs `tools/` dependencies with `npm ci` on every run, which is
> why a browser-driving dev tool must not be added to `tools/package.json` —
> see [[calibration-checks]].
