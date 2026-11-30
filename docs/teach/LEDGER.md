# Teach ledger

The brief, the review behind it and every item in full are in `PROMPT.md`
beside this file. Tick an item here when its commit lands, with what it turned
out to be and how it was proved. A measured "not adopted" is a result.

## How a screen is scored

Each screen gets a score from 1 to 10 on each of Elevate's seven questions
(purpose, action, that's mine, width, words, visuals, taps). The questions and
the scale are written out under "How a screen is scored" in
`docs/elevate/LEDGER.md`. Teach adds an eighth:

- **Act on it.** Could a club player do something with this screen without a
  coach? 10 means they know what to do, why, and how they'll know it's
  working. 1 means it names a problem and stops there.

## Where it starts

Set `t0` in `docs/elevate/gallery/`, shot at 4a3e7245: 52 shots, none
failed, no console errors. Every screen has one lime action or none, no text
under 14 px, and nothing scrolls sideways. The tour's own measures:

| Screen | Phone: screens tall | Phone: words on the first screen | Laptop: screens tall | Laptop: width used |
|---|---|---|---|---|
| 01-landing | 2.3 | 100 | 1.9 | 0.79 |
| 02-sample-report | 1.9 | 87 | 1.8 | 0.81 |
| 03-camera-first-time | 2.3 | 62 | 1.9 | 1 |
| 04-filming-guide | 2.3 | 141 | 1.9 | 0.59 |
| 05-checking | 1 | 62 | 1 | 0.87 |
| 06-report-fresh | 2.4 | 100 | 2.1 | 0.79 |
| 07-report-reopened | 2.3 | 97 | 2.1 | 0.79 |
| 07b-report-real | 2 | 81 | 2 | 0.81 |
| 08-lesson-sheet | 2.3 | 70 | 2.1 | 0.58 |
| 09-report-after-drill | 2.6 | 124 | 2.3 | 0.81 |
| 10-today | 1.5 | 123 | 1.2 | 0.86 |
| 11-session-sheet | 1.5 | 96 | 1.2 | 0.61 |
| 12-progress | 2.8 | 75 | 1.7 | 0.84 |
| 13-settings | 1.5 | 89 | 1.2 | 0.6 |
| 13b-settings-new | 1.5 | 86 | 1.2 | 0.6 |
| 14-glance | 1 | 97 | 1 | 0.67 |
| 14b-glance-real | 1 | 64 | 1 | 0.71 |
| 15-glance-refused | 1 | 56 | 1 | 0.43 |
| 15b-glance-refused-frame | 1 | 60 | 1 | 0.66 |
| 16-glance-strain | 1 | 106 | 1 | 0.67 |
| 17-glance-move | 1 | 108 | 1 | 0.67 |
| 18-guided | 1 | 104 | 1 | 0.68 |
| 19-guided-done | 1 | 90 | 1 | 0.66 |
| 20-practice | 2.1 | 160 | 2.1 | 0.73 |
| 21-practice-plan | 1 | 114 | 1 | 0.69 |
| 22-basket | 2.5 | 100 | 2.3 | 0.79 |

What the tour doesn't measure yet, and the review found by hand:

- the score card's dotted word opens a meaning that the card clips (laptop);
- two sideways rows that cut a word with no sign there is more;
- 21 of the 29 ways a measurement can miss have no ladder and no lesson;
- Today has no next step after a first serve whose fix has no ladder.

## Wave 0: measure what the owner saw

- [x] **T0.1 The tour catches cut-off boxes.** It opens every dotted word and
  flags a meaning clipped by an ancestor, and a sideways row cut with no fade.
  Proof: the laptop report's score card is flagged on a re-shot `t0`.

  `scripts/tour.mjs` now measures three things. Each shot logs them as
  CLIPPED, MEANING CUT and ROW CUT, with what was cut, and `index.html` shows
  a count of what was cut off.
  - Clipped text: every line of words is held against each box round it that
    hides its overflow, on both axes. Before, it looked only sideways, at a
    box's own text.
  - A cut meaning (`probeCuts`, run after the shot because it presses
    things): every dotted word on the top layer is opened in turn, and its
    meaning held against those boxes and the screen's sides.
  - A cut row: a row that scrolls sideways with an item cut at its edge and
    no mask to say there is more.

  `t0` re-shot at f90a9601, the same app: 52 shots, no console errors. The
  laptop report flags "A solid serve to build on" by `.hero-stage`, the
  owner's screenshot. In all, 15 shots have something cut:
  - Meanings cut, laptop: "A solid serve to build on" and "Likely", by
    `.hero-stage`, on every report.
  - Meanings cut, phone: "trophy" and "racket drop" in the top picture's
    caption, by `.hero-stage`; "Platform stance" off the screen's edge.
  - Words clipped: the "Everything I measured" cards' headlines,
    `.fcard-headline`, on a phone ("through the drop, so the racket circles…"
    and two others).
  - Rows cut: the moment chips (`.watch-moments`) on the phone report and the
    laptop lesson sheet, and Today's serve cards (`.serve-cards`).

  T3.1 and T3.2 are measured against these.
- [x] **T0.2 A coaching coverage report.** It lists the parts of a fix each of
  the 29 misses has, any drill that repeats its fix, and any drill given for
  both sides of one measurement. It starts as notes and becomes a failing
  check after Wave 1.

  `coachingCoverage.test.ts`, four checks. Each list is a ratchet: a miss may
  leave it but never join it, and one that leaves is a note asking for its
  line to go.
  - **Complete:** 8 of 29. The other 21 have one line and one drill: no
    feel, steps, easier way in, mistake, bar, or why.
  - **Repeats its fix:** one, `loadRatio/high`, "Speed up after the trophy",
    which adds no word its fix doesn't say.
    - A share of shared words couldn't separate this. "Loose arm serve"
      shares three quarters of its words with its fix and is still a drill.
    - What separates them is the words a drill's "how" adds: none for this
      one, three or more for every other.
  - **One drill for both sides:** 12 measurements. Two of them contradict
    their own fix:
    - `loadRatio/low` ("you rush the swing from the trophy") is handed
      "Speed up after the trophy";
    - `tossArmHold/high`, told to pull the tossing arm in, is handed "Point
      and hold".
    - `tossPeakHeight` gives one ladder, toss_height, for a toss too low and
      one too high; its cue says to toss higher. That is for T1.4 to settle.
- [x] **T0.3 The baseline scores.** `t0`'s 26 screens scored on all eight
  questions.

  The seven come from Mirror's close (`docs/mirror/LEDGER.md`), with the
  three screens rescored after it: 02 for M3.1, and 07b and 14b for M6.2.
  The app hasn't changed since. "Act on it" is new, and scored from `t0`'s
  shots, both sizes. A dash is a screen with nothing to act on.

  | Screen | Purpose | Action | Mine | Width | Words | Visuals | Taps | Act on it |
  |---|---|---|---|---|---|---|---|---|
  | 01 Landing | 9 | 8 | 5 | 7 | 7 | 5 | 9 | 8 |
  | 02 Sample report | 8 | 7 | 6 | 7 | 7 | 8 | 9 | **3** |
  | 03 Camera’s first-time card | 9 | 8 | – | 6 | 9 | 7 | 9 | 8 |
  | 04 Filming guide | 9 | 8 | – | 8 | 8 | 8 | 7 | 8 |
  | 05 Checking a clip | 9 | 9 | 8 | 6 | 7 | 7 | 10 | – |
  | 06 Fresh report | 8 | 8 | 7 | 8 | 7 | 7 | 9 | **5** |
  | 07 Report, reopened | 8 | 8 | 7 | 8 | 7 | 7 | 9 | **5** |
  | 07b Report on real footage | 8 | 8 | 9 | 8 | 7 | 8 | 9 | **3** |
  | 08 Lesson sheet | 8 | 7 | 7 | 8 | 8 | 9 | 7 | 7 |
  | 09 Report after a drill | 8 | 7 | 7 | 8 | 7 | 6 | 9 | 6 |
  | 10 Today | 8 | 9 | 6 | 7 | 8 | 6 | 9 | 7 |
  | 11 Today’s session sheet | 8 | 8 | 6 | 8 | 7 | 7 | 9 | 7 |
  | 12 Progress | 8 | 8 | 8 | 8 | 8 | 7 | 9 | **4** |
  | 13 Settings | 8 | 9 | – | 8 | 8 | – | 9 | – |
  | 13b Settings, never chosen | 8 | 9 | – | 8 | 8 | – | 9 | – |
  | 14 Court screen | 8 | 8 | 6 | 8 | 7 | 5 | 10 | 6 |
  | 14b Court screen on real footage | 8 | 8 | 8 | 7 | 7 | 6 | 10 | **4** |
  | 15 Court, refused | 9 | 9 | – | 5 | 8 | 4 | 10 | 8 |
  | 15b Court, refused: not all in the picture | 9 | 9 | – | 8 | 8 | 7 | 10 | 9 |
  | 16 Court, strain | 8 | 8 | 6 | 8 | 6 | 5 | 10 | 6 |
  | 17 Court, a fault moving | 8 | 8 | 7 | 8 | 8 | 5 | 10 | 7 |
  | 18 Guided set | 8 | 8 | 6 | 8 | 8 | 5 | 10 | 8 |
  | 19 Guided set, passed | 7 | 8 | 6 | 8 | 7 | 5 | 9 | 8 |
  | 20 Practice video, checked | 7 | 8 | 5 | 6 | 7 | 6 | 7 | 5 |
  | 21 Practice video, before | 9 | 8 | – | 6 | 7 | 7 | 9 | 7 |
  | 22 Basket | 7 | 8 | 6 | 8 | 7 | 6 | 9 | 5 |
  | **Mean** | **8.2** | **8.1** | **6.6** | **7.4** | **7.4** | **6.4** | **9.1** | **6.3** |

  Why the lowest "Act on it" scores are low:
  - **02 and 07b, the landing's real serve (3).** "Hitting elbow at drop" has
    no ladder: one line, then "Overhead throws, 15 throws" with no how on
    the page, no why and no steps. The side by side doesn't say what to look
    at.
  - **06 and 07 (5).** The fix has a ladder, but on the page it is a title, a
    line, and step 1's name. The how is a tap away; the why and the steps are
    in closed folds.
  - **12 Progress (4).** What changed is plain, but not what to do about it:
    "Gone on 0 of your last 6. A drill check needs 4."
  - **14b (4).** The court screen gives the ladder-less fix's one line.

  Not in the tour, and worse than any of these: Today after a first serve
  whose fix has no ladder. It shows numbers and no next step, which would
  score 2. T3.4 adds that shot.

## Wave 1: coaching you can act on

- [x] **T1.1 One shape for a fix** (`FixPlan`). Proof: every one of the 29
  misses builds one, and every line passes `voice.ts`.

  `lib/analysis/fixPlan.ts`. A plan holds:
  - what I saw, and the fix;
  - the steps, most guided first;
  - the rest of a ladder: feel, easier way in, mistake, bar;
  - the lesson: what it costs and what good looks like.

  `partsOf` names which of the seven parts a plan has. Every graded miss
  resolves to one plan, from one of two places:
  - the fault it shares a number with, whose ladder and lesson are already
    written (8 misses, keyed by the fault, so a rung moved on one is the
    other's);
  - the miss's own coaching, keyed `metric/side`, in the new
    `lib/analysis/missCoaching.ts` (21 misses, empty until T1.2).

  A plan with no ladder keeps its one drill as its only step.
  - `progressions.ts` gains `progressionForMiss`.
  - `drillForMetric` hands out a miss's own ladder step, on the player's rung
    for that miss, once one exists. `rungFor` takes a miss key as well as a
    fault.
  - Runtime imports go one way: `progressions.ts` reads `missCoaching.ts`,
    which takes only types back.

  Proof: `coachingCoverage.test.ts` now reads every part through the plans.
  - 29 plans for 29 misses, 8 keyed by a fault and 21 by the miss.
  - All 274 lines a plan can show pass `cueIssues`: what I saw, the fix,
    every step's name, how and bar, the feel, easier and mistake, and every
    lesson line with its source.

  Nothing a player sees changed: the table is empty.
- [x] **T1.2 Timing first: the owner's fix.** Trophy to contact and drop to
  contact, both ways, with the player's own time beside Tubez 2021's. Proof:
  complete in T0.2; the drill no longer repeats the fix.

  `missCoaching.ts` now has full coaching for three misses, each with a
  ladder (feel, five steps, easier way in, mistake, bar) and a lesson. Every
  claim is cited or marked as coaching. They come from the research brief's
  faults 11 and 12 and its drop drills:
  - **Slow after the trophy**, `loadRatio/high`, the owner's fix:
    - Ball in a sock, then Count it out loud (one, two, three), then
      Racket arm a beat behind, then Half pace, keep the count, then Play
      ten points.
    - Easier: start with the racket up behind your head.
    - Watch for: holding the trophy pose.
    - Why: Tubez 2021 (a third of a second in skilled servers, half in
      children, now in `SOURCES`) and coaching.
  - **Rushed after the trophy**, `loadRatio/low`: Bend as you toss, Hop the
    line, a counted service-line serve, three lengths, points. Watch for:
    the double knee bend.
  - **A slow swing from the drop**, `dropToContact/high`: Loose overarm
    throws, Swish at the ball, Loose arm serve, three lengths, points.
    Watch for: squeezing the grip.

  **A short swing from the drop**, `dropToContact/low`, borrows the racket
  drop's ladder and lesson (`MISS_ALIASES`), because its own line says to
  let the racket fall first.
  - It keeps its own rung.
  - It is never judged as that fault, because the engine didn't name the
    fault on the serve.

  `ladderSteps.ts` holds the step builders and the two closing steps, so
  "Play ten points" is one object everywhere.

  **What the player sees.** The fallback fix now names its miss
  (`focus.miss`). A report kept from before finds its miss by the row's
  label (`missOfFocus`); its old drill isn't on the ladder, so it starts
  where a new one would.
  - The report says the player's own time under the fix: "From the trophy
    to the hit took you about 0.42 s, give or take 0.03 s." (`measuredLine`)
    - It is on the serve's clock, with slow motion's stretch taken out.
    - Give or take one sampled frame.
    - Nothing when the row is soft.
  - "What to do now" reads "Count it out loud, 10 swings, step 2 of 5".
  - The lesson shows the time, the step, the feel, the bar, the why with
    its sources, all five steps, the easier way in and the mistake.
  - A miss's served steps aren't counted from a filmed basket yet: the
    checks judge named faults. So the player moves up on any step, and the
    bar says "Film 6 serves on this step, and move up when 4 of their
    reports no longer name this". No filmed check is offered.

  **Proof.** `coachingCoverage.test.ts`: 12 of 29 complete, no drill
  repeating its fix, both-sides down to 10. The match steps that close many
  ladders aren't counted as a drill for either side.
  - `progressions.test.ts`: its no-stopping, no-pause and "drop" lints now
    cover the miss ladders.
  - `missCoaching.test.ts` (5 checks): on the landing's real serve made slow
    after the trophy, the fix names its miss and hands out "Count it out
    loud", step 2 of 5.
    - A report kept from before finds its miss and starts on the ladder.
    - The time reads 0.42 s, give or take 0.03 s, and the same at four
      times slow motion, give or take 0.01 s.
    - A soft row gives no time.
    - The lesson shows every part, and offers no filmed check.

  Seen in the dev app at phone size, with a fresh load: no console errors.

  Not reached:
  - Today still has no goal from a ladder-less fix (T1.8).
  - The report's page still shows one line under the fix; the lesson's
    parts move onto it in T1.7.
- [x] **T1.3 The arm and the racket.** Elbow at the drop, hand under the
  elbow, a drop too deep, the arm at contact, shoulder tilt.

  Eight more misses complete, from the research brief's faults 3, 4, 5, 6
  and 9 and their sources.
  - **Borrowed ladders,** where the row's own line names a fault's fix:
    - A hand sunk far below the shoulder (`dropDepth/high`, "keep the elbow
      up") takes the collapsed elbow's ladder.
    - An arm still bent at the hit (`armExtension/low`, "reach up with a
      straight arm") takes low contact's.
  - **Ladders of their own:**
    - An arm straight through the drop (`elbowAtDrop/high`): overhead
      throws, then swing from behind your back, then throw it from the
      service line, then half pace, then points. Watch for: hoisting the
      elbow early.
    - An arm bent tight with the racket jammed (`elbowAtDrop/low`): ball in
      a sock, then loose throws, then loose arm serve. Watch for: pulling the
      racket down your back.
    - The hand never under the elbow (`handUnderElbow/low`): swing from
      behind your back, then the sock, then loose arm serve. Easier way in:
      throws.
    - An arm locked at the hit (`armExtension/high`): loose throws, then the
      swish, then loose arm serve. Easier way in: a three-finger grip.
    - Level shoulders (`shoulderTilt/low`): point high and swing, then
      seated serves, then swing up from the service line. Watch for: bending
      at the waist.
    - Shoulders tilted steeply (`shoulderTilt/high`): toss in front, then
      tall serves from the service line, then half pace. Why: the lower
      back, cited to Campbell 2013 as the posture lesson cites it.
  - Steps more than one ladder uses are written once (`SOCK`, `BEHIND_BACK`,
    `LOOSE_THROWS` and the rest), in the same words as a fault ladder's step
    of the same name.
  - The figure "elite elbows bent about 20° at contact" wasn't confirmed in
    either brief, so the locked arm's "what good looks like" is marked as
    coaching and gives no number.

  Proof: `coachingCoverage.test.ts` has 20 of 29 complete. Both-sides is
  down to 6: shoulder tilt, the drop, the elbow and the arm at contact each
  give the two sides different steps. The ladder lints, lessons, miss
  coaching and copy suites all pass.

  Found by the gate:
  - **The entry chunk.** It reached 388.67 kB against its 385 kB budget.
    `progressions.ts` is in the entry, for Today's fault ladders, and since
    T1.2 it had imported the misses' table.
    - The miss-aware lookups (`ladderForMiss`, `progressionForMiss`, and
      `drillForRow` for a row's drill) moved to `fixPlan.ts`, which the read
      (`pickFocus`, in the `analyze` chunk) and the report use.
      `drillForMetric` is fault-only again.
    - The practice card keeps the area's own drill for a ladder-less row
      ("Count the serve" for timing), a real drill.
    - Entry: 373.00 kB raw, 126.60 kB gzip, against 372.94 and 126.71 before
      Teach.
  - **The landing.** Its serve's fix is "Hitting elbow at drop" (an arm
    straight through the drop), and a fresh read now hands out this miss's
    ladder step: "Swing from behind your back, 10 swings", step 2 of 5.
    - `landingServe.test.ts` holds the landing card to the read, so
      `LANDING_PEEK`, `public/landing/report.json`'s fix and the read
      fixture's fix were rewritten from `pickFocus` itself. That is the
      engine's own answer, not a hand edit. The clip was not read again: the
      fix comes from the stored card, and only the drill changed.
- [x] **T1.4 The legs and the toss.** Knee bend, release height, the ball
  falling far, contact at the top of the reach, the tossing arm held too
  long. Proof: T0.2 fails on a gap, and passes.

  The last nine misses complete.
  - **Borrowed ladders,** each where the row's own line names that fault's
    fix:
    - Knees that barely bend (`kneeBend/low`) take the leg push's ladder.
    - A ball met below reach (`ballContactHeight/low`) takes low contact's.
    - A hit at or past the top of the reach (`contactHeight/high`,
      `ballContactHeight/high`, "keep the toss in front so you never lean
      back") takes contact in front's.
  - **Ladders of their own:**
    - Release too low: fingertip release, then the fence rail, then a swing
      at every toss.
    - Release too high, up on the toes: toss from a bend, then bend as you
      toss, then counted serves.
    - The tossing arm held up through the swing: tuck as you swing, then
      half pace, tuck the arm. This replaces "Point and hold", which told the
      player the opposite of the fix.
    - The ball falling far: the fence rail, then start the swing at the
      peak, then a swing at every toss. Why: the toss height's cited lesson,
      which measured both the waiting and the fall.
    - Knees bent too deep: hop the line, then a quick bend and throw, then
      counted serves.
  - **The toss height ladder** coaches a toss too low and one too high alike.
    Its steps aim at one height, and its lesson names both costs. Its cue
    pointed one way, "so it rises higher than your racket can reach". It now
    says the height: "so it peaks about a racket length above your reach".
    Its spoken line went from "Toss above your reach" to "Toss to one
    height".

  Proof: `coachingCoverage.test.ts` has 29 of 29 complete, and all 690 lines
  a plan can show keep the copy rules (one used "dropping" for the tossing
  arm and was reworded).
  - All three lists are empty, so each is now a plain failing check. A
    graded miss without full coaching fails the suite, as does a drill that
    repeats its fix, or one drill for opposite problems.
  - `TWO_SIDED` names the toss height as the one shared ladder on purpose,
    and asserts its cue says neither "higher" nor "lower".
  - The ladder, lesson, guided set, programme, landing and copy suites pass.
- [x] **T1.5 The cause, from the same serve.** A cited table of partner
  readings. Proof: a high toss on the rig makes the rhythm fix name the toss;
  no partner is named that the serve didn't show.

  `lib/analysis/causes.ts`: eight pairs, each how coaches read the serve,
  marked as such, from the research brief.
  - **Slow after the trophy**, in this order:
    - a toss higher than needed: "Your toss went higher than it needs to, so
      you waited for it at the top. Fix the toss height first.";
    - the ball let fall far;
    - a stop at the top, the ungraded hitch reading.
  - **Low contact** (the fault and the ball's row) and **a bent arm at the
    hit**: a low toss.
  - **Steep shoulders**: a toss behind.
  - **A short swing from the drop**: a shallow drop.

  A partner counts only when this serve shows it:
  - a card row graded, outside its band on the named side, and not soft;
  - or the stop, read at 60 fps and above, standing still for a tenth of the
    motion or more. A tenth separates the rig's no-stop serves (95th
    percentile 0.061) from a 0.15 s stop (5th percentile 0.107).

  The stop's line says "I don’t grade that". The report says the cause under
  the fix and in the lesson, after the player's own time.

  Proof: `causes.test.ts` (4 checks).
  - Every pair names a graded miss with a fix on that side, or a fault, and
    keeps the copy rules. The ungraded stop says it is ungraded.
  - On the landing's real serve, the swing slow after the trophy with the
    toss row filed high: the fix names the toss first, on the report's page.
    - The landing's ball wasn't tracked, so the toss row is added as the
      engine files one.
    - The rig has no toss-height dial, so this half of the done-when is
      proved on real footage's card instead of the rig.
  - Nothing is named with the toss in its band, the toss soft, or the toss
    low; and with no cause, the page names none.
  - On the rig at 60 fps a 0.3 s stop at the trophy reads 0.158 of the
    motion and is named; a flowing serve reads 0.000 and isn't; at 32 fps
    no stop is read, so none is said.
- [x] **T1.6 Up to two things to work on.** A second fix only when the first
  doesn't cause it. Proof: two independent faults show two, a dependent pair
  shows one and a follow line, never three, one lime action.

  `lib/analysis/twoFixes.ts`, `secondFix`, picks the second.
  - **With a causal plan:** the plan's next fault in another body area. The
    plan already leaves out what the first fault causes.
  - **With the card-row fallback:** the next graded row a study measures,
    trusted and outside its band, in another body area.
    - A row whose cause the first is (from `causes.ts`) isn't listed. In its
      place: "Fix your toss height first. Ball height at contact often
      follows from it."
    - A row that is the first's own cause is skipped: it is said under the
      first already.

  On the report's own screen, under "What to do now", the second is a
  quieter row: "2, Then work on, Knee bend at trophy, Back-leg serves, 15
  serves". It opens its own lesson.
  - The plan's own rows and the existing styles; no new CSS, no lime.
  - The rest of a plan stays in the breakdown, now headed "After those, in
    order", numbered from 3.
  - Every lesson sheet opens on its fix's drill at the player's rung
    (`drillOf`), not only the first's.
  - The landing promised "two to four drills, worst first". It now says "You
    get up to two things to work on, each with steps. Each says why it
    matters and what to try first."

  Proof: `twoFixes.test.ts` (5 checks), on the landing's real serve with its
  card refiled:
  - a slow swing after the trophy and shallow knees put both on the report's
    screen;
  - a third miss stays off it, with one numbered row under the first;
  - a second in the first's own area (knees, then the push) is passed over;
  - a low toss with a low contact gives the follow line, not a second fix,
    and the line keeps the copy rules;
  - the rig's causal plan puts its next fault, the racket drop, on the
    screen.

  Seen in the dev app at phone size: the second opens its lesson, and the
  console is clean.

  Memory "two to four drills" now reads "up to two in full" (the owner,
  2026-11-30).
- [x] **T1.7 The fix is a lesson on the page.** What I saw, why it matters,
  try this and then, on the report itself. Proof: a rendering test, and the
  phone's first screen.

  Under the first fix's title, on the report itself:
  - **What I saw.** The player's own time, or the row's own line of what the
    body did ("Your arm stays straight through the drop, so the racket
    circles round your side").
  - **The cause**, when the serve shows one.
  - **Why it matters.** The lesson's first cost, with its source or its
    coaching mark.
  - **"What to do now"**, which now carries the step's how.
  - **Next steps**, the rungs after this one ("Next steps: Racket arm a beat
    behind, Half pace, keep the count, Play ten points").

  The lesson sheet opens with "Why it matters" and "All 5 steps" open. A
  closed fold had hidden the whole lesson on a first look.

  Found on the tour (`t1`): the longer fix pushed the laptop report's one
  lime action, "Start the drill", below the first screen on 06 and 07.
  - The moment card ("First serve filmed") now sits under the clip in the
    left pane on a laptop, which also fills that pane's empty foot (review
    3g); on a phone it stays where N7.6 put it.
  - Laptop lime is back to one on every report.

  Tour `t1` against `t0`, all with one lime action and no console errors:

  | Shot | Phone: screens, first-screen words | Laptop: screens, first-screen words |
  |---|---|---|
  | 02 Sample report | 1.9 → 2.3, 87 → 137 | 1.8 → 2.1, 95 → 185 |
  | 06 Fresh report | 2.4 → 2.6, 100 → 128 | 2.1 → 2.2, 128 → 166 |
  | 07 Reopened | 2.3 → 2.5, 97 → 125 | 2.1 → 2.2, 132 → 170 |
  | 07b Real footage | 2.0 → 2.4, 81 → 132 | 2.0 → 2.1, 97 → 187 |
  | 09 After a drill | 2.6 → 2.8, 124 → 145 | 2.3 → 2.5, 183 → 201 |

  The words went up because the owner asked for the why and the how, and they
  are now on the page. The phone's first screen of the real report holds the
  title, the fix, what I saw, why it matters, the score and "What to do now"
  with the step's name. The step's how sits under the fold, and the fixed
  "Start the drill" bar half covers the step's name.

  Proof:
  - `lessonOnPage.test.ts` (3 checks): a timing fix (own time, why cited to
    Tubez, the how, next steps), the landing's real fix (what I saw, why
    marked as coaching, next steps), and a named fault on the rig (its
    lesson's why, its ladder's next steps).
  - `render.test.ts`: the lesson's folds start open.

  The cut meanings from T0.1 are unchanged; they are T3.1's.
- [x] **T1.8 Today carries the fix from the first serve.** Proof: Today with
  the landing's serve stored shows "Your goal" and "Next on court".

  Built smaller than the brief said. The brief asked for a goal from any
  graded fix inside `programmeFor`, but the programme is a fault's
  throughout: weeks off its ladder, graduation judged by the diagnosis, the
  basket's drill check. A miss has none of that yet.
  - `components/FirstFixCard.tsx` instead: where no goal is planned and the
    newest report that asked for something has a fix, Today shows the same
    card.
    - "Your goal": the fix's title.
    - "Next on court": its step and reps, "step 2 of 5" on the player's own
      rung.
    - One lime action, "See how to do it", which opens that report, where the
      how and the why are under the fix (T1.7).
  - The step shows at once from the stored fix. The rung resolves once
    `fixPlan.ts` loads, imported on demand, so the misses' coaching stays
    out of the entry.
  - A refused clip, or a serve with nothing to fix ("Keep serving like
    this"), brings no card. A planned goal keeps its own card.

  Proof: `firstFixToday.test.ts` (3 checks).
  - Today with only the landing's serve stored shows "Your goal: Hitting
    elbow at drop" and "Next on court: Swing from behind your back, 10
    swings", with "See how to do it".
  - The rig's planned goal shows one goal card, not two.
  - A refused clip, or nothing to fix, shows none.

  Seen in the dev app at phone size: "Your goal: Time from trophy to
  contact, Next on court: Count it out loud, 10 swings, step 2 of 5". One
  lime action on the first screen, and a clean console on a fresh load.

  Not reached:
  - A miss goal has no weeks, graduation or filmed check. Those wait on
    judging a serve by a row: in its band, past the player's noise.
  - Today still says "84 typical score" from one serve (T3.4).

## Wave 2: a comparison you can read

- [x] **T2.1 Say what it is, and what to look at.** A heading, a line naming
  the difference, and choices that say what they are.

  `SideBySide` now says what the player's serve is next to.
  - **The heading:** "Your racket drop next to a good serve" (or "... when
    you had it right", "... your best serve", "... your last serve").
  - **Under it, the fix's own row in words**, beside a serve that has it
    right: "Look at hitting elbow at drop. Yours: arm swings straight. A good
    serve: arm folded in an L."
    - It comes from the row's `readout` and `target`.
    - It shows only where that row is out of its band at that moment, and
      only beside the good serve or the player's own done-right serve.
  - **The choices** read "Compare it with:", then "A good serve", "Done
    right", "Your best", "Your last".
  - **The model's caption** is "A good serve, from a lab". Its line under the
    pair now says it is a real one, captured in a lab, one to learn from and
    not the only right one.

  Proof: `comparison.test.ts` (2 checks, on the landing's real serve): the
  heading, the look line and the lab caption are on the report; no look line
  without a row; and the choices say what they are. `lookFor.test.ts` and
  `render.test.ts` read the new heading.
- [x] **T2.2 Your own video on the left.** The player's own frame, cropped and
  painted; the mannequin only as a stated fallback. Proof: rendering tests
  and the tour on the real report.

  Where the clip is on the device (fresh, kept or the sample's) and the read
  places the body on it (`pictureBody`), the comparison's left picture is the
  player's own frame at the chosen moment.
  - It is `RevealStage` reused: the same crop to the body, the grade, and the
    fix's part painted coral, keyed by moment so a chip re-seeks it.
  - It is captioned "You, from your video".
  - Otherwise it is the tracked body, captioned "You". With a clip kept but
    nothing to place the body on it (a report pruned to its poses), it says
    "You, as tracked".
  - While both serves play together, the tracked body moves with the other
    one.

  Proof: `comparison.test.ts` (2 more checks).
  - A kept clip draws the player's own frame, captioned theirs.
  - No clip draws the tracked body.
  - A pruned report with a clip draws the tracked body, said as tracked.

  Seen in the dev app on the real-footage report at phone size: the racket
  drop on the player's own video, the elbow painted, beside the good serve.
  The Trophy chip re-seeks it and the heading follows. Clean console.

  The model is still drawn from the app's own camera, not from where the
  phone stood (T2.3).

  Found on the live site after Wave 2: the sample report's left picture said
  "You, from your video" over someone else's serve. Its footage is now
  captioned "This serve, from its video" (`sample`), and
  `comparison.test.ts` holds that the sample's caption never says "your
  video".
- [x] **T2.3 The model from where your phone stood.** Turned to the player's
  view and scaled to them. Proof: three camera angles on the rig.

  `lib/figure/modelView.ts`. The good serve is a motion capture, so it can be
  filmed from any bearing (`filmMocap`).
  - **The match:** the player's own picture, standing ready, gives a view
    sign: shoulder spread, hip spread and facing, signed and over the body's
    height. The model's picture standing ready is filmed from each of 24
    bearings (`modelReadyAt`), and the closest is the bearing the comparison
    films the model from (`modelBearingFor`).
  - **The cost:** 11 to 27 ms. An unreadable picture keeps the app's side-on
    view.
  - **Scaling** was already there: both figures are placed by the same
    `fit`, so the difference is the serve.
  - **The caption** names the view: "A good serve, from a lab, seen from the
    side", "seen from an end of the court" or "seen at an angle".
    - It is named by the court, not the body. A server stands sideways, so
      "from the front" would describe the opposite of the picture.
    - It never says which end. On the real-footage report, filmed from
      behind, the first naming said "the net end": a pose read of someone
      facing away often swaps left and right, and the picture alone can't
      tell the ends apart.
    - The match itself holds, since the model is laid out as the player's
      picture was read. Only a name would be wrong, so names stop at what the
      picture settles.

  Proof: `modelView.test.ts` (3 checks).
  - On the rig, the matched model is off by 0.028, 0.013 and 0.047 of the
    body's height at cameras 90°, 45° and 0°. Side-on would be off by 0.046,
    0.036 and 0.148. All are within 0.05, and none is worse than side-on.
  - The end of the court and the side are told apart; no name says front,
    behind or net.
  - With nothing to read, the model stays side-on.

  Seen on the real-footage report: the model turned to an angle beside the
  player's own frame, captioned so, with a clean console.
- [x] **T2.4 A ghost, measured before adopting: not adopted.** The model's
  outline over the player's frame, labelled. Adopt it only if the tour shows
  it reads.

  Measured before drawing anything. The model was filmed from the matched
  bearing (T2.3), and distances are in the body's height.
  - **Anchored at the feet and scaled to the player's height** (the brief's
    ghost), at the racket drop: the torso is off by 0.13 to 0.18, about as
    much as the hitting arm (0.15 to 0.21). That holds on the real-footage
    serve and the rig at 90° and 45°. The outline would show the whole body
    in the wrong place, and the fault would be lost in it.
  - **Fitted to the player's torso** (scale, turn and shift on the shoulders
    and hips), the fairest anchor. The torso lines up (0.015 to 0.038), but
    the arm's difference doesn't follow the fault:
    - the real serve's straight arm through the drop reads 0.043;
    - the rig's shallow drop 0.118;
    - a rig drop deeper than the fault, near clean, 0.149.
  - An outline would show one good serve's style as if it were the player's
    fault.

  So the comparison stays two bodies side by side: the player's own footage
  and the model filmed from their view, with the fix's part, or a tapped
  check's, lit on both. `OWNER-STEPS.md` now says this was measured and not
  adopted, and that it can be asked for anyway.
- [x] **T2.5 A timing fault gets a timing picture.** Real time from the
  trophy, with bars of "about" times. Proof: the rig's slow-after-trophy dial,
  and the bars equal the engine's timings to within a frame.

  When the first fix is about time (the trophy to the hit, or the racket drop
  to the hit), the report hands the comparison the span (`measuredSpan`, the
  structured half of T1.2's `measuredLine`).
  - **Two bars under the pair,** "From the trophy to the hit":
    - "You: about 0.42 s, give or take 0.03 s", in coral;
    - "A good serve: about 0.37 s, give or take 0.02 s", in lime.
    - Each is its own time over that span; the error is one frame of its own
      film. The bars are inline-styled divs, so no new CSS.
  - **Play ("Play both serves in real time")** runs each serve on its own
    clock from the span's start, slowed alike to 0.35, and holds 0.3 s at
    the end.
    - The quicker serve reaches the hit first and waits (`realTime.ts`,
      `frameAfter`), instead of the shared timeline that put both at every
      moment together and hid the fault.
    - A slow-motion clip's stretch is taken out.
  - The look line is skipped when the row's words for this serve and for a
    good one are the same.

  Proof: `comparison.test.ts` (2 more checks), on the rig's slow-after-trophy
  dial, a 0.3 s stop at the trophy at 60 fps (row 44.5% against its
  42% top).
  - The bar is the engine's own trophy-to-hit time to within a frame:
    "about 0.75 s, give or take 0.02 s", against "Done right: about 0.42 s".
  - In real time, the quick serve is at the hit on its own time and the slow
    one isn't. Every frame is its own clock's to within a frame, and a
    four-times-stretched clip lands on the same frame.

  Seen in the dev app at phone size: the bars, and mid-play the good serve at
  the hit before the player's. Clean console.
- [x] **T2.6 One row of moments on a laptop.**

  The three players in the laptop's left pane each take an optional
  `onMoment`: `PosePlayer` for a fresh read, `KeptVideo` for a kept clip and
  `TrackPlayer` for a stored swing.
  - Their own chips report the moment chosen, and the comparison follows it
    (`follow`).
  - Where that pane has a player with chips (`watchChips`), the comparison
    draws no row of its own (`chips={false}`). On a phone it keeps its row.

  Proof:
  - `comparison.test.ts`: on a laptop the comparison has no "Moment to
    compare" row and the page still has its row of moments; on a phone the
    comparison keeps its own.
  - In the dev app at 1440 by 900 on the real-footage report, the clip's
    Trophy chip moved the comparison from "Your racket drop next to a good
    serve" to "Your trophy next to a good serve". A fresh load's console is
    clean.
  - Landed in one commit with T2.7, since both change `SideBySide`.

- [x] **T2.7 A check row shows its part.** Proof: an interaction test.

  Each check under the comparison is a button: same layout, inline-styled
  to a 44 px target, `aria-pressed`.
  - A tap lights that row's part on both bodies (`rowParts`), in place of the
    fix's: coral on the player's own footage or tracked body, lime on the
    good serve.
  - A second tap puts the fix's part back.
  - The footage is keyed by moment and lit row, so it repaints.
  - The checks are the fix's moment's, so the moment stays.

  Proof:
  - `comparison.test.ts`: every one of 8 check rows, on real footage and the
    rig at two moments, is a button with a part to light.
  - In the dev app: tapping "Hand under the elbow" pressed it and lit the
    hand on both bodies; a second tap unpressed it. Clean console.

## Wave 3: a first-time player knows where they are

- [x] **T3.1 Nothing is cut off.** Meanings open in the top layer, and the
  "Everything I measured" cards' headlines aren't clipped mid-sentence.
  Proof: T0.1 reports no meaning cut and no words clipped, on any shot.

  - **`Term`'s meaning** is drawn on the page's top layer, a portal to
    `body` positioned fixed by the word. It sits under the word, or above
    where there is no room below, and is moved in from either side to stay 8
    px inside the screen. It follows on scroll and resize.
    - The box that cut it no longer contains it: the score card, the
      picture's caption, a word at the right edge.
  - **The card headlines** lost their two-line clamp and show in full.
  - **The tour's probe** finds a meaning by the id its word controls, so a
    meaning drawn away from its word is still measured.

  Proof: set `t3` re-shoots every screen T0.1 flagged.
  - The reports (02, 06, 07, 07b, 09), the lesson, the basket and Today, at
    both sizes, show no meaning cut and no words clipped. That covers "A
    solid serve to build on", "Likely", "trophy", "racket drop", "Platform
    stance" and the `.fcard-headline` lines.
  - The rows cut are T3.2's.
  - Seen at 1440 by 900: the score's meaning opens in full under the card,
    on `body`, with a clean console.
- [x] **T3.2 A row that scrolls says there's more.** Proof: T0.1 reports no cut
  item without a fade.

  The three rows that scroll sideways fade over their last 32 px: the clip's
  moment chips (`.watch-moments`), Today's serve cards (`.serve-cards`) and
  the comparison's chips (`.side-phases`).
  - An item cut at the edge now reads as "more this way". End padding lets
    the last item scroll clear of the fade.
  - It is one rule in `controls.css`, which the first screen already loads.
  - The comparison's lit chip, which sat under the fade at "Racket drop",
    scrolls itself clear of it. It uses the clip chips' own `scrollToShow`,
    allowing for the fade, and again once the row is laid out (a
    `ResizeObserver`), since the report's stylesheet arrives after the row
    mounts. A chip already in view stays put.

  Proof: set `t3` re-shot at both sizes. Its report, Today, lesson and basket
  shots show no row cut without a fade; the probe passes a masked row by
  design. Seen at phone size: "Trophy, Racket drop, Contact, Fi…" with the
  lit chip clear and the last fading. Clean console.

  The gate caught the mask written as `#000`: a colour is named only in
  `tokens.css` (`styleTokens.test.ts`). A mask reads only opacity, so it
  uses `var(--ink)`. Split stylesheets stay at 19.38 kB gzip of 20.
- [x] **T3.3 One name per fault, everywhere.** Proof: a test finds every
  screen's words agree, for every fault.

  The three names already came from three tables:
  - what's wrong: `VERDICT_TABLES.flaws[flaw].title`, which the report, the
    court screen and Progress lead with;
  - what to do: `GOAL_TITLE`, Today's goal;
  - what was measured: the row's label, in the check rows, with the body's
    readout beside it.

  The gap was Today. Its goal never said which fault it was for, so "Keep
  your tossing arm up" and "Your tossing arm comes down early" read as two
  things. Under the goal, Today now says "Because your tossing arm comes down
  early." (`becauseLine`). That is the same title, from the same table the
  first screen already loads.
  - A fix from a card row was already one name: Today's card, the report's
    title and the check row all use the row's label.
  - Its drill names are drills, and T1.2 removed the one that repeated its
    fix.

  Proof: `faultNames.test.ts` (2 checks).
  - Every fault with a goal has a because line in its own title, within the
    copy rules.
  - For the rig's planned fault (toss arm), the report, the court screen,
    Today (goal and because line) and Progress all carry "Your tossing arm
    comes down early".

  Tour `t3`: Today shows the line under the goal, one lime action, nothing
  cut.
- [x] **T3.4 Today after the first serve.** It shows the next step and the way
  back to the report, and no "typical" until three serves.

  - **The next step and the way back** came with T1.8's card. "Your goal:
    Hitting elbow at drop", "Next on court: Swing from behind your back, 10
    swings, step 2 of 5", and "See how to do it" opens that report.
  - **"Typical score"** needs serves to be typical of. Under three it reads
    "score so far".
  - **The tour** has the shot T0.3 said it lacked: `10b-today-first`, the
    landing's real serve stored, then back to Today.

  Proof:
  - `firstFixToday.test.ts`: one serve shows "score so far" and no "typical
    score", plus the way to the report; three serves show "typical score".
  - Tour `t3`, `10b-today-first`: phone 1.4 screens and 66 words on the
    first screen, laptop one screen. One lime action, nothing cut, no
    console errors.
  - Scored: Act on it 2 → 7. The next step and its first move are on the
    first screen; the why and the how are one tap away in the report.
  - The lime "First serve filmed" card above it is older, a card rather than
    a button, so the lime count stays at one.
- [x] **T3.5 A key to the first report.** Three lines, on the first report
  only.

  Above "Work on this next", a player's first report now says how to read it:
  "How to read this: The picture is your serve at the moment that matters,
  with the part to work on in coral. Under it, what to work on and how;
  further down, your serve next to a good one."
  - **"Got it"** puts it away for good (`reportKeySeenAt` in prefs).
  - **It never shows** on a second report or on the sample.
  - **It takes no lime.** It is a note with a link button, so the page keeps
    one lime action.
  - **It names the layout it is on.** A laptop shows no picture over the fix,
    so there it reads "On the left, your serve to play, then the moment that
    matters beside a good serve, with the part to fix in coral. On the right,
    what to work on and how." It leads the left pane (T3.7). Over the fix it
    had pushed "Start the drill" to 923 px, under a 900 px screen.
  - **Without a comparison** (locked, or no moment to compare), the key drops
    its clause about one.

  Proof: `reportKey.test.ts`.
  - A first report has the key above the fix, in two sentences that pass the
    copy rules, with "Got it".
  - It is gone on a second report, once put away, and on the sample.
  - On a laptop it names both panes, passes the copy rules, and heads the
    left pane, once.
  - Seen at phone size on the landing's real serve: three lines under the
    paused picture, then the fix. Clean console.
  - Its cost: phone first reports grow 0.1 to 0.2 screens (06: 2.8 → 3,
    07b: 2.6 → 2.8).
- [x] **T3.6 Headings that answer a player's questions.**

  The Wave 1 and 2 headings already answer them, in the order a player asks:
  - what to work on: "Work on this next";
  - how to do it: "What to do now";
  - how mine compares: "Your contact next to a good serve" (or whichever
    moment is chosen);
  - everything else: "Everything I measured".

  This item pins that order, so a later heading can't break it. Proof:
  `reportKey.test.ts` finds the four headings in that order on the landing's
  real serve.
- [x] **T3.7 The laptop report uses its width.** Proof: the width measure
  rises, and no column is empty for a screen.

  **The pictures sit on the left, the words on the right.** The left pane had
  the clip, held in view, then nothing below it. The comparison sat in the
  right pane, under the fix, a screen away from the row of moments that moves
  it (T2.6).
  - **The left pane** now holds the clip, then "Your racket drop next to a
    good serve" under it, so the chips that move both sit between them.
  - **The right pane** holds the number, the fix, the one action, and "First
    serve filmed". That card no longer pushes the action down, so it is back
    beside it.
  - **The left pane is held in view only when it fits.** With the comparison
    in it, a pane taller than the window would keep its foot out of reach, so
    it scrolls with the page (`:not(:has(> .side))`).

  **The width measure did not rise, and can't.** On a laptop the report
  already spans the 1200 px its container allows: 0.81 of 1440, against a
  ceiling of 0.83. What the empty column cost was height. The tour now
  measures it as "panes off by": how far, in screens, one pane runs past the
  other, read off the page's layout.

  Tour `t3`, laptop, before → after (each one lime, nothing cut, no console
  errors):

  | Shot | Screens tall | Panes off by |
  |---|---|---|
  | 02-sample-report | 2.2 → 1.7 | 0.5 |
  | 06-report-fresh | 2.3 → 2.2 | 0.8 |
  | 07-report-reopened | 2.3 → 2.2 | 0.8 |
  | 07b-report-real | 2.2 → 1.8 | 0.4, from 1.2 |
  | 09-report-after-drill | 2.7 → 2.2 | 0.6 |

  No pane runs a screen past the other. Width use holds at 0.79 to 0.81.

  Proof:
  - `reportKey.test.ts`: on a laptop the comparison is under the clip in the
    left pane, after "Watch your serve", and the fix is not in it. A phone
    keeps the comparison under "What to do now". The stylesheet puts the
    pane in column 1, and holds it in view only without the comparison.
  - In the dev app at 1440 by 900 on the landing's real serve:
    - "Start the drill" ends at 814 px;
    - the page is 1626 px tall, from 2108;
    - the left pane ends at 1570, the right at 1175;
    - the console is clean.
- [x] **T3.8 Progress in plain words.**

  Read through on the history demo, two of Progress's lines read as a code
  rather than as something a player says, and one ran on past its full stop:
  - **The fault rows.** "Gone on 0 of your last 6. A drill check needs 4."
    is now "Still there on all of your last 6 serves. Gone on 4 of 6 in a
    check moves you up a step."
    - With the mark reached: "Film a check: 4 of 6 like this moves you up a
      step."
    - A row never claims a pass, since only a check moves a step.
  - **The fault rows' step.** A player on a ladder had ", step 2 of 5" tacked
    on after the line's full stop ("…needs 4., step 2 of 5"). The step is now
    inside the sentence: "…moves you up from step 2 of 5."
  - **The grid's key.** "I frame your last six" is now "the box holds your
    last six".

  The chart's "New scoring" label stays. The sentence under the chart already
  says what it means. The rest of Progress already reads as sentences, for
  example "Friday, your 4 serves scored 78 to 82" and "Fastest serve: about
  85 mph, likely 79 to 90".

  Proof:
  - `faultRows.test.ts`: every line over 1, 2 and 6 serves, every mark,
    trend and step (100 lines) is whole sentences, at most 25 words each,
    within the copy rules, with no "drill check" and no bare "of your last 6".
    The plan's own example comes out word for word.
  - Tour `t3`, `12-progress`: phone 2.8 screens, laptop 1.7. One lime,
    nothing cut. Seen in the dev app at phone size. Clean console.
- [x] **T3.9 The first-time path is a test.** It walks from an empty device,
  inside `npm run release`.

  `scripts/first-time-path.mjs` walks it in a fresh browser at phone size:
  the landing, the sample report, back, a real serve uploaded and read, its
  report, back, then Today.
  - **The serve** is the landing's own clip (`landing/serve.mp4`, the
    licensed bench serve), so the walk needs nothing outside the build.
  - **It asks of every screen** what a first-time player needs:
    - a heading that says where you are;
    - one lime action at most;
    - the next step named in words;
    - a way back, on every screen under the first.
  - **It is the fourth gate of `npm run release`**, after offline, and runs
    on its own against the dev server. `RELEASE_BREAK=first-time path` fails
    it on purpose, as the other gates do.

  Proof:
  - `npm run release` passes every gate: "✓ first-time path — 5 screens,
    each with a heading, one lime at most, a way back and the next step".
    That is on the built app, with the real read of the uploaded serve.
  - The probe can fail. With the headings removed and the lime action
    cloned, it read no heading and two lime actions.

  The walk, on the built app:

  | Screen | Heading | Lime | Way back | Next step |
  |---|---|---|---|---|
  | The landing | "Film one serve. See what to fix first." | Film my serve | (the first) | "Film my serve" |
  | The sample report | "Hitting elbow at drop" | Film your serve | Back | "What to do now: Swing from behind your back" |
  | The check | "Checking your serve" | none | Cancel | "About a minute or two" |
  | Its report | "Hitting elbow at drop" | Start the drill | Back | "What to do now: Swing from behind your back" |
  | Today | "Today" | See how to do it | (the first) | "Next on court: Swing from behind your back" |

## Wave 4: the close

- [x] **T4.1 The close.** Re-shoot the tour, rescore every screen on the
  eight questions, update `STATUS.md`, push, and check the live site.

  Set `t4` in `docs/elevate/gallery/`, the whole tour at both sizes: 54 shots,
  none failed. On every shot:
  - one lime action or none;
  - nothing cut off, by a box, a meaning or a row;
  - no text under 14 px, and nothing scrolls sideways;
  - no console errors;
  - no laptop pane runs a screen past the other (the most is 0.8).

  **Against `t0`**, the shots Teach changed:

  | Shot | Phone: screens, first-screen words | Laptop: screens |
  |---|---|---|
  | 02 Sample report | 1.9 → 2.4, 87 → 137 | 1.8 → 1.7 |
  | 06 Fresh report | 2.4 → 3, 100 → 141 | 2.1 → 2.2 |
  | 07 Reopened | 2.3 → 2.9, 97 → 138 | 2.1 → 2.2 |
  | 07b Real footage | 2.0 → 2.8, 81 → 138 | 2.0 → 1.8 |
  | 08 Lesson sheet | 2.3 → 2.9, 70 | 2.1 → 2.2 |
  | 09 After a drill | 2.6 → 3.1, 124 → 145 | 2.3 → 2.2 |
  | 10b Today after a first serve | new: 1.4, 66 | new: 1 |
  | 22 Basket | 2.5 → 3.1, 100 → 141 | 2.3 → 2.2 |

  The cost is on the phone: a report is half a screen to most of a screen
  taller. That is the coaching now on the page: the lesson under the fix, a
  second fix, and a comparison that says what it shows. A laptop report is
  as tall as before or shorter, since the pictures moved beside the words
  (T3.7).

  **The rescore.** Every screen on all eight questions, from `t4`'s shots at
  both sizes. The seven carry over from `t0` where Teach didn't touch the
  screen. A bold number is changed.

  | Screen | Purpose | Action | Mine | Width | Words | Visuals | Taps | Act on it |
  |---|---|---|---|---|---|---|---|---|
  | 01 Landing | 9 | 8 | 5 | 7 | 7 | 5 | 9 | 8 |
  | 02 Sample report | 8 → **9** | 7 | 6 | 7 → **8** | 7 | 8 | 9 | 3 → **7** |
  | 03 Camera’s first-time card | 9 | 8 | – | 6 | 9 | 7 | 9 | 8 |
  | 04 Filming guide | 9 | 8 | – | 8 | 8 | 8 | 7 | 8 |
  | 05 Checking a clip | 9 | 9 | 8 | 6 | 7 | 7 | 10 | – |
  | 06 Fresh report | 8 → **9** | 8 | 7 → **8** | 8 → **9** | 7 | 7 → **8** | 9 | 5 → **8** |
  | 07 Report, reopened | 8 → **9** | 8 | 7 → **8** | 8 → **9** | 7 | 7 → **8** | 9 | 5 → **8** |
  | 07b Report on real footage | 8 → **9** | 8 | 9 | 8 → **9** | 7 | 8 → **9** | 9 | 3 → **8** |
  | 08 Lesson sheet | 8 | 7 | 7 | 8 | 8 | 9 | 7 → **8** | 7 → **8** |
  | 09 Report after a drill | 8 → **9** | 7 | 7 | 8 → **9** | 7 | 6 → **7** | 9 | 6 → **8** |
  | 10 Today | 8 | 9 | 6 → **7** | 7 | 8 | 6 | 9 | 7 → **8** |
  | 10b Today, after a first serve | 8 | 9 | 7 | 7 | 8 | 6 | 9 | 7 |
  | 11 Today’s session sheet | 8 | 8 | 6 | 8 | 7 | 7 | 9 | 7 |
  | 12 Progress | 8 | 8 | 8 | 8 | 8 → **9** | 7 | 9 | 4 → **6** |
  | 13 Settings | 8 | 9 | – | 8 | 8 | – | 9 | – |
  | 13b Settings, never chosen | 8 | 9 | – | 8 | 8 | – | 9 | – |
  | 14 Court screen | 8 | 8 | 6 | 8 | 7 | 5 | 10 | 6 |
  | 14b Court screen on real footage | 8 | 8 | 8 | 7 | 7 | 6 | 10 | 4 |
  | 15 Court, refused | 9 | 9 | – | 5 | 8 | 4 | 10 | 8 |
  | 15b Court, refused: not all in the picture | 9 | 9 | – | 8 | 8 | 7 | 10 | 9 |
  | 16 Court, strain | 8 | 8 | 6 | 8 | 6 | 5 | 10 | 6 |
  | 17 Court, a fault moving | 8 | 8 | 7 | 8 | 8 | 5 | 10 | 7 |
  | 18 Guided set | 8 | 8 | 6 | 8 | 8 | 5 | 10 | 8 |
  | 19 Guided set, passed | 7 | 8 | 6 | 8 | 7 | 5 | 9 | 8 |
  | 20 Practice video, checked | 7 | 8 | 5 | 6 | 7 | 6 | 7 | 5 |
  | 21 Practice video, before | 9 | 8 | – | 6 | 7 | 7 | 9 | 7 |
  | 22 Basket | 7 | 8 | 6 | 8 | 7 | 6 | 9 | 5 → **7** |
  | **Mean** | **8.3** | **8.1** | **6.8** | **7.6** | **7.5** | **6.5** | **9.1** | **7.3** |

  `t0`'s means were 8.2, 8.1, 6.6, 7.4, 7.4, 6.4, 9.1 and 6.3. "Act on it"
  rises from 6.3 to 7.3. The four reports that scored 3 to 6 now score 7
  or 8. Each now says what to work on, why it matters, what to do now with
  its first step and the steps after it, and what to look at beside a good
  serve.
  - **Words hold at 7 on the reports.** The lines are plainer, but there
    are more of them on a phone's first screen (about 140 from 80 to 100).
  - **Progress (4 → 6)** now says what moves you up. Its rows still have no
    button of their own.

  **Still open:**
  - **The court screen on real footage (14b, Act on it 4).** With no drill
    under way it names the fault, "Hitting elbow at drop", and not its
    first move. The report's cue, "Bend the elbow and lead up with it",
    would fit under the title.
  - **The width measure.** The report sits at its container's ceiling,
    0.81 of 0.83 on a 1440 px laptop (T3.7).
  - **The coach's read** of the 21 new lessons and ladders, and 60 fps
    serves, are the owner's (`docs/next/OWNER-STEPS.md`).
- [x] **T4.2 The court screen says the first move.** Asked for by the owner
  after the close, from its first open item.

  On court (hands-free on), the screen a player walks back to named the
  fault in big type and stopped there. Under the fault it now says what to
  change on the next serve, a size down and still readable from the fence
  (`lib/courtMove.ts`):
  - **a named fault** gets its goal, Today's own title for it: "Your tossing
    arm comes down early", then "Keep your tossing arm up";
  - **a fix led by a measurement** gets its fix's first sentence, the line
    the report puts under the title: "Hitting elbow at drop", then "**Bend
    the elbow** and lead up with it, racket head down behind your back.";
  - **read aloud**, the move follows the fault.

  It is left out where it would be wrong or twice:
  - in a guided set, where the big line is this serve's verdict on the
    drill the player chose;
  - on a clean serve, where "Keep serving like this" is the whole of it;
  - off court, where the why under the title already says it.

  Proof:
  - `courtScreen.test.ts` (3 new checks):
    - every fault's move is its goal (13). Every measurement's is a whole
      first sentence of its fix (29), within the copy rules.
    - on court, the real serve says "Bend the elbow and lead up with it…",
      with the cue in bold. The rig says its fault's goal.
    - there is no move in a guided set, on a clean serve, or off court.
  - Tour `t4`, re-shot for the court screens: phone 14b is one screen, 76
    words, one lime, nothing cut.

  Rescored, Act on it:
  - 14b, 4 → 7, and 14 and 16, 6 → 7. The next serve's change is on the
    screen a player walks back to.
  - The mean goes from 7.3 to 7.5.
