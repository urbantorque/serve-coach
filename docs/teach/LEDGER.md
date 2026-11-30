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

- [ ] **T0.1 The tour catches cut-off boxes.** It opens every dotted word and
  flags a meaning clipped by an ancestor, and a sideways row cut with no fade.
  Proof: the laptop report's score card is flagged on a re-shot `t0`.
- [ ] **T0.2 A coaching coverage report.** It lists the parts of a fix each of
  the 29 misses has, any drill that repeats its fix, and any drill given for
  both sides of one measurement. It starts as notes and becomes a failing
  check after Wave 1.
- [ ] **T0.3 The baseline scores.** `t0`'s 26 screens scored on all eight
  questions.

## Wave 1: coaching you can act on

- [ ] **T1.1 One shape for a fix** (`FixPlan`). Proof: every one of the 29
  misses builds one, and every line passes `voice.ts`.
- [ ] **T1.2 Timing first: the owner's fix.** Trophy to contact and drop to
  contact, both ways, with the player's own time beside Tubez 2021's. Proof:
  complete in T0.2; the drill no longer repeats the fix.
- [ ] **T1.3 The arm and the racket.** Elbow at the drop, hand under the
  elbow, a drop too deep, the arm at contact, shoulder tilt.
- [ ] **T1.4 The legs and the toss.** Knee bend, release height, the ball
  falling far, contact at the top of the reach, the tossing arm held too
  long. Proof: T0.2 fails on a gap, and passes.
- [ ] **T1.5 The cause, from the same serve.** A cited table of partner
  readings. Proof: a high toss on the rig makes the rhythm fix name the toss;
  no partner is named that the serve didn't show.
- [ ] **T1.6 Up to two things to work on.** A second fix only when the first
  doesn't cause it. Proof: two independent faults show two, a dependent pair
  shows one and a follow line, never three, one lime action.
- [ ] **T1.7 The fix is a lesson on the page.** What I saw, why it matters,
  try this and then, on the report itself. Proof: a rendering test, and the
  phone's first screen.
- [ ] **T1.8 Today carries the fix from the first serve.** Proof: Today with
  the landing's serve stored shows "Your goal" and "Next on court".

## Wave 2: a comparison you can read

- [ ] **T2.1 Say what it is, and what to look at.** A heading, a line naming
  the difference, and choices that say what they are.
- [ ] **T2.2 Your own video on the left.** The player's own frame, cropped and
  painted; the mannequin only as a stated fallback. Proof: rendering tests
  and the tour on the real report.
- [ ] **T2.3 The model from where your phone stood.** Turned to the player's
  view and scaled to them. Proof: three camera angles on the rig.
- [ ] **T2.4 A ghost, measured before adopting.** The model's outline over the
  player's frame, labelled. Adopt it only if the tour shows it reads.
- [ ] **T2.5 A timing fault gets a timing picture.** Real time from the
  trophy, with bars of "about" times. Proof: the rig's slow-after-trophy dial,
  and the bars equal the engine's timings to within a frame.
- [ ] **T2.6 One row of moments on a laptop.**
- [ ] **T2.7 A check row shows its part.** Proof: an interaction test.

## Wave 3: a first-time player knows where they are

- [ ] **T3.1 Meanings are never cut off.** Proof: T0.1 reports none, on any
  shot.
- [ ] **T3.2 A row that scrolls says there's more.** Proof: T0.1 reports no cut
  item without a fade.
- [ ] **T3.3 One name per fault, everywhere.** Proof: a test finds every
  screen's words agree, for every fault.
- [ ] **T3.4 Today after the first serve.** It shows the next step and the way
  back to the report, and no "typical" until three serves.
- [ ] **T3.5 A key to the first report.** Three lines, on the first report
  only.
- [ ] **T3.6 Headings that answer a player's questions.**
- [ ] **T3.7 The laptop report uses its width.** Proof: the width measure
  rises, and no column is empty for a screen.
- [ ] **T3.8 Progress in plain words.**
- [ ] **T3.9 The first-time path is a test.** It walks from an empty device,
  inside `npm run release`.

## Wave 4: the close

- [ ] **T4.1 The close.** Re-shoot the tour, rescore every screen on the
  eight questions, update `STATUS.md`, push, and check the live site.
