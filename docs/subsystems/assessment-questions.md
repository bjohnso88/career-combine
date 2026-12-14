---
title: Assessment questions and scoring
type: subsystem
created: 2026-12-14
updated: 2026-12-14
sources:
  - code: index.html
  - code: README.md
verified_at: cdf5e02
---

# Assessment questions and scoring

Every question in the app is a literal in `index.html`, in one of ten arrays, and
every one feeds the same small set of dimensions. There is no question database and no
build step: editing the array edits the app.

## The arrays

| Array | What it holds | Line |
|---|---|---|
| `RI` | 30 Holland RIASEC activities, each rated twice (enjoy + ability) | `index.html:243` |
| `B5` | 30 IPIP Big Five statements | `index.html:278` |
| `VALUES` | the values ranking | `index.html:292` |
| `SUBJECTS` | "what you'd enjoy working with" picks | `index.html:302` |
| `SLIDERS` | pay, travel, coding, commission, hours, on-site, people, school | `index.html:314` |
| `TF` | true/false gut calls | `index.html:326` |
| `AB` | this-or-that forced choices | `index.html:342` |
| `SJT` | situational scenarios, worded per field | `index.html:352` |
| `PATHQ` | career-path questions | `index.html:1010` |
| `FIELDQ` | per-field questions and their directions | `index.html:453` |

`PAGES` (`index.html:1033`) assembles them into the pages the person walks through.
Question counts quoted in `README.md` are hand-written and do not update themselves.

## Dimensions

Answers add weighted votes to dimensions (coding, travel, selling, people, leading,
independence, variety, pressure, data, hands-on, commission pay, long hours, on-site,
writing, presenting, building your own thing, purpose) plus two person-only ones, `pay`
and `pat` (patience for a longer path). A career carries the same keys as demand levels,
and fit is the similarity between the two. The legend is at the top of the script block.

Interests and personality feed dimensions too, with modest weights, around
`index.html:1226`. RIASEC letters are averaged per letter (`mean(ri[k])`), so the six
letters do not need equal item counts.

> ⚠️ A dimension is only as strong as the number of questions feeding it. Removing the
> last `th` source from a question (as happened when `th` was dropped from `AB` `ab1`)
> measurably moves every physical career, even though no career data changed. Before
> removing a dimension from an option, grep how many other items still carry it.

## Field wording: the `{token}` system

`SJT` and some other text contain `{tokens}` filled in from the person's field.
`T()` (`index.html:447`) resolves them: pay tokens first, then the current field's
`FIELDS` entry, then `general`, and if none match **the token is left in the text
literally**.

> ⚠️ Adding a `{token}` means adding it to all 20 `FIELDS` entries, not just the ones you
> are thinking about. A missing token falls back to `general`, which usually reads
> plausibly and so hides the bug.

> ⚠️ A token holding a noun phrase cannot be dropped into a sentence that needs a bare
> noun. `{clients}` is "the public" for public safety and "the people you serve" for
> nonprofits, so "potential {clients}" read "potential the public". That is why `{aud}`
> exists as a separate token. When a sentence needs a different grammatical shape, add a
> token; do not reuse one.

> ⚠️ `FIELDS` values are also read as whole sentences elsewhere, so a field's tokens have
> to stay consistent with each other. Sales once had `client: "A big prospect"` with
> `deliv: "a deal you just closed"`, giving "A big prospect is unhappy with a deal you
> just closed".

Offer amounts in the `sj8` scenario are tokens too, computed by `payTokens()`
(`index.html:441`) as multiples of the person's own pay floor, falling back to the
slider default so the question reads the same when the slider is untouched.

## Field questions and directions

A `FIELDQ` option is `[label, work-style effects, direction points, career-fit nudges]`.
`fieldDirs()` (`index.html:999`) sums the direction points and divides by the largest,
so directions compete with each other.

> ⚠️ A direction that no option awards a large weight to can never be anyone's top
> result, however well it is written. Sports "Talent, agents & management" sat at 0.5
> points against a 3.5-point field and was unreachable. After adding or removing any
> `FIELDQ` option, check that every direction in that field can still out-score the
> others.

> ⚠️ Removing an option can strand a direction that depended on it. Rewriting trades
> `tr2` took away the only large `lead` award outside `tr3` and broke "Supervision &
> estimating" — a direction the edit was not about.

## Sliders

> ⚠️ `s_school` drives two things that must move together: the `SCHOOL` label array, the
> slider's `max`, its `ev` divisor, **and** the education ceiling at `index.html:1257`,
> which maps the slider onto the career `edu` scale (0 none, 1 cert/associate,
> 2 bachelor's, 3 graduate). Adding a notch without touching the ceiling silently lets
> people through to degrees they said they would not do, or blocks ones they would.

> ⚠️ `tools/calibrate.py` hard-codes the slider values its ideal respondent gives
> (`s_school:[0,2,4,5][c.edu]` and friends). Changing a slider's range or scale without
> updating that map makes calibration answer a question that no longer exists, and the
> run still succeeds.

## Values

The ranking feeds dimensions at `index.html:1237`, by rank position.

> ⚠️ Adding an entry to `VALUES` does nothing until it also gets a line there. The
> question will show it, the summary will list it, and it will change no score.

> ⚠️ Display splits each label on `" — "` and keeps the first part, so a label's short
> form is whatever precedes the dash. A label with no dash is shown in full.

## Checking a change

Any edit here is verified with the two calibration tools, not by eye:
see [[calibration-checks]].
