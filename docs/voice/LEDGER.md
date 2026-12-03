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

  **Settled in its own session** (`5ee04e6e`, merged into `main` at the
  owner's word on 2026-12-03). It was the tour, not the app: the court
  screen never leaves early.
  - **The cause.** The tour shot on a fixed clock from the page's load. On
    the first load after Vite recompiled changed source, a court-screen demo
    took nearly four seconds to put its screen up, so the shot caught the
    landing underneath. Read by hand a second later, the page had moved on
    to Today.
  - **The fix.** A shot can now name `ready`, what its screen draws once
    it's up, and the tour waits for it. Shots 14 to 19 use it, and 18 and 19
    wait on the drill line only a guided set draws.
  - **The shots.** `t4`'s 18 was re-taken at both sizes. Voice's own sets
    `v1` to `v3` caught the guided set already, on a warm server.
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
- [x] **V1.4 Today, Progress and the court screen.**

  | Before | After |
  |---|---|
  | That's your lower back in 3 of your last 3 sessions. | I've warned you about your lower back in each of your last 3 sessions. |
  | Your upper body has tipped sideways as you hit in 3 of your last 3 sessions. | … in each of your last 3 sessions. ("3 of your last 6" stays as it is.) |
  | This fault is closer to fixed than on your last serve. | This fault is smaller than on your last serve. |
  | Your usual score each time you play, as a range, not one lucky serve. | Your usual score each time you play, as a range across your serves. |
  | Based on your own serves, and more often than chance. It shows what goes together, not what causes what. | Found in your own serves, more often than chance would give. It shows what tends to go together; it can't say what causes what. |
  | A dash means the change is too small to count: filming the same serve twice could give it. Some areas need a bigger change than others to count. | A dash means the change is too small to trust: filming the same serve twice could move it that much. |
  | A longer bar means steadier serves: it grows as your best and worst serve in one video get closer. The number is the score gap between them. | A longer bar means your serves in that video were more alike. The number is the gap between your best and worst score. |
  | 46 average over 19 serves | 46 on average, over 19 serves |
  | Small figures: the model at each drill's moment, and your last serve by the check. | The small figures show each drill on a model serve, with your last serve beside the check. |
  | the 12 a sample checks | the 12 serves a sample checks |

  Today's and the court screen's other lines already read as a coach's
  (V0.3: 7 and 8).

  Proof: `courtScreen`, `progress`, `progressDashboard` and `pictures`
  hold the new lines.
- [x] **V1.5 The glossary.**

  Two meanings described the app rather than the serve. The rest already
  read as a coach's.

  | Word | Before | After |
  |---|---|---|
  | Your score | Every area of your serve against published serves, in one number. Set it against your own serves; no coach has checked it. | Every part of your serve, checked against studies and put into one number. A good serve scores about 85; no coach has reviewed the scale. |
  | Likely range | Where your speed off the racket, the one a radar reads, likely sits. Simulated serves fell inside nineteen times in twenty; no radar checked it. | The speed a radar would read off your racket probably falls in this range. On simulated serves it did, nineteen times in twenty. |

  The good serve's two meanings are new with V1.1. Every meaning passes the
  copy rules (`glossary`, 25 words at most).
- [ ] **V1.5 The glossary.**
- [x] **V1.6 The lint turns on.**

  The last 21 lines are rewritten, or found not to be a player's:

  | Before | After |
  |---|---|
  | The dashed outline is your best serve so far, lined up at the moment you hit the ball. | Your best serve so far is drawn in dashes, lined up at the moment you hit the ball. |
  | Each square is a serve, oldest first. Green means the fault wasn't there; … | Each square is a serve, oldest first, and the ones without the fault are green. … |
  | This video came with the app, not from your phone. | This video came with the app. It isn't from your phone. |
  | What good looks like (a lesson's heading) | When it's right |
  | An animated drawing of your swing, not your video. | An animated drawing of your swing, so your video stays private. |
  | It's a coaching aid, not a coach. | It helps you coach yourself; it doesn't replace a coach. |
  | A real serve from a motion capture lab, … A good one to learn from, not the only right one. | A real serve recorded in a motion-capture lab, … Good serves vary, and this is one to learn from. |
  | Skilled servers take about a third of a second from the trophy to the hit, and children still learning about half a second. | Skilled servers take about a third of a second from the trophy to the hit. |
  | Beginners wait at the top for the toss to come down, and pausing there takes some power out of the arm. | Waiting at the top for the toss to come down takes some power out of the arm. |
  | Elite servers meet the ball at about one and a half times their height, beginners lower. | Strong servers meet the ball at about one and a half times their height. |
  | The toss goes up over you, not in front. | The toss goes up over your head instead of in front. |
  | A change, not a fix yet | Changed, but still there |

  Four more are reworded the same way, among them the accuracy page's "from
  a lab" (now "from a sports lab", after the editor refused "were recorded" as passive) and "the camera, not your serve", and the plans page's "not only the
  first fix".

  **Two files are left out of the inventory, with the reason in the
  script.** The fixture plan shows only behind `?fixture`, a developer's
  switch. A fault's reason for having no demo is never rendered.

  **"Changed, but not fixed yet" was refused** by `drillLoop.test`, which
  bans "fixed" from a one-serve verdict, so it reads "Changed, but still
  there".

  Proof: `copyVoice.test.ts` now fails the gate on any line in `COPY.md`
  with a habit, naming the line and its file. 0 of 2477 lines show one,
  from 33 at V0.2.

**Wave 1, closed.** Set `v1` in `docs/elevate/gallery/`, the whole tour at
both sizes: 54 shots, none failed. Each has one lime action or none,
nothing cut or clipped, no text under 14 px and no console errors.

"Sounds like a coach", rescored from `v1`'s words, phone size:

| Screen | `t4` | `v1` | What moved it |
|---|---|---|---|
| 01 Landing | 7 | 8 | the fix is said as a miss |
| 02, 06, 07, 07b, 09, 22 Reports | 4 | 6 | the key, the names, the comparison's captions and times, the level line, the fine print |
| 08 Lesson sheet | 6 | 7 | "When it's right"; the coaching mark |
| 10b Today after a first serve | 6 | 8 | "Your goal: Bend the elbow", with its because line |
| 11 Today's session sheet | 7 | 8 | the small figures' note |
| 12 Progress | 5 | 7 | the fault rows' key, the change and steadiness keys |
| 14b Court screen on real footage | 7 | 8 | the miss, and its first move (T4.2) |
| 16 Court, strain | 6 | 8 | "I've warned you about your lower back in each of your last 3 sessions." |
| 17 Court, a fault moving | 7 | 8 | "This fault is smaller than on your last serve." |
| 21 Practice video, before | 6 | 7 | "the 12 serves a sample checks" |
| **Mean, all 27 screens** | **6.4** | **7.3** | |

**What holds the reports at 6 is Wave 2's work:**
- "Why it matters" lines such as "Skilled servers told to lower the tossing
  arm at a different time met the ball with a more bent hitting arm.";
- the line under a headline saying it a second time ("Your arm stays
  straight through the drop…");
- coaching that names a drill without what you'd feel or how you'd know.

## Wave 2: coaching a player can use on court

- [x] **V2.1 The six questions, as a test.**

  Of the six answers a fix gives, three were already in the data:
  - **why it costs** is the lesson's first cost;
  - **the feel** is the ladder's `cue`, and `say` is its short form;
  - **the drill** is the steps.

  Three were nowhere, and `Progression` now requires them, so a ladder
  without them doesn't compile:
  - **`now`:** what your body does, as your own video shows it;
  - **`know`:** how you'll know on court, without the app;
  - **`confirm`:** what the next video will be read for, starting "Film
    again and I'll check…" (or "…I'll time…").

  All 25 ladders have them: 11 named faults and 14 misses. The 7 misses
  that borrow a fault's ladder get its answers.

  **A real ball by step 2.** Four ladders opened with two steps that had no
  ball:
  - **the timing fault:** the sock, then counting out loud (V2.2);
  - **the rushed swing:** a shadow bend, then hopping a line. The counted
    serves move up to step 2, and the back-leg serve, the way in its own
    sources name (K4), takes step 3;
  - **the racket drop:** a swing from behind the back, then the sock. Step 2
    is now "Throw from behind your back", an old ball thrown high from where
    the racket hangs. It isn't the collapsed elbow's overhead throw, so the
    two sides of the drop keep two drills (`coachingCoverage` caught the
    first try);
  - **the hand under the elbow:** the sock gives way to the loose overarm
    throws.

  Each change replaces a step rather than adding one, so a player keeps the
  step number they were on.

  Proof: `sixAnswers.test.ts` holds every ladder to all six:
  - `now` opens with "Your", "You", "After" or "In your video";
  - the first cost passes both lints;
  - `say` is six words at most, and it and the cue pass both lints;
  - a step with a real ball is in the first two (served, or a toss, a throw,
    a bounce or a hit, and never "no ball");
  - `know` passes and never leans on the app, a video or "I";
  - `confirm` says what the next video is read for.
- [x] **V2.2 The timing fault first.**

  `loadRatio/high`, from the brief's worked case.

  | | Before | After |
  |---|---|---|
  | What happens | (the row's line) You slow down or pause after the trophy… | After your toss, your racket stops behind your head before you swing up. Good servers don't stop there. |
  | Why it matters | Skilled servers take about a third of a second…, and children still learning about half a second. | Skilled servers take about a third of a second from the trophy to the hit. |
  | The feel | One smooth loop | No stop at the top |
  | Step 1 | Ball in a sock | Sock, then racket: the same loop with the sock, then the racket |
  | Step 2 | Count it out loud (no ball) | Start behind your back: from the service line, racket already hanging, swing up as the ball leaves your hand |
  | Step 3 | Racket arm a beat behind | Toss and swing as one: start the racket up as you toss |
  | Step 4 | Half pace, keep the count | Two words, no gap: say "up" as you toss and "hit" as you swing |
  | Step 5 | Play ten points | Play ten points |
  | You'll know | | The swing feels like one movement, and you hit the ball near the top of the toss instead of waiting for it to fall. |
  | Next video | | Film again and I'll time it: from the trophy to the hit should take about a third of a second. |

  Every step after the first is a served ball, and each one makes the stop
  at the top harder to keep. Counting is one step, never the plan.

  Proof: `sixAnswers.test.ts`, the timing fault:
  - the stop is named;
  - the feel is "No stop at the top";
  - no step counts out loud;
  - three served steps follow the first;
  - the know line says "one movement", and the next video is timed in
    thirds of a second;
  - no cost compares the player with children.
- [x] **V2.3 Every other ladder.**

  The other 24 ladders got their three new answers too, every line under
  both lints. Eleven "what happens" lines said their headline again word for
  word ("Your arm stays straight in the racket drop", then "Your arm stays
  straight as the racket falls…"). Those now say what the video shows,
  opening "In your video…": "In your video the racket swings round your side
  as it falls, instead of hanging down your back."

  Two "why it matters" lines were said plainly:
  - **Toss arm.** "Skilled servers told to lower the tossing arm at a
    different time met the ball with a more bent hitting arm." now reads
    "When skilled servers changed when their tossing arm came down, they met
    the ball with a more bent hitting arm."
  - **Racket drop.** "The upper arm rolling over … gives the biggest share
    of racket speed" now reads "Most of the racket's speed comes from the
    upper arm rolling over, as in a throw, and that starts with the racket
    low behind you."

  Every claim keeps its source, and the new lines are coaching, marked as
  such where they show with a source. **For the owner's coach:** the know
  lines and the new steps are the part to read first.
- [x] **V2.4 The report and the lesson show the six answers.**

  **The report's fix now reads in the order a player asks:**
  1. the headline, then what happens ("In your video…"), where the fix's
     own line or the row's insight used to be;
  2. why it matters;
  3. the feel;
  4. what to do now;
  5. you'll know it's working;
  6. what the next video checks;
  7. the next steps.

  A fix with no ladder keeps the old layout.

  **The lesson sheet** is opened to do the drill, so it keeps its shape. It
  gains what happens under its title, and "You'll know it's working" and the
  next video's check under the feel. Why it matters stays in its open fold
  below.

  **The court screen keeps its one line** (T4.2).

  Proof:
  - `sixAnswers.test.ts` renders the report for the landing's real serve
    and the rig, and finds the six in order: `now`, "Why it matters:",
    "The feel:", "What to do now", "You'll know it's working:", `confirm`.
  - `lessonOnPage` and `missCoaching` hold the new lines.
  - In the dev app at phone size on the real serve: the report and the
    lesson sheet read in that order. Clean console.
- [ ] **V2.2 The timing fault first.**
- [ ] **V2.3 Every other ladder.**
- [ ] **V2.4 The report and the lesson show the six answers.**

**Wave 2, closed.** Set `v2` in `docs/elevate/gallery/`, the whole tour at
both sizes: 54 shots, none failed, one lime action or none on each, nothing
cut or clipped, no console errors.

- **The laptop set** was shot twice. This session's dev server, on 5181
  while the guided-set session held 5180, watched that session's worktree
  under `.claude/worktrees/`. A file its build held open stopped the
  server mid-tour (EBUSY), so `vite.config.ts` now leaves `.claude/`
  unwatched.
- **Phone reports grew** by about 0.1 to 0.2 screens: 07b went from 2.8 to
  2.9, 06 from 3.0 to 3.0, 02 from 2.4 to 2.6. That is the know and
  next-video lines, less the insight line they replaced.

"Sounds like a coach", from `v2`'s words:

| Screen | `v1` | `v2` | What moved it |
|---|---|---|---|
| 02, 06, 07, 07b, 09, 22 Reports | 6 | 8 | the fix reads as six answers, from what your video shows to what the next one checks |
| 08 Lesson sheet | 7 | 8 | what happens, how you'll know, the next video's check |
| **Mean, all 27 screens** | **7.3** | **7.8** | |

"Act on it" on the reports goes from 8 to 9: what you'd feel on court is now
said, and so is what the next video will be checked for.

**What holds the reports at 8 is Wave 3's:** "84 out of 100. A solid serve
to build on" still says nothing about what 84 means or what's next.

## Wave 3: a score that explains itself

- [x] **V3.1 What a fix is worth.**

  `scoreIfFixed` (`src/lib/analysis/scoreWorth.ts`) rescores a serve with
  one row moved to the edge of its range, where it scores 70:
  - the area is rescored as the engine scores it: a weighted mean of its
    rows, leaning 30% on the weakest (`chainScore`);
  - the overall is rescored from the areas (`overallOf`);
  - nothing else moves, so it is one serve's estimate, said as "about".

  Beside it:
  - **`pointsLost`:** each area's share of the gap to 100, largest first;
  - **`nextBand`:** the next band line above a score. The band lines (85,
    70, 55) are now exported from `geometry.ts` rather than copied.

  On the real serve, fixing the elbow takes 84 to 87. On the rig, the
  tossing arm takes 75 to 78. The real serve's missing points sit in the
  swing (9.4) and the toss (3.1).

  Proof: `scoreWorth.test.ts`:
  - rescoring every area, and the overall, gives the engine's own numbers
    to the point, on both serves;
  - every row out of its range has a worth of at least 0, never more than
    the same row at the middle of its range;
  - a row in its range has none;
  - the missing points add up to the gap to 100;
  - the bands are in order.
- [x] **V3.2 The five answers on the report.**

  Under the number, a fold that starts closed, so the first screen keeps its
  one action: "What does 84 mean?". On the real serve it reads:
  1. "A good serve scores about 85 here, so 84 is 1 point short of it."
  2. "Why not 100? That would mean every part of your serve at the exact
     middle of its range, which no real serve does."
  3. "Most of the points you're missing are in your swing and your toss."
  4. "Fix the first thing on this report and this serve would score about
     87. That's a seriously good serve."
  5. Where the fix doesn't cross a band line: "The next step up is 85: a
     seriously good serve." In the top band: "This is the top band. The
     work now is serving like this every time."

  Every figure is computed:
  - 85 is `LAB_SERVES` (V0.4);
  - the worth is `scoreIfFixed` for the first fix's row, the miss's own
    or the named fault's (`faultMetric`);
  - the missing points are `pointsLost`.

  Proof: `scoreWorth.test.ts` renders the report for the real serve and
  the rig, and finds all five, with the worth equal to `scoreIfFixed` and
  the two areas equal to `pointsLost`'s first two. Every sentence passes
  the copy rules. Seen in the dev app at phone size. Clean console.
- [x] **V3.3 The band words and the glossary.**

  The band under 55 read "Plenty of easy speed to gain", praise for the
  lowest score. It now reads "Plenty to work on". The other three hold:
  - "A seriously good serve" (85 and up);
  - "A solid serve to build on" (70 to 84);
  - "Good basics, a few things to fix" (55 to 69).

  The glossary's score meaning took the anchor in V1.5: "A good serve scores
  about 85; no coach has reviewed the scale."

  **Not changed: where the bands start.** Half the lab player's serves sit
  just under 85. Whether to move the top band, or stretch the scale, is the
  owner's call, and it is in `docs/next/OWNER-STEPS.md`.
- [x] **V3.4 Progress names the next step up.**

  Under the typical score, Progress now says:
  - "The next step up is 85: a seriously good serve, 6 points above your
    typical serve.";
  - "Fixing the first thing on your latest report would be worth about 3
    points."

  In the top band, it says that instead. Both lines use `nextBand` and
  `scoreIfFixed`, on the newest report that has a fix.

  Proof:
  - `scoreWorth.test.ts` renders Progress over four stored serves and finds
    both lines.
  - Seen in the dev app on the history demo. Clean console.
- [ ] **V3.2 The five answers on the report.**
- [ ] **V3.3 The band words and the glossary.**
- [ ] **V3.4 Progress names the next step up.**

## Wave 4: the close

- [x] **V4.1 The close.**

  Set `v3` in `docs/elevate/gallery/`, the whole tour at both sizes: 54
  shots, none failed. Each has one lime action or none, nothing cut or
  clipped, no text under 14 px, and no console errors.

  **The laptop's one action.** The first `v3` laptop shots had none on any
  report: the know line, the next video's check and the next steps pushed
  "Start the drill" to 1048 px on the real serve. Two changes fixed it:
  - **Everything after the step** (how you'll know, the next video, the next
    steps, the second fix, and on a laptop the score's fold) is now its own
    section, `.hero-after`. On a laptop it sits after the action, so it
    reads step, then action, then the rest. On a phone the action is the
    pinned bar, and nothing visible changes. The real serve's action now
    ends at 874 px.
  - **The report after a drill** also shows its drill result and best
    session above the fix. There the action's top edge sits on the first
    screen and its foot about 36 px under a 900 px screen. The drill result
    said "No change yet" and then "No change I can trust yet, so keep going",
    which also argued with its own half-pace advice. It now says "After Toss
    and point, this serve sits inside your usual spread, so I can't see a
    change yet." Laptop-only spacing tweaks bought 2 px and were undone.

  **The cost on a phone:** reports are 3.0 to 3.3 screens, from 2.6 to 3.1
  at `t4`. That's the six answers and the score's fold, one line closed.

  **Every screen on the nine questions,** from Teach's close (`t4`, with
  T4.2) to `v3`. A bold number is changed.

  | Screen | Purpose | Action | Mine | Width | Words | Visuals | Taps | Act on it | Sounds like a coach |
  |---|---|---|---|---|---|---|---|---|---|
  | 01 Landing | 9 | 8 | 5 | 7 | 7 → **8** | 5 | 9 | 8 | 7 → **8** |
  | 02 Sample report | 9 | 7 | 6 | 8 | 7 → **8** | 8 | 9 | 7 → **9** | 4 → **8** |
  | 03 Camera’s first-time card | 9 | 8 | – | 6 | 9 | 7 | 9 | 8 | 8 |
  | 04 Filming guide | 9 | 8 | – | 8 | 8 | 8 | 7 | 8 | 8 |
  | 05 Checking a clip | 9 | 9 | 8 | 6 | 7 | 7 | 10 | – | 7 |
  | 06 Fresh report | 9 | 8 | 8 | 9 | 7 → **8** | 8 | 9 | 8 → **9** | 4 → **8** |
  | 07 Report, reopened | 9 | 8 | 8 | 9 | 7 → **8** | 8 | 9 | 8 → **9** | 4 → **8** |
  | 07b Report on real footage | 9 | 8 | 9 | 9 | 7 → **8** | 9 | 9 | 8 → **9** | 4 → **8** |
  | 08 Lesson sheet | 8 | 7 | 7 | 8 | 8 → **9** | 9 | 8 | 8 → **9** | 6 → **8** |
  | 09 Report after a drill | 9 | 7 | 7 | 9 | 7 → **8** | 7 | 9 | 8 → **9** | 4 → **8** |
  | 10 Today | 8 | 9 | 7 | 7 | 8 | 6 | 9 | 8 | 7 |
  | 10b Today, after a first serve | 8 | 9 | 7 | 7 | 8 → **9** | 6 | 9 | 7 → **8** | 6 → **8** |
  | 11 Today’s session sheet | 8 | 8 | 6 | 8 | 7 | 7 | 9 | 7 | 7 → **8** |
  | 12 Progress | 8 | 8 | 8 | 8 | 9 | 7 | 9 | 6 → **8** | 5 → **8** |
  | 13 Settings | 8 | 9 | – | 8 | 8 | – | 9 | – | 8 |
  | 13b Settings, never chosen | 8 | 9 | – | 8 | 8 | – | 9 | – | 8 |
  | 14 Court screen | 8 | 8 | 6 | 8 | 7 | 5 | 10 | 7 | 8 |
  | 14b Court screen on real footage | 8 | 8 | 8 | 7 | 7 | 6 | 10 | 7 | 7 → **8** |
  | 15 Court, refused | 9 | 9 | – | 5 | 8 | 4 | 10 | 8 | 8 |
  | 15b Court, refused: not all in the picture | 9 | 9 | – | 8 | 8 | 7 | 10 | 9 | 8 |
  | 16 Court, strain | 8 | 8 | 6 | 8 | 6 → **8** | 5 | 10 | 7 | 6 → **8** |
  | 17 Court, a fault moving | 8 | 8 | 7 | 8 | 8 | 5 | 10 | 7 | 7 → **8** |
  | 18 Guided set | 8 | 8 | 6 | 8 | 8 | 5 | 10 | 8 | 8 |
  | 19 Guided set, passed | 7 | 8 | 6 | 8 | 7 | 5 | 9 | 8 | 8 |
  | 20 Practice video, checked | 7 | 8 | 5 | 6 | 7 | 6 | 7 | 5 | 7 |
  | 21 Practice video, before | 9 | 8 | – | 6 | 7 | 7 | 9 | 7 | 6 → **7** |
  | 22 Basket | 7 | 8 | 6 | 8 | 7 → **8** | 6 | 9 | 7 → **9** | 4 → **8** |
  | **Mean** | **8.3** | **8.1** | **6.8** | **7.6** | **7.9** | **6.5** | **9.1** | **8.0** | **7.9** |

  `t4`'s means were 8.3, 8.1, 6.8, 7.6, 7.5, 6.5, 9.1, 7.5, 6.4.
  - **Words:** 7.5 → 7.9.
  - **Act on it:** 7.5 → 8.0.
  - **Sounds like a coach:** 6.4 at V0.3, then 7.3 after Wave 1, 7.8 after
    Wave 2, and 7.9 now.
  - **The reports went from 4 to 8.** They now say what your video shows,
    why it matters, the feel, the step, how you'll know, what the next video
    checks, and what the score means.

  **The words that changed:** `docs/voice/BEFORE-AFTER.md`, written by
  `node scripts/copy-before-after.mjs 5aa22364`. 118 lines went and 242
  came, against `COPY.md` at Wave 0. More came than went, because the six
  answers are new lines.

  **Left for the owner** (`docs/next/OWNER-STEPS.md`):
  - a coach's read of the new coaching, the timing fault first;
  - where the score's bands start;
  - a read of `BEFORE-AFTER.md`, marking any line that still doesn't
    sound like a person.
