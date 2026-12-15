# Career Combine -- documentation

A free, browser-based career assessment: answer a few rounds of questions, get a ranked
list of careers with pay, outlook and a fit explanation. One static page plus generated
career data; no backend.

This directory is a wiki maintained by an LLM: linked markdown pages, nothing outside the
repository. The rules are in [`CLAUDE.md`](CLAUDE.md).

## Start here

The wiki was started in grow mode and covers two areas so far.

1. Changing a question, a score or a dimension: [[assessment-questions]]
2. Verifying that change: [[calibration-checks]]
3. Where the generated career list comes from: [[careers-data-build]]
4. How the results page draws and fetches research: [[results-and-research]]

For everything else, the root `README.md` is still the overview, and
`/project-docs-setup` will fill the uncovered areas when someone wants the whole
picture.

---

## concepts

## architecture

## subsystems

- [[assessment-questions]] -- the ten question arrays in `index.html`, the dimensions they
  feed, the `{token}` field wording, and how to check a scoring change
- [[careers-data-build]] -- how `careers-bls.js` and `wages/` are generated from BLS and
  O*NET, how generated careers are calibrated against the hand-tuned ones, and the
  reviewed overrides
- [[results-and-research]] -- how the scouting report is drawn, how `research/index.json`
  and the per-career files are fetched, and the one path by which research moves a score

## decisions

## reference

## operations

- [[calibration-checks]] -- the two calibration tools, how to run them, and how to read
  their output without being misled by ties

## history

---

## Using this wiki

```
/docs-sync     right after a deploy or release -- reads only what changed since verified_at
/docs-lint     integrity check (orphans, broken links, broken sources, stale, unverified)
/docs-query    ask the docs. If it is not there, the answer says so
/docs-status   commits not yet reflected, stale pages, recent work
```

Every page carries `verified_at`, the commit it was checked against. Change code, run
`/docs-sync`.
