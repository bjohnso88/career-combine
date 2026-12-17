---
title: Assessment questions and scoring
type: subsystem
created: 2026-12-14
updated: 2026-12-17
sources:
  - code: index.html
  - code: README.md
  - code: tools/check-skills.mjs
verified_at: b7f0766
---

# Assessment questions and scoring

Every question in the app is a literal in `index.html`, in one of ten arrays, and
every one feeds the same small set of dimensions. There is no question database and no
build step: editing the array edits the app.

## The arrays

| Array | What it holds | Line |
|---|---|---|
| `RI` | 30 Holland RIASEC activities, each rated twice (enjoy + ability) | `index.html:269` |
| `B5` | 30 IPIP Big Five statements | `index.html:304` |
| `VALUES` | the values ranking | `index.html:318` |
| `SUBJECTS` | "what you'd enjoy working with" picks | `index.html:328` |
| `SLIDERS` | pay floor, pay target, job security, travel, coding, commission, hours, on-site, people, school | `index.html:340` |
| `TF` | true/false gut calls | `index.html:353` |
| `AB` | this-or-that forced choices | `index.html:369` |
| `SJT` | situational scenarios, worded per field | `index.html:379` |
| `PATHQ` | career-path questions | `index.html:1043` |
| `FIELDQ` | per-field questions and their directions | `index.html:480` |

`PAGES` (`index.html:1076`) assembles them into the pages the person walks through.
Question counts quoted in `README.md` are hand-written and do not update themselves.

Two pages hold no array: Check-in (`custom:"checkin"`) collects the profile, and **Rate jobs**
(`custom:"rate"`, just before "In your own words") collects career ratings — see
[Career ratings](#career-ratings). Both have `items: []`, so neither changes the question count,
`answered`, confidence or `firstUnansweredPage`.

## Dimensions

Answers add weighted votes to dimensions (coding, travel, selling, people, leading,
independence, variety, pressure, data, hands-on, commission pay, long hours, on-site,
writing, presenting, building your own thing, purpose) plus two person-only ones, `pay`
and `pat` (patience for a longer path). A career carries the same keys as demand levels,
and fit is the similarity between the two. The legend is at the top of the script block.

Interests, personality and the values ranking feed dimensions too, with modest weights,
through the `FEED_RI`, `FEED_B5` and `FEED_VAL` tables (`index.html:1235`). RIASEC letters are
averaged per letter (`mean(ri[k])`), so the six letters do not need equal item counts.

### Trait trust: how much of a trait was actually answered

Each dimension also carries a **trust** value, `P.trust[k]`: the share of that trait's own
evidence weight that arrived. `compute()` totals the weight of every skipped item that could
have fed the trait (`itemPotential`, `index.html:1270`) alongside the weight it really got,
and trust is `got / (got + missing)`. The reading is then pulled toward `.5` in proportion,
`scoreCareer` scales the trait's weight in the work-style penalty by it, and below `TRAIT_MIN`
the trait raises no "Watch out for" line, states no reason and subtracts nothing.

> ⚠️ **A trait with few sources swings to an extreme on one answer.** `tr` is fed by exactly
> three things — the travel slider (weight 3), the `sj8` scenario (weight 1) and the values
> ranking (0.7). Before trust existed, skipping the slider let one scenario answer set travel
> to `0.000` or `1.000` and fire "Lots of travel, more than you want" about a trait nobody was
> asked. Count a trait's sources before trusting a reading: `w` has two, `th` three, against
> eighteen for `cu`.

> ⚠️ **Trust is the share of a trait's evidence, not of the questionnaire.** A two-sided
> question counts once in the denominator, whichever side is picked, because a side that
> awards nothing for a trait is still an answer about that trait, not a gap. An earlier
> attempt totalled both sides instead, which made a fully answered `c` score only 0.64 trust
> and quietly shrank traits nobody had skipped. Answer everything and every trait must read
> exactly 1.00 — that is the invariant to check after touching this.

> ⚠️ The feed weights live in `FEED_RI` / `FEED_B5` / `FEED_VAL` so that the evidence a trait
> *could* have had and the evidence it *got* are read from one place. Adding a feed as a bare
> `add(...)` call instead means the trait collects weight that the denominator never hears
> about, and its trust silently exceeds what it earned.

> ⚠️ A dimension is only as strong as the number of questions feeding it. Removing the
> last `th` source from a question (as happened when `th` was dropped from `AB` `ab1`)
> measurably moves every physical career, even though no career data changed. Before
> removing a dimension from an option, grep how many other items still carry it.

## Field wording: the `{token}` system

`SJT` and some other text contain `{tokens}` filled in from the person's field.
`T()` (`index.html:474`) resolves them: pay tokens first, then the current field's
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
(`index.html:468`) as multiples of the person's own pay floor, falling back to the
slider default so the question reads the same when the slider is untouched.

## Field questions and directions

A `FIELDQ` option is `[label, work-style effects, direction points, career-fit nudges]`.
`fieldDirs()` (`index.html:1032`) sums the direction points and divides by the largest,
so directions compete with each other.

> ⚠️ A direction that no option awards a large weight to can never be anyone's top
> result, however well it is written. Sports "Talent, agents & management" sat at 0.5
> points against a 3.5-point field and was unreachable. Six more directions were in the
> same state — legal "ops", education "sped" and "coach", tech "sup", service "events"
> and gov "regs" — each reachable only as a by-product of options aimed elsewhere, so
> their own best total fell short of another direction's. Each was fixed by adding an
> option that awards it 2 points directly, not by re-weighting the existing ones.

> ⚠️ Removing an option can strand a direction that depended on it. Rewriting trades
> `tr2` took away the only large `lead` award outside `tr3` and broke "Supervision &
> estimating" — a direction the edit was not about.

> ⚠️ Neither calibration tool ever answers a `FIELDQ` question: both answer as the
> `general` field, which has no field section, so a broken direction or an unresolved
> `{token}` changes nothing a calibration run can see. A `FIELDQ` edit that reports "0
> careers changed" has been checked only for side effects. Reachability and token
> wording are covered by a separate tool — see [[calibration-checks]].

The fourth element of an option, the career-fit nudges, is keyed by career id from
`careers.js`. A key with no matching career is silently ignored; the option still scores
its direction, so the nudge simply never happens.

## Sliders

> ⚠️ `s_school` drives two things that must move together: the `SCHOOL` label array, the
> slider's `max`, its `ev` divisor, **and** the education ceiling at `index.html:1304`,
> which maps the slider onto the career `edu` scale (0 none, 1 cert/associate,
> 2 bachelor's, 3 graduate). Adding a notch without touching the ceiling silently lets
> people through to degrees they said they would not do, or blocks ones they would.

> ⚠️ `SLIDERS` is split by position, not by id: the Values page takes `SLIDERS[0]`,
> `[1]` and `[2]` and the work-style page takes `SLIDERS.slice(3)` (`index.html:1074`).
> Inserting a slider anywhere in the first four entries moves a different one onto the
> wrong page, and the app still renders. `s_secure` belongs on the Values page, so it
> sits third; adding another there means widening the slice.

> ⚠️ `tools/calibrate.py` hard-codes the slider values its ideal respondent gives
> (`s_school:[0,2,4,5][c.edu]` and friends). Changing a slider's range or scale without
> updating that map makes calibration answer a question that no longer exists, and the
> run still succeeds.

## Outlook and trait trust

Two scoring terms do not come from a question at all.

`outlookOf()` (`index.html:1332`) blends the career's BLS growth, its annual openings per
worker and its AI-exposure rating into one 0-1 value, and `scoreCareer` moves the total by
up to ±8 points, scaled by `s_secure`. Careers missing a term are scored on the terms they
have, so a career with no research still gets an outlook from growth and openings.

`trustOf()` scales a generated career's work-style trait by how well
that trait agrees with the 46 hand-tuned careers. The correlations come from the build, as
the `CAREERS_BLS_AGREEMENT` footer of `careers-bls.js`; anything under r=0.3 is scaled
down in proportion. How they are computed is in [[careers-data-build]].

> ⚠️ **Two different trusts multiply, and they answer different questions.** `trustOf(car,k)`
> asks how far *this career's* reading of a trait can be believed; `P.trust[k]` asks how much
> *this person* told us about it. `scoreCareer` multiplies both into the trait's weight
> (`index.html:1393`). Do not collapse them: a hand-tuned career always has `trustOf` 1 and can
> still be scored on a trait the person skipped.

> ⚠️ `h` (long hours) agrees with the hand-tuned careers at r≈0.01 — it is noise, not
> signal, even though it comes straight from O*NET's "Duration of Typical Work Week". It
> therefore counts for almost nothing on generated careers and never raises the "Long
> hours are common" flag on its own. Do not "fix" a career's hours by editing the trait;
> check the agreement figure first.

## Subject picks

`subjFit` (`index.html:1426`) is two halves: how many of your picks the career covers at all
(a subject counts as covered once the career is `.6` or more about it), and how strongly it
matches your single best-matching pick. The result is then pulled toward `SUBJ_NONE` — the
value a career with no subject tags gets — in proportion to `SUBJ_SHARP / picks`, so up to
three picks the score is taken at face value and past that it flattens.

It is the heaviest single term in the blend at `.38`, ahead of interests at `.33`.

> ⚠️ **The "best single match" half is not diluted by breadth, and that is what the shrink is
> for.** Picking six subjects does not make any one of them count less, so a career that is
> wholly about one of your picks outscores a career that is partly about the pick matching your
> actual field. Measured: for a tech help-desk person picking tech, sports, law, money, hosp and
> safety, Detectives and Criminal Investigators (law 1.0, safety .91) scored subjFit `.60` and
> ranked #5, while Implementation Consultant (tech .6) scored `.34`. Do not raise the `.4 * best`
> weight without checking what it does to someone who picks widely.

> ⚠️ The shrink converges on `SUBJ_NONE`, not on `.5`, on purpose: a wide set of picks should
> move every career toward "the subjects told us nothing", which is exactly where an untagged
> career already sits. Keep the two constants equal, or a career with no tags starts beating
> one that matched a pick.

> ⚠️ This deliberately leaves people who pick one to three subjects untouched — the Animal
> lover, Chef, Career changer and Graphic artist personas were identical to the digit before
> and after. It also never looks at the person's field, so a career changer still sees every
> field; the correction is about how much evidence a wide set of picks carries, not about
> keeping anyone in their lane.

## Resume match

`skillFit` (`index.html:1507`) is the share of a career's `sk` weight that the person's skills
cover, reaching 100% at `SK_COVER` of it rather than all of it. Skills in `SK_GENERIC` —
customer service, leadership, training, documentation — count `.4` against `1` for skills
specific to the work.

> ⚠️ It used to divide by `min(3, car.sk.length)`, so **any three hits scored 100%** and a
> career was "a resume match" on customer service, leadership and training alone — which
> nearly every résumé has. Three generic hits on Implementation Consultant now read 63%, and
> two job-specific ones still clear 100%. If you change `SK_COVER`, check both of those: the
> point is that specific skills outrank a larger pile of generic ones.

> ⚠️ `P.skills.size >= 3` gates the whole score, so a career whose only non-generic skills
> number fewer than three can still return `null` rather than a low number. That is the
> pre-existing "no resume score rather than 0/0" rule and is not the coverage maths.

Its weight is `.1` in the blend at `index.html:1534`, about 6% of the score when everything is
answered. What the resume mainly decides is the stepping-stone jobs, which is why the Check-in
heading says it "unlocks your stepping-stone jobs" and the line under it says it "only nudges the
career ranking". Do not let that copy drift back to claiming it sharpens the results.

### Which skills a resume shows

`detectSkills` (`index.html:1167`) lower-cases the text and tests each `SK` id's patterns
(`index.html:1099`): `|`-separated, `*` meaning any word ending, matched on word boundaries.
One matching pattern is enough to award the skill, and the person sees it as a chip.

> ⚠️ **A single common word is a false match waiting to happen.** "students" and "classroom"
> gave an IT help-desk resume Teaching, "ticketing" gave it Events, "computer lab" gave Lab
> work, "at-risk students" gave Risk management, and "ticket sales" gave Troubleshooting. Each
> now needs a specific phrase ("taught", "classroom management", "event ticketing", "box
> office", "lab technician", "risk assessment", "support ticket"). Before adding a bare word,
> write a resume line from an unrelated job that contains it. `tools/check-skills.mjs` runs the
> real `detectSkills` on such lines; see [[calibration-checks]].

> ⚠️ Change the patterns, never the ids. `CAREERS_HAND`, the generated careers, `STEPS` and
> `SK_GENERIC` all refer to `SK` ids, and a renamed one silently stops matching.

> ⚠️ `event*` and `windows` were tightened too, and are the two where recall is most at risk:
> bare `event*` matched "security events" and "security information and event management", and
> bare `windows` matched "cleaned windows". Both are now lists of phrases ("event coordinator",
> "coordinated events", "events a year", "Windows 11", "Windows support", "Windows and Mac…").
> A phrasing not on the list no longer matches: "Ran 12 events" gets no Events chip, "Windows
> help for teachers" no Device chip. When a real resume misses, add the phrase and a
> `check-skills.mjs` line for it. Do not add `event manag*`: it matches the SIEM expansion.

> ⚠️ Known single words left alone because tightening them costs real matches: `manager` ("Configuration Manager"),
> `imaging` (medical imaging), `court` ("basketball court"), `hr` ("24 hr"), `records`
> ("school records"), `diagnos*` (clinical), `writ*`, `client*`, `security`, `substitute`.
> Each is listed on bjohnso88/career-combine#89, which fixed the others.

## Values

The ranking feeds dimensions through `FEED_VAL` (`index.html:1237`), by rank position.

> ⚠️ Adding an entry to `VALUES` does nothing until it also gets a line there. The
> question will show it, the summary will list it, and it will change no score.

> ⚠️ Display splits each label on `" — "` and keeps the first part, so a label's short
> form is whatever precedes the dash. A label with no dash is shown in full.

> ⚠️ A `VALUES` key is not a local edit: it is stored in every visitor's browser and in
> every backup they copied, so renaming or removing one meets saved answers from older
> builds. Three places turn a key back into a label with `VALUES.find(...)[1]`, which
> throws on a key this build does not have — inside `render()`, so the page stops
> updating and looks frozen, and the answers are already in storage, so a reload throws
> again at startup with "Start over" out of reach. `cleanAnswers` (`index.html:1626`) is
> what stops this, by dropping unknown keys where saved answers enter the app. Keep the
> three lookups behind it rather than guarding each one, and route any new place that
> replaces `state.answers` through it. Removing a *section* does the same thing by
> another route: a saved `state.page` past the end of `PAGES` throws before anything is
> drawn, which is why the startup read clamps it (`index.html:1642`).

## Career ratings

Near the end of the flow the person is shown a shortlist and asked, per career, **Like / Maybe /
Not for me**, all optional. It exists because everything else infers fit from traits, topics and
the résumé; "I'd actually consider this job" is direct evidence, and the inferred kind is what
let a detective outrank a business systems analyst for an IT help-desk worker.

**The shortlist** (`rateShortlist`, `index.html:1278`) scores every career with
`compute(true)` — ratings left out, so the list holds still while it is being rated — and takes
the top `RATE_TOP` (12) cards after family folding, plus `RATE_OUT` (6) careers from outside the
person's lane, one per subject, interleaved every third card. "The lane" is the field's subjects
(`FIELD_SUBJ`) plus the main subject of each top card; a career is outside it when none of its
subjects at `.5` or more is in the lane and no `FIELDQ` option nudges it. Scanning from the top of
the ranking down means the outside picks are the best-fitting careers that are genuinely
different, not random ones. Careers rated earlier that have since dropped off are listed after,
under "Also rated". Each card gives a line on the work (`desc`, or `start`/`end` for hand-tuned
careers, which have no description), a way in (the `STEPS` entry whose `to` lists the career,
otherwise the career's own `step`), pay and the usual education. Until `readiness()` passes there
is no ranking, so the page says so and offers nothing to rate.

**Storage.** `state.answers.rate = {careerId: "y" | "m" | "n"}`, or `null` once cleared. No item
reads it, so `compute()`'s answered count and confidence are untouched by rating.

**Scoring.** `rateBoost` (`index.html:1259`) turns ratings into boost units that `compute()` adds
to `P.boost`, the per-career nudge field answers already use. `scoreCareer` multiplies the sum by
1.6 and clamps it to −.20/+.15 (`index.html:1582`), so one cap bounds everything a person tells us
directly about a career. At full confidence a Like (`.085`) is about +14 points, a Maybe about
+5, a Not-for-me (`-.05`) about −8. A Like also spills onto unrated careers by `rateSim`
(`index.html:1249`): the share of the liked career's subject weight the other shares, times how
alike their interest codes are (centred cosine), counted from `.4`; all spill together is capped
at `RATE_SPILL` (`.05`, about +8 points). Each career's rating total is then held inside
`RATE_CAP`. Measured on the rated personas: 36–48 careers move, the largest move is 13 points.
The card says "You said you'd consider it." / "You said maybe to it." / "Because you liked X."
first in "Why it fits", and a Not-for-me heads "Watch out for".

> ⚠️ **Ratings and field answers share one clamp, on purpose.** A career a field answer already
> pushed to +.15 gains nothing from a Like. That is the point of routing ratings through
> `P.boost`: the total of what someone said directly about one career is capped once, not once
> per mechanism. Do not give ratings their own term in the blend to "make them count"; that is
> how a rating buries a strong work-style match.

> ⚠️ **The field wording reads `P.fboost`, not `P.boost`.** "Lines up with what you said about
> <field>" and "Clashes with what you said about <field>" are triggered by the field share alone.
> Reading the combined boost made a Like on any career claim it matched the person's field
> answers.

> ⚠️ **Ratings are keyed by career id, and ids are not stable.** Generated ids come from SOC codes
> and change when `careers-bls.js` is rebuilt, and a saved rating outlives the build it was made
> in, in storage and in backups — the same trap as the `VALUES` keys above. Three places turn a
> rated id back into a name (`ratedPanel`, the AI summary, the "Because you liked" line), and
> `CAREER_BY_ID[id].n` on an unknown id throws inside `render()`. `cleanAnswers` drops unknown ids
> and values where saved answers enter, and `ratingsOf` filters again for every reader. Read
> ratings through `ratingsOf`, never `state.answers.rate` directly.

> ⚠️ **The shortlist must be built without ratings.** `rateShortlist` takes `compute(true)`. Built
> from the rated score, every Like reshuffles the list under the person's cursor and a
> Not-for-me makes the card vanish mid-page.

> ⚠️ **The rate page was inserted before "In your own words", not appended**, so `PAGES.length-1`
> still means the open questions, which the results page links to as "open-ended questions". It
> moved that page from index 14 to 15; a visitor saved on 14 now lands on Rate jobs, which is
> harmless. A section added after it shifts the same way — see the `PAGES` trap under Values.

> ⚠️ Skipping the page must leave every score exactly as it was. That is checked: calibration
> never rates and was byte-identical before and after this feature, and the unrated personas
> were unchanged to the digit. If a future change moves either without ratings, ratings are
> leaking into unrated profiles.

## Check-in

Check-in collects the profile, not scored answers: name, career stage, years, education,
job title, field, dream industry and a job they are curious about. Only `stage`, `years`,
`edu` and `field` reach the scoring; the rest are for the AI summary and the résumé match.

A resume read in Check-in also fills `years` (`estimateYears`) and `edu` (`estimateEdu`) when
they are still blank (`ingest`, `index.html:1899`); it never overwrites an answer.

> ⚠️ Check-in used to carry a **state select** that swapped in that state's BLS wages. It
> was removed (`48e703e`): the data was never added, so the fetch 404'd and the field sat
> at "Loading Texas wages…" for every visitor. A profile saved before that still has a
> stray `state` key — nothing reads it, and `Object.assign(blankProfile(), o.profile)`
> leaves unknown keys alone, so it needs no migration. Do not re-add a profile field whose
> data source is not in the repository yet.

## Checking a change

Any edit here is verified with the two calibration tools, not by eye:
see [[calibration-checks]].
