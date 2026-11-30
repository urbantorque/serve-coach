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

- [x] **V1.1 The comparison.**

  | Before | After |
  |---|---|
  | "A good serve, from a lab, seen from an end of the court" | "A good serve". Its dotted word opens: "A real serve recorded in a sports lab, turned to face the way you did in your video. That player's serves score about 85 here." When the player's stance can't be read, it says "shown from the side because I couldn't tell which way you faced". |
  | "You, from your video" / "You, as tracked" / "This serve, from its video" | "You" / "You, traced from your video" / "The sample serve" |
  | "Yours, Nov 2, without this fault" | "You on Nov 2, without this fault" |
  | "You: about 0.50 s, give or take 0.04 s" / "A good serve: about 0.35 s, give or take 0.02 s" | "You: about half a second" / "A good serve: about a third of a second" |
  | "Coral is what I saw on you. Lime is where to get to." | gone: the "Look at…" line above the pictures already says what to compare |
  | "The good serve is a real one, captured in a lab: one to learn from, not the only right one." | gone: where it comes from is the caption's meaning |

  **Honesty moves, nothing is removed:**
  - **Where the good serve comes from**, and which way it faces, is one tap
    away.
  - **A time is still "about".** Its exact figure is in "Everything I
    measured".
  - **"That player's serves score about 85 here"** is measured.
    `LAB_SERVES` (`src/lib/scoreScale.ts`) holds V0.4's numbers, and
    `scoreScale.test.ts` films the six committed lab serves as the bench
    does and holds them to it. They score 82 to 85 there, picked for their
    extremes and stored compressed, so the range in code is 82 to 86, and
    what a player reads is the median, "about 85".
  - **The caption's meaning is linked only on that caption.** A glossary
    entry may now say `auto: false`, so "a good serve" elsewhere doesn't
    turn into a link.

  **How times are said:** `secondsSaid` (`src/lib/spokenTime.ts`).
  - It uses the nearest simple fraction within a tenth of the time, then
    tenths, then "just under" or "just over".
  - `spokenTime.test.ts`: 0.5 s reads "about half a second" and 0.35 s
    "about a third of a second". Every time from 40 ms to 1.2 s reads with
    no digits. Times a player could tell apart read apart.

  Proof:
  - `comparison.test.ts`: the caption has a meaning to open. No line glues
    a source or a colour key. The bars use `secondsSaid` and no
    hundredths. The captions are "You", "You, traced from your video" and
    "The sample serve".
  - In the dev app at phone size: the caption reads "A good serve", and its
    meaning opens on a tap. Clean console in a fresh tab.
  - The habit count falls from 33 to 28.
- [x] **V1.2 Names a player uses.**

  A measurement now has two names, both in its one table (`METRICS`):
  - **Its label says what to look at.** It is a noun phrase that opens with
    "Your", so it works as a row's name, after "Look at", and as a
    sentence's subject ("Your knee bend drifts across 6 serves").
  - **Its title says the miss, per side,** as a sentence. It heads the
    report when that row leads.

  It took three tries:
  - **Bare nouns** ("Elbow in the racket drop", "Knee bend") didn't read
    after "Look at".
  - **"How…" clauses** ("How far your knees bend") did, but read badly as a
    sentence's subject. They also pushed two lines over 25 words, where
    `cue()` trims a line, and that cut a consistency headline off at "so I."
    and a Progress note at "the one.".
  - **"Your…" noun phrases** work both ways, at six words or fewer.

  | Before | Label now | Title now (the side the owner's serve missed) |
  |---|---|---|
  | Hitting elbow at drop | Your elbow in the racket drop | Your arm stays straight in the racket drop |
  | Time from trophy to contact | Your swing after the trophy | Your racket pauses at the top of the swing |
  | Knee bend at trophy | Your knee bend | Your knees barely bend |
  | Release height | Your release point | You let go of the ball too low |
  | Arm extension at contact | Your arm at the hit | Your arm is still bent when you hit |
  | Contact point in front | Your contact point | You hit the ball over or behind your head |
  | Tossing arm timing | Your tossing arm | (a named fault's own title) |

  Every one of the 18 labels changed, and 25 sides that can lead the report
  have a title.

  **What follows from it:**
  - **A fix led by a row carries the row's id** (`focus.row`).
    `focusRowOf` finds the row by it in the report, the fix plan and the
    court figure. Each of those had matched the title to the label. A report
    saved before still finds its row by its old title.
  - **Today's goal says what to do.** For a fix from a row, the goal is the
    cue its fix leads with, in bold: "Your goal: Bend the elbow", then
    "Because your arm stays straight in the racket drop." That is the same
    shape as a named fault's goal (Teach T3.3). A report saved before keeps
    its old title as the goal.
  - **The second fix is titled the same way.** Its "caused by the first"
    line read "Fix your {title} first. {label} often follows from it.",
    which a sentence title can't stand. It now reads "This is also why you
    meet the ball below full reach. Fix this first, and that often sorts
    itself out."
  - **The landing's stored read and its fixture are rewritten:** rows by
    id, focus by `pickFocus`. So the sample says "Your arm stays straight
    in the racket drop", and the landing card says it too.
  - **Two lint rules learned the new names.** A noun ending in "ing" isn't a
    gerund ("Your swing after the trophy"). A label that opens with "Your"
    isn't a possessive glued in front of a label.
  - **"The ball drops a long way"** was caught by the rule that "drop" means
    only the racket drop. It reads "falls".

  Proof:
  - `playerNames.test.ts` (4 checks):
    - every label opens with "Your", is six words at most, and passes both
      lints after "Look at";
    - every study row's side with a fix has a title, as a sentence, ten
      words at most, passing both lints;
    - a fix finds its row by id, and an old report by its title;
    - Today's goal is the fix's cue, with its because line.
  - In the dev app on the landing's real serve:
    - the report leads with "Your arm stays straight in the racket drop";
    - the comparison says "Look at your elbow in the racket drop.";
    - Today reads "Your goal: Bend the elbow" with its because line.
- [x] **V1.3 The report's lines.**

  | Before | After |
  |---|---|
  | How to read this: The picture is your serve at the moment that matters, with the part to work on in coral. Under it, what to work on and how; further down, your serve next to a good one. | How to read this: The picture is your serve, paused where the problem shows, with the problem area marked. Below it is what to work on and how, then your serve next to a good one. |
  | (laptop) On the left, your serve to play, then the moment that matters beside a good serve, with the part to fix in coral. … | On the left, your serve to play, then it next to a good serve, paused where the problem shows. On the right, what to work on and how. |
  | From the trophy to the hit took you about 0.42 s, give or take 0.03 s. | From the trophy to the hit, you took about four tenths of a second. |
  | How coaches teach it, not a measurement. | Coaches teach this; no study has measured it. |
  | Fixes ordered for club level. Not your level? | I've put the fixes in order for a club player. Not you? |
  | I measured this video, but I don't trust the results. Numbers from footage this hard to see look like real ones. | I measured this video, but the footage was too hard to see for me to trust the numbers. |
  | Measured on this device from 69 tracked frames. Nothing was uploaded. | Measured on this phone. Nothing was uploaded. |
  | Measured on this device. Nothing was uploaded, and the video is kept on this phone only. | Measured on this phone. Nothing was uploaded, and the video stays on this phone. |
  | … and the video itself was never saved. | … and the video was never saved. |

  **Honesty, said differently:**
  - **A time rounds to tenths,** past the read's own error, which is a
    frame, so "about" carries it. `measuredSpan` still holds the exact time
    and its error. The test now checks the error there (a frame at 30 fps,
    a quarter of one in four-times slow motion), not in the words.
  - **The level names a player:** "a club player", "a strong club player",
    "a league player", "a player still learning".

  **Left for Wave 2:** "Why it matters" lines such as "Skilled servers told
  to lower the tossing arm at a different time met the ball with a more bent
  hitting arm." They are the lessons' own claims, rewritten with their
  ladders.

  Proof:
  - `missCoaching`, `lessonOnPage`, `render` and `reportKey` hold the new
    lines.
  - The habit count falls from 28 to 23.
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
