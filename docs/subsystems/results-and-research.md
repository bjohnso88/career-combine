---
title: The results page and the research fetch
type: subsystem
created: 2026-12-15
updated: 2026-12-17
sources:
  - code: index.html
  - code: tools/research.mjs
  - code: .github/workflows/split-research.yml
verified_at: f82542a
---

# The results page and the research fetch

How `index.html` draws the scouting report, and how the deeper research reaches it. Written
because work happened here; it does not cover the question pages or scoring, which are in
[[assessment-questions]].

## Two files, fetched from the same site

`careers-research.js` (about 3 MB) is the source the weekly research task edits, and the app
never loads it — it is in `.assetsignore`. `node tools/research.mjs split` turns it into what
the browser actually fetches, and `.github/workflows/split-research.yml` does that on any push
that changes the source:

| What the browser fetches | Size | When |
| --- | --- | --- |
| `research/index.json` — id → `[AI rating, date checked]` | ~27 KB raw, ~4 KB compressed | once, on an idle callback after the page is up |
| `research/<id>.json` — one career's full write-up | ~4 KB | only for cards on screen and careers looked up |

The index is wanted before results are *read*, because the AI rating feeds scoring. The
per-career files are only ever display.

The Action validates the source before it splits, then commits what changed:
`check --source-only`, `split`, commit.

> ⚠️ **`check` answers two questions, and only one of them is useful to that Action.** It
> validates `careers-research.js`, and it compares `research/` against it. The comparison is
> worthless there in both directions: before a split it is out of step *by definition* —
> that is why the Action is running — and after one it matches by construction. So a plain
> "move `check` above `split`" breaks the workflow, failing on exactly the case it exists to
> handle. `--source-only` (`tools/research.mjs:66`) skips the comparison; the Action uses it,
> and runs nothing after the split.

> ⚠️ The order matters for the error message, not for safety. Workflow steps are fail-fast,
> so a failing `check` has always stopped the job before the commit step and a bad record was
> never committed. What the old order cost was the *diagnosis*: `split` reads `r.ai.rating`
> (`tools/research.mjs:114`) and dies on a `TypeError` stack trace when `ai` is missing,
> where `check` would have listed every problem in the file. Keep validation ahead of any
> step that assumes the data is well-formed.

> ⚠️ `loadResearchIndex` resolves a failed fetch to `{}`, not to `null`, so `RESEARCH_INDEX`
> is falsy only while the request is still in flight. Code that asks "has the index landed?"
> gets the right answer for a 404 as well — there is nothing to wait for either way. Do not
> "fix" that `catch(() => ({}))` into a rethrow: scoring is designed to work with no research
> at all, and a rejection would leave `RESEARCH_INDEX` null forever.

## How the index reaches a score

Only through `outlookOf`, which blends BLS projected growth, yearly openings and the AI
exposure rating, and whose whole contribution is weighted by `P.secure` — how much the person
said job security matters. `aiLabel` falls back to the career's own `ai` field, which for a
generated career is `"Not rated yet"` and is not a key in `AI_SAFE`, so AI silently drops out
of the average rather than counting as a middling score.

> ⚠️ With job security unanswered, `P.secure` is null, `outlookOf` is never called, and the
> index changes no number on the page. Anything that waits for the index before showing results
> should check that too, or it waits for data that cannot matter.

## Drawing the results page

`renderResults()` scores every career, builds the whole page as one HTML string and assigns it
to `#app`. It is called synchronously from `render()` when `state.page === 99`.

> ⚠️ It used to draw, then call itself once the index resolved, behind a one-shot
> `researchRedrawn` flag. Because the index is started at page load and is small, it had almost
> always resolved by the time anyone reached their results, so the promise settled on a
> microtask and every first visit scored 759 careers twice and rebuilt the DOM twice. When the
> index did land later, the visitor read one ranking and watched it be replaced, with any card
> they had opened snapping shut. It now redraws only when the index is still missing *and*
> `P.secure` is set, and checks the visitor is still on page 99 first. `RESEARCH_INDEX` being
> set is what stops the second pass, so there is no flag to reset.

`fillResearch()` is separate and unconditional: it waits for the index itself, then fetches
each on-screen card's own file and fills its "Deeper look" block. A card whose career has no
research is left as an empty element, so a later pass retries it — cheaply, because
`loadResearch` caches the in-flight promise per id.

> ⚠️ `fillResearch` skips any element that already has a child (`el.firstChild`), which is what
> keeps it from refetching. `researchBlock` returns `''` for a career with no record, which
> leaves no child, so those elements are revisited on every pass. That is harmless only because
> `loadResearch` returns early for an id that is not in the index.

## The PDF export

`downloadPdf()` (`index.html:1670`) loads jsPDF and html2canvas from a CDN on demand, switches
the page to a light theme and `body.pdfmode`, opens every collapsed `<details>`, shoots each
direct child of `#app` to a canvas and packs the images onto letter pages. Everything runs in
the browser, so results still never leave the device. `body.pdfmode` widens `#app` to a fixed
980px and lays each card's `.body` out in two columns.

> ⚠️ **html2canvas paints a collapsed `<details>` body instead of hiding it.** The layout gives
> that body no height, so it is drawn on top of whatever comes next. The "Deeper look" research
> block did exactly this to the match-score line at the foot of every card, and clipped the card
> too, because the measured height was short of what was actually drawn. The fix is to open
> `details.rsch` for the capture as well, not to style the hidden content — anything collapsed
> during a capture will print over its neighbour.

> ⚠️ **The two-column rule keys on a missing `class` attribute.** `body.pdfmode .res .body >
> div:not([class])` exists to sit "Why it fits" and "Watch out for" side by side, and it caught
> the research wrapper, which had no class either, giving it half the card's width. The wrapper
> now carries `.rschwrap` and spans the card explicitly. Any new unclassed `div` added to a card
> body joins the two-column flow by accident.

> ⚠️ html2canvas renders `list-style: disclosure-closed` as a decimal marker, so the deeper
> look's summary printed with a stray "1." in front of it. `body.pdfmode` sets `list-style:none`
> on it. Check markers whenever a `display:list-item` element reaches the PDF.

The export is verified by generating the real PDF and reading it, not by inspecting the DOM:
CSS grid never overlaps its own items, so the geometry in the browser looks correct while the
captured image does not.

> ⚠️ A cloud session cannot fetch `cdn.jsdelivr.net`, so `downloadPdf` cannot load its scripts
> there. To test it, pull the same pinned versions of `jspdf` and `html2canvas` from
> `registry.npmjs.org` and inject them with Playwright's `add_script_tag` before calling
> `downloadPdf(null)`; it skips the CDN when `window.jspdf` and `window.html2canvas` are
> already set. The `catch` falls back to `window.print()`, so a failed load looks like the
> print path rather than an error.

## Checking a change here

The calibration tools in [[calibration-checks]] do not exercise this: they call `analyze()`
directly and never draw the results page, and none of them opens the PDF path at all. They do, however, wait for `RESEARCH_INDEX !== null`
before answering anything, so a change to how the index is loaded can hang them.
