# Voice: refining the app's words, coaching and score

Written 2026-11-30 at 5fbb2fd7, after Teach closed. Item ids start with V.

**To start it:** read this file and `STATUS.md`, write `LEDGER.md` beside
this file from Part 3, and begin with Wave 0. Work through the items one by
one: one gated commit each, ticked in the ledger with what it turned out to
be and how it was proved.

---

## Part 1. What the owner said

The owner tested the live app after Teach. Teach worked: they said the app
is better. Their next three points are about the words.

1. **The words read as machine-written.** Across the whole app, many lines
   are confusing, or sound like an AI wrote them rather than a person. Their
   example is the caption under the comparison's model: "A good serve, from
   a lab, seen from an end of the court". Nobody would write that.
2. **The coaching isn't practical.** Their example: the report measured
   "From the trophy to the hit: you about 0.50 s, a good serve about
   0.35 s". It then told them to "Count it out loud: swing without a ball,
   counting out loud: one as your arms go up, two at the top, three as you
   hit." A player can't feel a seventh of a second by counting. Nothing says
   what their body is doing wrong in that time, or how they'd know they had
   fixed it.
3. **The score doesn't explain itself.** What does 82/100 mean? How does a
   player get to 100, or should they even try? What is the next step up to
   work towards?

More words won't fix these. Fewer, better ones will.

---

## Part 2. What is true in the code today

Start here, so the work begins from facts rather than from a fresh search.

### 2a. The caption is glued together from parts

`src/screens/report/SideBySide.tsx:199` builds the model's caption as
`` `A good serve, from a lab${view ? `, ${view}` : ''}` ``. `view` comes from
`viewName` in `src/lib/figure/modelView.ts:88-90`, which returns "seen from
the side", "seen from an end of the court" or "seen at an angle".

Each part was added for a reason:
- "from a lab" is honesty: it is a recording, not a coach's ideal;
- the view is Teach T2.3: the model is turned to match the player's camera.

Glued together, the parts make a sentence no one would say. The same
comparison also says:
- "Coral is what I saw on you. Lime is where to get to." (`SideBySide.tsx:313`);
- "The good serve is a real one, captured in a lab: one to learn from, not
  the only right one." (`SideBySide.tsx:377`);
- the timing bars: "You: about 0.50 s, give or take 0.04 s"
  (`SideBySide.tsx:306`).

### 2b. The timing ladder doesn't connect to the measurement

The timing fault is `'loadRatio/high'` in
`src/lib/analysis/missCoaching.ts:156`: slow after the trophy, the racket
pausing at the top. Its ladder:
1. swing a ball in a sock;
2. count it out loud;
3. racket arm a beat behind;
4. half pace, keep the count;
5. play ten points.

The cue, "Keep the racket moving in one smooth loop", is sound coaching for a
hitch. What fails is the link:
- Nothing tells the player what their body does in the extra 0.15 s: the
  racket stops behind their head and waits for the ball.
- No drill is built to make that stop impossible.
- No step says how the player can tell, on court and without the app, that
  the stop has gone.

The lesson's "why it matters" also compares an adult club player with
children: "Skilled servers take about a third of a second from the trophy to
the hit, and children still learning about half a second." (line 190).

Every one of the 29 misses (`MISS_COACHING`) and the 13 faults' ladders
(`progressions.ts`) needs the same check. Teach made them complete. Voice
makes them usable on court.

### 2c. The score has no explanation a player can use

How it is built today:
- **Each measurement** is scored against its study's range
  (`src/lib/analysis/geometry.ts`). Anywhere inside the range is 70 to 100:
  70 at the edge, 100 at the centre. Outside it falls from 69 towards 30.
- **Each area** is a weighted mean of its measurements, leaning on the
  weakest (`chainScore`).
- **The overall** is a weighted mean of the areas (`overallOf`,
  `coaching.ts:1373`).
- **The words under the number** come from `VERDICT` in
  `src/components/statusLabels.ts:133`:
  - 85 and up: "A seriously good serve";
  - 70 to 84: "A solid serve to build on";
  - 55 to 69: "Good basics, a few things to fix";
  - under 55: "Plenty of easy speed to gain".
- **Tapping the words** gives the glossary's meaning
  (`src/lib/glossary.ts:25`): "Every area of your serve against published
  serves, in one number. Set it against your own serves; no coach has
  checked it."

What this means for a player's questions:
- **"What does my 82 mean?"** Every area is inside or near its range. Most
  sit at the edge, not the centre.
- **"Can I get to 100?"** 100 means every measurement at the exact centre of
  its range. No real serve does that, and none needs to.
- **The app can't say what a good serve scores on its own scale.** Nobody
  has run the lab serves through the scorer and written the number down. The
  Bath set behind `npm run bench:mocap` can answer it.
- **"What moves me up?"** The data to answer it already exists:
  `scoreBreakdown` (`src/lib/analysis/breakdown.ts`) knows each area's share
  of the overall and what its weakest row costs. Rescoring the serve with one
  measurement moved to the edge of its range gives "fix this and you'd score
  about N", as arithmetic on the player's own serve.
- **"What's the next step up?"** Nothing on the report or Progress names the
  next band, how far away it is, or which fix gets there.

### 2d. The copy rules catch length and jargon, not the machine's habits

`cueIssues` in `src/lib/analysis/voice.ts` holds every line to these rules:
- 25 words and 2 sentences at most;
- no hedging or filler openers;
- no tech or coach jargon;
- no passive voice;
- no raw measurements;
- "drop" means only the racket drop.

It doesn't catch the habits that make lines read as machine-written:
- **Turns of the form "X, not Y".** "One to learn from, not the only right
  one." "How coaches teach it, not a measurement."
- **Phrases glued together.** "A good serve, from a lab, seen from an end of
  the court."
- **Talk about the app's own sources.** "Measured on this device from 69
  tracked frames." "No coach has checked it."
- **Abstract nouns where a body part belongs.** "The moment that matters."
  "The part to fix."
- **Colour as instruction.** "Coral is what I saw on you. Lime is where to
  get to."
- **Labels that are nouns stacked up.** "Hitting elbow at drop." "Time from
  trophy to contact." "Release height."
- **More precision than a player can use.** "0.50 s, give or take 0.04 s."
- **Rules of three, and colons pivoting a sentence.**

### 2e. More lines read through, to show the range

Each of these is on a screen today. Some are fine for what they say but read
as written by a system:
- Report:
  - "Why it matters: A straight arm swings the racket round your side, so it
    has less room to speed up behind you. How coaches teach it, not a
    measurement."
  - "Fixes ordered for club level. Not your level?"
  - "Paused at the racket drop".
  - "How to read this: The picture is your serve at the moment that matters,
    with the part to work on in coral." (Teach T3.5, so Teach's own words
    are in scope too.)
- Progress:
  - "A dash means the change is too small to count: filming the same serve
    twice could give it. Some areas need a bigger change than others to
    count."
  - "A longer bar means steadier serves: it grows as your best and worst
    serve in one video get closer. The number is the score gap between
    them."
  - "Arm extension at contact scores fine but changes the most, across 3
    videos. Make it steady after you fix the one above."
  - "46 average over 19 serves".
- Today and Progress: "Your upper body has tipped sideways as you hit in 3 of
  your last 3 sessions."
- The check rows: "Time from trophy to contact: Slow start, fast swing".
- The score: "Plenty of easy speed to gain", the band under 55, which reads
  as praise for a score that low.

### 2f. The honesty rules are partly why the lines are stiff

The standing rules say:
- times and speeds say "about" with their error;
- a model figure says it is the model;
- a lesson's claim says whether it is a study or coaching.

Each rule is right. The habit of putting all of it in the headline is what
reads as machine-written.

Voice keeps every rule and moves where each one is said:
- **The headline says it the way a coach would.** "About half a second.
  Good servers take about a third."
- **The exact figure, its error and its source** sit one tap away, in the
  same words a careful coach would use.
- **Nothing honest is deleted.** Only the line it sits on changes.

---

## Part 3. The work

### The bar for words

Write the way a good club coach talks to a player at the side of the court.
Read every line aloud and ask: would a coach say this, to this player, in
these words?
- **Talk to the player about their serve.** Use "you" and body parts: arm,
  elbow, racket, legs. Not about the app, its data or its sources.
- **One idea per sentence.** If a sentence needs a colon or a "not" to turn
  it, it is two sentences or it is padding.
- **Name things the way players do.** For example "Your elbow at the drop"
  for "Hitting elbow at drop", and "Where you let go of the ball" for
  "Release height". Fault names
  stay one per fault (Teach T3.3): change them in the names table, never on
  one screen.
- **Round numbers to what a player can feel or use.** "About half a second"
  instead of "0.50 s, give or take 0.04 s". A third of a second against half
  a second is a difference a player can picture. The exact figure stays in
  "Everything I measured".
- **Say a source once, quietly, where a player would look for it.** "Good
  serve" is the caption. Where it comes from is a tap away: "Recorded in a
  sports lab, filmed from the same side as you."
- **No line describes the screen's own colours or layout,** except the one
  key on a first report, and that one rewritten to the same bar.
- **Keep the coach's "I" only where a coach would say it.** "I measured your
  toss", yes. "I frame your last six", no.

### The bar for coaching

Every fix answers these six questions, in this order, in a player's words.
A ladder that can't answer one is not done.
1. **What your body does now,** as you would see it in your own video. "Your
   racket stops behind your head and waits for the ball."
2. **Why it costs you,** in one adult sentence, with no comparisons to
   children or beginners. "Starting again from a stop throws away the speed
   your legs gave you."
3. **The one feel to go for,** short enough to say to yourself between
   serves. "No stop at the top."
4. **A drill on court,** with a ball from step 1 or 2, where to stand and how
   many. Shadow swings can be the way in. The drill itself uses a ball.
5. **How you'll know it's working, without the app.** What you feel, hear or
   see. "You hit the ball near the top of your toss, not after it has
   dropped." "Your partner can't see a pause."
6. **How the app will confirm it:** the next video's reading, in the same
   words as the report. "From the top of your swing to the hit: about a
   third of a second."

**Each drill must act on the measured fault.** If the measurement is time,
the drill has to change time: make the stop impossible, or make it something
the player notices. Counting aloud can be one step. It can't be the plan.

**Worked case, the timing fault, as a model to follow and not to copy:**
- **What happens:** "After your toss, your racket stops behind your head
  before you swing up. Good servers don't stop. You take about half a
  second from there to the hit; they take about a third."
- **The feel:** "No stop at the top."
- **Ways in:**
  - swing a ball in a sock, then the same loop with the racket;
  - serve with the racket already behind your back, from the service line;
  - toss and swing as one movement, with no stop between them;
  - toss lower, so there is nothing to wait for (only where the toss is
    high);
  - a partner calls "stop" if they see a pause.
- **On court you'll know** when the swing feels like one movement, and you
  meet the ball near the top of the toss instead of waiting for it to fall.

Source every drill as Teach did (`lessons.ts`, `SOURCES`), and invent none.
Where the sources run out, say "how coaches teach it" in the tap layer, not
in the headline.

### The bar for the score

A player looking at their number can answer five questions without leaving
the report.
1. **What does 82 mean?** Its band in plain words, and the scale anchored to
   real serves: what a good serve scores here, measured (V0.4), and where
   most club serves land.
2. **Why isn't it 100?** One sentence: 100 is every part of the serve at the
   exact middle of its range. Nobody serves that, and the goal is the next
   band.
3. **Where are the points going?** The two or three areas that cost the
   most, from `scoreBreakdown`, in the fault names the report already uses.
4. **What moves me up?** The fix worth the most, with "worth about N points"
   from rescoring this serve with that measurement moved into its range.
   Arithmetic on the player's own numbers, said as an estimate.
5. **What's next?** The next band, its number and its words, and which fix
   gets there: "85 is where a serve reads as seriously good. Fix your elbow
   at the drop and this serve would score about 86."

Progress then carries the same answer over time: the typical score, the next
band, and the gap closing or not.

Also review:
- **the four band words.** "Plenty of easy speed to gain" for a score under
  55 must go.
- **the glossary's "score" meaning.**

### What doesn't change

- **The look and scope:**
  - the dark skin (DESIGN.md);
  - one lime action per screen;
  - serves only;
  - nothing leaves the device.
- **Honesty:**
  - an unsupported reading is never graded;
  - an estimate is said as one;
  - a model figure is never passed off as the player.
  Part 2f moves where these are said; nothing honest is removed.
- **The copy rules in `cueIssues`:** 25 words and 2 sentences a line, no
  hedging, and "drop" only for the racket drop. Voice adds rules to them and
  takes none away.
- **One name per fault** (Teach T3.3), changed only in its table.
- **Budgets:**
  - entry chunk 385 kB raw, 132 kB gzip;
  - split CSS 20 kB gzip;
  - `App.tsx` under 1200 lines.
- **Colours** are named only in `tokens.css`.
- **The gate:** `npm run typecheck && npx eslint . && npm run build && npm
  test`, and `npm run release` for a wave's close.
- **Commits and pushes:**
  - commit as `44911368+urbantorque@users.noreply.github.com`, ending with
    the co-author line;
  - push `main` and `main:apex`;
  - check https://urbantorque.github.io/serve-coach/ by way of Today, where
    the update lands.
- **Never run prettier.** The repo has no config, and it rewrites whole
  files.
- **Every "done when" is something a machine can prove.** Anything that
  needs a person goes in `docs/next/OWNER-STEPS.md`.

### Wave 0: measure the words and the scale

- **V0.1 Every line a player can read, in one place.** A script,
  `scripts/copy-inventory.mjs`, writes `docs/voice/COPY.md`: every string a
  player can see, grouped by screen and by source file, with where it is
  used. It reads:
  - the coaching tables (`coaching.ts`, `missCoaching.ts`,
    `progressions.ts`, `ladderSteps.ts`, `lessons.ts`, `verdict.ts`,
    `glossary.ts`, `statusLabels.ts`, `phrases.ts`);
  - the JSX text in `src/screens` and `src/components`.

  *Done when* it runs in the gate and its counts are in the ledger.
- **V0.2 The machine's habits, as lint.** `cueIssues` gains checks for the
  patterns in Part 2d:
  - "X, not Y" turns;
  - glued provenance ("from a lab", "captured in", "on this device from");
  - the app talking about itself;
  - colour as instruction;
  - precision past what a player can use (two decimal places, "give or take"
    on the main surface);
  - abstract placeholders ("the moment that matters", "the part to").

  Run them over `COPY.md` and record the baseline count per pattern and per
  screen. They warn, not fail, until Wave 1 brings each to zero.
- **V0.3 A ninth question for every screen: "Sounds like a coach".** Score
  every screen of tour set `t4` from 1 to 10. 10 means every line could be
  said aloud by a good coach. 1 means it reads as generated. Write the
  scale beside Teach's eight in the ledger.
- **V0.4 What a good serve scores here.** Run the scorer over the lab serves
  (`npm run bench:mocap`, Bath set) and the landing serve. Record the spread
  of overall scores, and where the model serve sits. That is the anchor for
  "what does 82 mean". If the lab serves don't score high, say so: the bands
  may need recalibrating, and that is the owner's call.

### Wave 1: words a coach would say

- **V1.1 The comparison.** Rewrite the caption, the colour note, the lab
  note and the timing bars to the bar for words. The source and the error
  go into a tap. *Done when* the comparison's lines pass the V0.2 lint with
  no warnings, and its tests still prove the view and the timing.
- **V1.2 Names a player uses.** Rewrite the check rows' labels and readouts,
  in their one table, so each is how a player would name that part of their
  serve. *Done when* every label passes the lint and `faultNames.test.ts`
  still holds one name per fault.
- **V1.3 The report's lines.** Rewrite:
  - the key;
  - "why it matters" and its source line;
  - the level line;
  - the paused-at line;
  - "Everything I measured" and its footnotes.
- **V1.4 Today, Progress and the court screen,** line by line from
  `COPY.md`.
- **V1.5 The glossary.** Every dotted word's meaning, rewritten to the bar.
- **V1.6 The lint turns on.** The V0.2 checks fail the gate, with zero left
  in `COPY.md`. *Done when* the gate holds the whole inventory to them.

### Wave 2: coaching a player can use on court

- **V2.1 The six questions, as a test.** A coverage test checks that every
  fault ladder and every miss ladder answers all six (bar for coaching). It
  checks for fields, not phrasing:
  - what you do now;
  - why it costs;
  - one feel;
  - an on-court step with a ball by step 2;
  - a check without the app;
  - the app's confirming reading.

  `MissCoaching` and `Progression` gain whatever fields that needs.
- **V2.2 The timing fault first,** rewritten from the worked case, as the
  pattern for the rest. *Done when* it passes V2.1 and its "why it matters"
  compares with skilled servers only.
- **V2.3 Every other ladder,** fault by fault and miss by miss, each sourced
  in `lessons.ts`. *Done when* V2.1 passes for all of them.
- **V2.4 The report and the lesson show the six answers** in that order, on
  the page where Teach put the lesson. The court screen keeps its one line,
  the feel. *Done when* a rendering test finds the six on the report for the
  real serve and the rig.

### Wave 3: a score that explains itself

- **V3.1 What a fix is worth.** A function rescores a serve with one
  measurement moved to the edge of its range, and returns the new overall.
  Tests prove it on the real serve and the rig, and that it never claims more
  than the arithmetic gives.
- **V3.2 The five answers on the report,** under the number: what it means,
  why not 100, where the points go, what moves you up, and what's next. Each
  answer is one or two short lines, folded behind the score's dotted word or
  a "What does 82 mean?" link, so the first screen keeps its one action.
  *Done when* a rendering test finds all five, with numbers that match V0.4
  and V3.1.
- **V3.3 The band words and the glossary,** rewritten against V0.4's anchor.
  Any change to where the bands start is the owner's call (OWNER-STEPS).
- **V3.4 Progress names the next step up:** the next band, the gap to it,
  and the fix that closes most of it.

### Wave 4: the close

- **V4.1** Re-shoot the tour as set `v1`, and rescore every screen on the
  nine questions. Regenerate `COPY.md` and put the before and after of every
  changed line in `docs/voice/BEFORE-AFTER.md`, for the owner to skim. Run
  `npm run release`, push, check the live site, and update `STATUS.md` and
  memory.

### What only the owner can do

- **A coach's read** of the rewritten ladders, starting with the timing
  fault.
- **Read `BEFORE-AFTER.md`** and mark any line that still sounds wrong.
- **Decide the bands** if V0.4 shows good serves don't score where the words
  say they should.

### How to run it

- One item at a time, one gated commit each, ticked in `LEDGER.md` with what
  it turned out to be and the proof.
- Rewrite in the tables, never by patching one screen. A line that appears
  on three screens is fixed once.
- When a rule in "What doesn't change" and the bar for words pull against
  each other, keep the rule, find the human wording, and note the choice in
  the ledger.
- A wave closes with the tour re-shot for the screens it touched, `npm run
  release`, a push, and a live check through Today.
