# Voice ledger

The brief, what the code does today and every item in full are in
`PROMPT.md` beside this file. Tick an item here when its commit lands, with
what it turned out to be and how it was proved. A measured "not adopted" is
a result.

## How a screen is scored

Each screen is scored from 1 to 10 on Teach's eight questions (purpose,
action, that's mine, width, words, visuals, taps, act on it), written out in
`docs/teach/LEDGER.md` and `docs/elevate/LEDGER.md`. Voice adds a ninth:

- **Sounds like a coach.** Could every line on this screen be said aloud by
  a good club coach, to this player, in these words? 10 means yes, every
  line. 1 means it reads as generated: glued phrases, "X, not Y" turns, the
  app talking about itself, numbers no player can use.

## Wave 0: measure the words and the scale

- [x] **V0.1 Every line a player can read, in one place.**

  `scripts/copy-inventory.mjs` writes `docs/voice/COPY.md`: 2456 lines in
  163 files.
  - **How it reads them.** It parses each file with the TypeScript compiler
    and keeps:
    - the words between tags;
    - prose attributes (`aria-label`, `title`, `alt`, `placeholder`);
    - string and template literals that read as prose. A template's values
      are written `{…}`.
  - **Which files.** Only those the app reaches from `src/main.tsx`. A
    first pass over all of `src/` brought in labelling and test tooling that
    no player sees, such as `groundTruth.ts` and `fixturePlan.ts`.
  - **One loss, on purpose.** Single words on their own (a chip, "Trophy")
    are left out as indistinguishable from tokens. The words between tags
    keep theirs.
  - **No line numbers.** Lines are listed in source order, once per file,
    so the file changes only when the words do.

  | Where | Files | Lines |
  |---|---|---|
  | The report | 6 | 193 |
  | Today | 1 | 35 |
  | Progress | 1 | 60 |
  | The court screen | 1 | 26 |
  | Checking a serve | 1 | 25 |
  | A practice video | 1 | 44 |
  | Information pages | 1 | 122 |
  | Shared components and sheets | 59 | 507 |
  | Coaching and grading tables | 24 | 843 |
  | Other words from `src/lib` | 68 | 601 |

  Proof: `copyVoice.test.ts` runs `copy-inventory.mjs --check` in the gate,
  so a change to the words that isn't in `COPY.md` fails. It also finds the
  four lines the owner flagged.
- [x] **V0.2 The machine's habits, as lint.**

  `machineIssues` (`src/lib/analysis/machineVoice.ts`) checks seven
  habits. It lives beside `voice.ts`, not in it, because `voice.ts`
  ships and these run only in the tests.
  - **not-turn:** "X, not Y", only where the sentence describes something.
    A coach's contrast is an instruction and stays ("Move the toss, not your
    body").
  - **glued-source:** "from a lab", "captured in", "tracked frames".
  - **self-talk:** "the tracker", "the engine", "no coach has checked",
    "this card".
  - **colour-key:** "Coral is…", "Green means…".
  - **too-precise:** two decimal places, "give or take".
  - **placeholder:** "the moment that matters", "the part to fix", "where
    to get to", "what good looks like".
  - **child-compare:** "children", "beginners".

  The first cut flagged 65 lines, a third of them wrongly:
  - a coach's contrasts such as "Tilt from the shoulders, not the lower
    back";
  - "the app" on the terms page;
  - dev tooling.

  Narrowed, it flags 33.

  **Baseline:** 33 of 2456 lines show a habit.
  - By habit: not-turn 11, glued-source 4, self-talk 2, colour-key 5,
    too-precise 3, placeholder 6, child-compare 4.
  - By area: the report 15, the coaching tables 6, other `src/lib` 6,
    information pages 3, Progress 2, shared components 1.

  **What the lint can't see.** These are only the habits a pattern can
  catch. Most of what the owner means is tone, such as "Hitting elbow at
  drop" as a name, or "Why it matters: Skilled servers told to lower the
  tossing arm at a different time met the ball with a more bent hitting arm."
  That needs reading, which is V0.3.

  Proof: `copyVoice.test.ts`. Each habit is caught on the owner's examples
  and on none of seven lines a coach would say. The baseline is noted on
  every run, as warnings until V1.6.
- [x] **V0.3 A ninth question for every screen: "Sounds like a coach".**

  Scored from every phone screen's words. The tour now records each
  screen's text in its log (`text`, set `t4` re-shot at phone size), so a
  set can be read line by line.

  | Screen | Sounds like a coach | What pulls it down |
  |---|---|---|
  | 01 Landing | 7 | "Hitting elbow at drop" as the fix's name |
  | 02 Sample report | **4** | as 07b |
  | 03 Camera's first-time card | 8 | |
  | 04 Filming guide | 8 | |
  | 05 Checking a clip | 7 | "After a few serves I'll know this phone's own pace" |
  | 06 Fresh report | **4** | the key, "Why it matters: Skilled servers told to lower the tossing arm at a different time…", the comparison's caption and colour note, "Off target: Tossing arm timing Arm comes down early", "Fixes ordered for club level. Not your level?", "Measured on this device from 69 tracked frames" |
  | 07 Report, reopened | **4** | as 06 |
  | 07b Report on real footage | **4** | as 06, with "Look at hitting elbow at drop. Yours: arm swings straight." and "How coaches teach it, not a measurement." |
  | 08 Lesson sheet | 6 | "Why it matters" and its source line; the "Feel" and "Too hard?" lines read well |
  | 09 Report after a drill | **4** | as 06 |
  | 10 Today | 7 | "likely 80 to 92 … Not checked against a radar." |
  | 10b Today after a first serve | 6 | the goal is a fault's name, "Hitting elbow at drop", where a goal says what to do |
  | 11 Today's session sheet | 7 | "Small figures: the model at each drill's moment, and your last serve by the check." |
  | 12 Progress | 5 | the change key ("A dash means…"), the steadiness key ("A longer bar means…"), "46 average over 19 serves", "as a range, not one lucky serve" |
  | 13 Settings | 8 | |
  | 13b Settings, never chosen | 8 | |
  | 14 Court screen | 8 | |
  | 14b Court screen on real footage | 7 | the fault's name |
  | 15 Court, refused | 8 | |
  | 15b Court, refused: not all in the picture | 8 | |
  | 16 Court, strain | 6 | "That's your lower back in 3 of your last 3 sessions." |
  | 17 Court, a fault moving | 7 | "This fault is closer to fixed than on your last serve." |
  | 18 Guided set | 8 | scored from `t0`'s shot (below) |
  | 19 Guided set, passed | 8 | |
  | 20 Practice video, checked | 7 | "Most serves: Struck at full racket reach." |
  | 21 Practice video, before | 6 | "the 12 a sample checks" |
  | 22 Basket | **4** | as 06 |
  | **Mean** | **6.4** | |

  **The screens a player reads longest score lowest.** Every report (02, 06,
  07, 07b, 09, 22) scores 4. Filming, settings and the court screen read
  well. The report's lines are where the work is.

  **Found by the tour, not fixed here.** Shot 18, the guided set, has shown
  the landing since some change after `t0`.
  - `?demo=guided` opens the court screen, then leaves it for Today inside
    a second, with no console error.
  - `?demo=guided-done` stays.
  - Neither the demo route nor the court screen's leaving code has changed.
  - It is outside Voice's words, so it is reported to the owner rather than
    chased here.
- [x] **V0.4 What a good serve scores here.**

  The bench now records each serve's overall score (`overall` in
  `src/dev/mocap/report.ts`).

  Run: `npm run bench:mocap -- --quick`, the Bath set filmed from the guide's
  placement at 30 fps. It is one skilled right-handed player, real serves in
  motion capture, and 40 of the 42 serves complete.
  - **Overall: median 85, range 83 to 86.**
  - **Bands:** 24 serves "A seriously good serve" (85 and up), 16 "A solid
    serve to build on".
  - **No fault named on any of them.**

  For comparison, the landing's real serve scores 84, and the owner's own
  serve 82.

  **What it means for the score's explanation (Wave 3):**
  - **A good serve scores about 85 here,** and a fault-free one tops out at
    86. 100 is every measurement at the exact middle of its range, which no
    real serve reaches.
  - **The owner's 82** is three points under a skilled player's typical
    serve: close, with one or two things off.
  - **The "seriously good" line, 85, runs through the middle** of the
    skilled player's own serves. Whether it should sit a point or two lower,
    or the scale be stretched so a skilled serve reads in the 90s, is a
    product decision. It goes to the owner with V3.3 and isn't made here.

## Wave 1: words a coach would say

- [ ] **V1.1 The comparison.**
- [ ] **V1.2 Names a player uses.**
- [ ] **V1.3 The report's lines.**
- [ ] **V1.4 Today, Progress and the court screen.**
- [ ] **V1.5 The glossary.**
- [ ] **V1.6 The lint turns on.**

## Wave 2: coaching a player can use on court

- [ ] **V2.1 The six questions, as a test.**
- [ ] **V2.2 The timing fault first.**
- [ ] **V2.3 Every other ladder.**
- [ ] **V2.4 The report and the lesson show the six answers.**

## Wave 3: a score that explains itself

- [ ] **V3.1 What a fix is worth.**
- [ ] **V3.2 The five answers on the report.**
- [ ] **V3.3 The band words and the glossary.**
- [ ] **V3.4 Progress names the next step up.**

## Wave 4: the close

- [ ] **V4.1 The close.**
