# Teach: a review of the app end to end, and the roadmap from it

Written 2026-11-30 at 4a3e7245, after Mirror closed and M6.2 went live. The
owner filmed their own serve on the live site and came back with three
points:

1. The coaching is too simple to act on. "Speed up after the trophy" says
   what is wrong, not what to do about it. Ground it in practical advice and
   progressions, and offer up to two things to work on when there are
   several.
2. "Your trophy, side by side" doesn't say what it is showing, and it is hard
   to compare when "You" is not the player's own body from their clip.
3. The app is hard to find your way around for a first-time player, and some
   words are cut off.

Part 1 is the review that follows from those points. Part 2 is the roadmap.
`LEDGER.md` beside this file is where its items are ticked.

How the review was done:

- The screen tour at 4a3e7245, set `t0` in `docs/elevate/gallery/`: 26
  screens at phone and laptop size, 52 shots, no console errors.
- Every coaching line the report can give, listed from `coaching.ts`,
  `progressions.ts` and `lessons.ts`, for every way a measurement can miss.
- The first-time path walked in a browser: landing, sample report, report,
  then back to Today with one serve.
- The report, the side by side, the lesson sheet and Today read in code.
- The owner's two screenshots.

---

## Part 1. The review

### 1. The coaching is too thin to act on

**1a. The lines are short on purpose.** Every coaching line is held to 25
words and two sentences (`MAX_WORDS` in `voice.ts`). Each measurement has one
drill: "a player given three drills does none of them" (`coaching.ts`). That
keeps the first screen readable on a court. It also means the report never
says why the fault costs you, what usually causes it, what to try first, or
what to do when that doesn't work.

**1b. Most misses have nothing behind them.** The engine grades 17
measurements, and each can miss low or high: 29 ways to miss in all. Only 8 of
those 29 lead to one of the eleven faults that have:

- a ladder of three to five steps;
- an easier way in;
- the mistake to watch for;
- a bar for moving up;
- a lesson saying what the fault costs and what good looks like, cited.

The other 21 misses each get one sentence and one drill, and nothing else. The
owner's serve led with one of these: "Time from trophy to contact", too slow.

**1c. The rhythm drill repeats the problem.** The fix says "Keep the racket
speeding up from the trophy all the way to the ball." The drill says "Speed up
after the trophy: From the trophy on, keep the racket speeding up all the way
to the ball. 20 serves." The plain-words pass on 2026-11-25 renamed it from
"One-beat finish", and that made the drill's name the same as the
instruction. It gives no cause, no feel and no steps.

**1d. One drill is given for opposite problems.**
- "Swing up from the service line" is handed out for six misses, including an
  arm still bent at contact and an arm locked straight.
- "Push up and throw" is given for knees bent too little and for knees bent
  too deep.
- "Fingertip release" is given for letting the ball go too low and too high.

**1e. The depth that does exist is hidden.** For the 8 misses with a ladder,
the lesson and the ladder sit in a sheet behind "What to do now", each in a
closed fold. The report itself shows a title and one sentence. A second fix,
when there is one, is a single row under "Then work on these, in order".

**1f. A fix with no ladder leaves Today with nothing to do.** Today's goal
card ("Your goal", "Next on court", "Start today's session") is built only
from a fault with a ladder (`programmeFor`, then `goalNow`, then
`planFirst`). After a first serve whose lead fix has no ladder, Today shows a
score, "1 serve recorded" and "Last week: 1 serve in one session", with no
next step. That is what happens with the landing's own sample serve ("Hitting
elbow at drop"), and most likely with the owner's.

**1g. The engine knows more than it says.** On the same serve it already
reads:
- a stop at the top of the swing (`hitch.ts`, at 60 fps, measured but not
  graded);
- the toss's height, and how far the ball falls before contact;
- how deep the racket drops, and how long it takes from the drop to the ball.

Coaches read a slow swing after the trophy differently depending on which of
these goes with it:
- with a high toss, the player is often waiting for the ball;
- with a stop at the top, the swing starts again from still;
- with a slow swing from the drop, the arm is steering the racket.

Each of those needs a different practice. The report uses none of these
readings to explain the fix.

**1h. The landing promises more than the report shows.** The landing says
"You get two to four drills, worst first". The report's own screen leads with
one.

### 2. The side by side doesn't say what it shows

**2a. It doesn't say what is being compared, or why.** The heading is "Your
trophy, side by side", over two figures named "You" and "Model". Only the
last line, below the checks, says the model is a good serve captured in a lab.
Nothing says what to look at.

**2b. "You" is not the player's footage.** The left figure is the tracked
body drawn as a mannequin (`AthleteCanvas` in pose mode, `SideBySide.tsx`).
The player's own clip, held at the same moment, is at the top of the same
page (M6.2), but not here.

**2c. It can't show a timing fault at all.** The owner's fix was about time.
- Two still poses at the trophy look alike.
- Coral on the player and lime on the model, the colours that mark "from
  this, to that", are only drawn when the fix names a body part. A timing fix
  names none, so no part is lit.
- "Play both serves together" puts both on one shared timeline, so they
  reach every moment at the same instant (`syncPhases.ts`, N4.1). That
  removes the one difference the fix was about: the time from trophy to
  contact.

**2d. Neither figure is seen from where the phone stood.** Both mannequins
are drawn from the app's own camera. The clip at the top of the page may be
filmed side-on or from behind, so the picture doesn't match the footage above
it.

**2e. The choices aren't explained.** "Model", "Your best" and "Your last"
sit in a row with nothing saying what each is for, or which to pick first.

**2f. On a laptop there are two rows of moments.** One sits under the clip,
the other under the side by side, and each moves a different picture.

### 3. A first-time player can't tell where they are

**3a. The cut-off text under your 75.** Tapping a dotted word opens its
meaning in a box positioned over the page (`.term-meaning`). The score card,
`.hero-stage`, hides anything past its own edge, so the meaning of "A solid
serve to build on" is clipped. I measured this on the laptop report: clipped
by `hero-stage hero-stage--panel`. Any dotted word inside a box that hides
its overflow will do the same.

The tour didn't catch it. Its cut-off check only looks for text squeezed
sideways inside its own box; it never opens a meaning, and never looks at
the bottom edge.

**3b. Rows that scroll sideways look cut off.** Neither row shows a fade or
a count to say there is more:
- In the lesson sheet, the moment chips end at "Ready, Toss" and a sliver.
- In Today's "Your last serves", the third card shows "Tossin…" and "78 No…".

**3c. One fault goes by up to four names.**
- The tossing arm: Today says "Keep your tossing arm up", the report "Your
  tossing arm comes down early", the side by side "Tossing arm timing", and
  the drill "Toss and point".
- The owner's fix: "Time from trophy to contact", "Slow after the trophy",
  and "Speed up after the trophy".

A first-time player can't tell these are the same thing.

**3d. After the first report, there is no way on.** Back from the report,
Today shows:
- "84 typical score", from one serve;
- "1 serve recorded";
- "Last week: 1 serve in one session";
- a single card under "Your last serves".

Nothing says what to do next. The only way back to the report is that card.

**3e. Nothing explains how the report is laid out.** The picture, the
number, the fix, "What to do now", the side by side and the three folds are
each explained only through dotted words.

**3f. Progress reads like a log.** For example: "Gone on 0 of your last 6.
A drill check needs 4." It is accurate, but a new player has to decode it.

**3g. The laptop report leaves the left column empty.** The clip and its
moments fill the top of the left column, and the rest of it is blank. The
side by side, the checks and the folds all stack in the narrower right
column.

### What works, and stays

- The top of the report is the player's own serve, held at the moment that
  matters, with the part to work on painted on it. On a phone, a reopened
  report does this too (M6.2).
- Every screen has one lime action. No text falls under 14 px, no screen
  scrolls sideways, and the console is clean.
- The honesty rules hold:
  - a reading with nothing behind it is never graded;
  - a speed always says "about", with its range;
  - a picture draws only what was read.
- The eleven faults with a ladder are coached well. The problem is that the
  report hides that coaching, and 21 of the 29 misses have none.

---

## Part 2. The roadmap

### What doesn't change

- **The skin:** a dark ground, one lime accent, Archivo, one lime action per
  screen (`DESIGN.md`). Two redesigns were built and rejected; this programme
  raises the screens, it doesn't replace them.
- **Serves only.** Other shots are left out and counted.
- **Nothing leaves the device.** No new network calls, analytics or accounts,
  and payments stay off.
- **Machine-provable work only.** What only the owner can do goes in
  `docs/next/OWNER-STEPS.md`.
- **Honesty:**
  - never grade an unsupported reading;
  - a speed or a time says "about", with its range;
  - pictures draw only what was read;
  - a model figure says it's the model.
- **Copy:** first person "I", curly apostrophes, at most 25 words and two
  sentences per line, no "very", "just" or "a little".
- **Budgets:** entry chunk 385 kB raw and 132 kB gzip; split CSS 20 kB gzip;
  `App.tsx` under 1200 lines.
- **Working rules:**
  - The gate: `npm run typecheck && npx eslint . && npm run build && npm test`.
  - One commit per item.
  - After a visual change, shoot the tour and look at it.
  - Push to `main` and `main:apex`, then check the live site.

### What this programme adds

- **Depth from structure, not longer sentences.** A fix becomes a set of short
  labelled lines, each within the 25-word rule:
  - What I saw: the player's own number beside the target.
  - Why it matters: cited, or marked as coaching.
  - What usually causes it, from readings on the same serve.
  - Try this: the first step, how to do it and how many.
  - Then: the next steps.
  - If it isn't working: an easier way in.
  - You'll know it's working when: the bar to move up.
- **Up to two things to work on.** The report's own screen shows the first fix
  and, when there is one, a second, each with its first step. A second fix
  appears only when it doesn't come from the first. Never three. The rest of
  the plan stays in the breakdown. This narrows the 2026-08 rule of "two to
  four drills, top one in full": now at most two are in full, on the owner's
  word.
- **Every graded miss gets a full fix.** No miss ends at one sentence and one
  drill, and no drill is given for opposite problems.
- **The comparison uses the player's own footage** wherever the clip is on the
  device. A timing fault is compared in time, not in a still.
- **An eighth scoring question.** On top of Elevate's seven: *Act on it: could
  a club player do something with this screen without a coach?*

### Wave 0: measure what the owner saw

- **T0.1 The tour catches cut-off boxes.** The tour opens every dotted word on
  each shot and checks its meaning lies inside every ancestor that hides
  overflow. It also flags a sideways row whose last visible item is cut with
  no fade. *Done when* re-shooting `t0`'s laptop report reports the score
  card's meaning as clipped, as a count per shot.
- **T0.2 A coaching coverage report.** A test lists, for every graded miss
  (29), which parts of a fix it has: what I saw, why, cause, cue, steps,
  easier, mistake, bar. It also lists every drill whose "how" repeats its
  fix, and every drill given for both sides of one measurement. It starts as
  notes (21 misses short, the rhythm drill a repeat, three drills given for
  opposite sides). It becomes a failing check once Wave 1 fills the gaps.
- **T0.3 The baseline scores.** Score `t0`'s 26 screens on the eight
  questions, the new one included, in the ledger.

### Wave 1: coaching you can act on (point 1)

- **T1.1 One shape for a fix.** A `FixPlan` holds the parts listed above, with
  the steps as ladder rungs (how, reps, and whether the engine or the player
  checks them). Every graded miss resolves to one: through its fault's ladder
  where it has one, otherwise through its own. *Done when* every one of the 29
  builds a `FixPlan`, and every line passes `voice.ts`.
- **T1.2 Timing first: the owner's fix.** Write full fixes for "Time from
  trophy to contact", both ways, and "Time from racket drop to contact", both
  ways.
  - Take them from the research brief (`.scratch/research-drills.md`) and the
    sources already cited (Kovacs, the USTA, the ITF, Feel Tennis, Essential
    Tennis), each line cited or marked as coaching.
  - "What I saw" gives the player's own time in seconds beside the band's
    source: Tubez 2021 gives 0.33 to 0.36 s from trophy to impact in skilled
    servers. It says "about", with a frame's error at each end.
  - The steps build on drills the app already has: ball in a sock, swing from
    behind your back, shadow swings to a spoken count, a lower toss, then
    half-pace serves.
  - *Done when* T0.2 shows both measurements complete, and the drill's name
    and how no longer repeat the fix.
- **T1.3 The arm and the racket.** Full fixes for: elbow at the drop (both
  ways), hand under the elbow, a drop too deep, the arm at contact (both
  ways), and shoulder tilt (both ways). Each side gets its own drill.
- **T1.4 The legs and the toss.** Full fixes for: knee bend (both ways),
  release height (both ways), the ball falling far before contact, contact at
  the top of the reach, and the tossing arm held up too long.
  - *Done when* T0.2 is a failing check and passes: all 29 complete, none
    repeated, none given for opposite sides.
- **T1.5 The cause, from the same serve.** When the lead miss has a known
  partner on the same serve, the fix says so and starts with the partner. For
  example:
  - slow after the trophy with a toss above the reach: you are waiting for
    the ball;
  - low contact with a low toss;
  - contact behind with a toss drifting back.

  A partner counts only if it is a graded reading past the player's noise, or
  a measured, ungraded one that says it is ungraded ("I measured a stop at the
  top; I don't grade it"). The pairs are a table, each cited or marked as
  coaching. *Done when*:
  - on the rig, dialling a high toss makes the rhythm fix name the toss;
  - no fix names a partner its serve didn't show.
- **T1.6 Up to two things to work on.** The report's own screen shows the
  first fix and, when there is one, a second.
  - The second is the next-ranked graded fault that the first doesn't cause
    (T1.5's table) and that isn't in the same body area.
  - Where the second would follow from the first, the report says "fix X
    first; Y often follows from it" instead of listing it.
  - The landing's promise is reworded to match what the report gives.
  - *Done when*:
    - the rig with two independent faults shows two;
    - with a dependent pair, it shows one and the follow line;
    - it never shows three;
    - the tour's lime count stays at one.
- **T1.7 The fix is a lesson on the page, not a line.** Under each fix's
  title, on the page itself: what I saw, why it matters, try this, then.
  "If it isn't working" and "you'll know it's working when" sit one tap away.
  The lesson sheet opens with its folds open. *Done when* a rendering test
  finds these parts on the report's page, and the phone's first screen holds
  the title, what I saw and "try this".
- **T1.8 Today carries the fix from the first serve.** A goal can come from
  any graded fix, not only from a fault with a ladder. *Done when* Today,
  rendered with one stored serve whose lead fix had no ladder (the landing's
  serve), shows "Your goal" and "Next on court".

### Wave 2: a comparison you can read (point 2)

- **T2.1 Say what it is, and what to look at.**
  - The heading reads "Your trophy next to a good serve".
  - The first line under it names the difference in words, from what this
    serve measured (for example "Your arm is straight here; on the model it
    bends").
  - The choices read "Compare with: a good serve, your best, your last", each
    with a caption saying what it is.
  - The lab line sits beside the model's name.
- **T2.2 Your own video on the left.** When the clip is on the device (fresh,
  or kept), the left picture is the player's own frame at that moment.
  - It is cropped to the body (`cropOn`), with the part painted
    (`paintWorkOn`), as the top picture is.
  - The mannequin stays only where there is no clip or no track, and it says
    so.
  - The moment chips move both pictures.
  - *Done when*:
    - a rendering test with a clip draws the video on the left;
    - the crop is the body's, as in `storedClip.test.ts`;
    - the fallbacks are tested;
    - the tour shows it on the real report at both sizes.
- **T2.3 The model from where your phone stood.** The model's body is turned
  to the player's view (side-on, from behind or from the front, from
  `facingOf`) and scaled to the player's height in the frame, so the two
  pictures line up. With no known view it is drawn side-on, and the caption
  says so. *Done when* on the rig at three camera angles the model's
  shoulders and hips fall within a set distance of the player's, and the
  caption names the view.
- **T2.4 A ghost, measured before adopting.** Draw the model's outline over
  the player's frame, anchored at the feet, scaled to them, and labelled "the
  model, scaled to you". The laptop studio already does this with the best
  serve. Adopt it only if the tour shows it reads; a measured "not adopted"
  is a result.
- **T2.5 A timing fault gets a timing picture.** When the fix is about time,
  the comparison plays both serves in real time from the trophy: the
  player's clip beside the model.
  - Under each serve is a bar, for example "Trophy to hit: you about 0.6 s,
    the model 0.36 s".
  - This view doesn't put the two on a shared timeline.
  - *Done when*:
    - on the rig's slow-after-trophy dial the play is real time;
    - the bars equal the engine's own timings, to within a frame;
    - each time says "about", with its error.
- **T2.6 One row of moments on a laptop.** The clip and the comparison share
  one set of moment chips. *Done when* the laptop report has one moment
  control. This item and T3.7 can be one change.
- **T2.7 A check row shows its part.** Tapping a check under the comparison
  moves it to that check's moment and lights its part. *Done when* an
  interaction test moves the moment and the part.

### Wave 3: a first-time player knows where they are (point 3)

- **T3.1 Nothing is cut off.** A dotted word's meaning opens in the top layer
  (a popover or a portal), out of every box's overflow. Near an edge, it
  flips above or to the left. The "Everything I measured" cards' headlines,
  clipped mid-sentence on a phone (found by T0.1), show in full. *Done when*
  T0.1 reports no clipped meaning and no clipped words on any shot, the
  laptop score card included.
- **T3.2 A row that scrolls says there's more.** It gets an edge fade and
  snaps so no card is cut mid-word, or it wraps where there are few items
  (the lesson sheet's moments). *Done when* T0.1 reports no cut item without
  a fade.
- **T3.3 One name per fault, everywhere.** Each fault has one entry with
  three names:
  - what's wrong ("Your tossing arm comes down early");
  - what to do ("Keep your tossing arm up");
  - what was measured ("Tossing arm timing").

  Today, the report, the comparison, Progress and the court screen take
  their words from that entry, and the fault's own name leads wherever it
  appears. *Done when* a test reads each screen's words for every fault and
  finds they agree.
- **T3.4 Today after the first serve.** Today leads with the next step
  (T1.8) and a way back to the report ("Your last serve: 84. Open the
  report"). It shows a typical score only once there are three serves.
  *Done when* Today, rendered with one stored serve, shows the next step and
  the report link, and no "typical".
- **T3.5 A key to the first report.** A first report carries a short key,
  three lines at most and dismissible, saying what the picture, the fix and
  the comparison are. It is gone from the second report on. *Done when* a
  rendering test finds it on the first report only.
- **T3.6 Headings that answer a player's questions.** Each section of the
  report is headed by the question it answers: what to work on, how to do
  it, how yours compares, everything I measured. *Done when* a test lists
  the report's headings against that set.
- **T3.7 The laptop report uses its width.** The left pane holds the clip
  and the comparison; the right holds the score, the fixes and the plan.
  *Done when* the tour's width use on the real report's laptop shot rises,
  and no column is empty for more than a screen.
- **T3.8 Progress in plain words.** "Gone on 0 of your last 6. A drill check
  needs 4." becomes, for example, "Still there on your last 6 serves. Gone on
  4 of 6 moves you up." The same applies to the rest of Progress's readouts.
  *Done when* the copy test passes over the new lines and the tour's words
  for Progress read as sentences a player says.
- **T3.9 The first-time path is a test.** A scripted walk from an empty
  device: landing, then the sample report, back, then upload the bench clip,
  checking, the report, back, then Today. At each screen it asserts:
  - one lime action;
  - a heading that says where you are;
  - a way back;
  - the next step named.

  *Done when* the walk passes inside `npm run release`.

### Wave 4: the close

- **T4.1 The close.**
  - Re-shoot the tour and rescore every screen on the eight questions.
  - Close the ledger with the before and after of every screen.
  - Update `STATUS.md`.
  - Push, and check the live site.

### What only the owner can do

These go in `docs/next/OWNER-STEPS.md` when the programme starts:

- **A coach's review of the new fixes.** The drill library has never had a
  full one, and Wave 1 roughly doubles it.
- **Your own serves filmed at 60 fps.** The stop-at-the-top reading only runs
  at 60 fps and above, and the timing picture (T2.5) is clearest there.
- **Whether you want the ghost over your video (T2.4),** once its tour shots
  are in.

### How to run it

Start a session with "start Teach" and then "keep going". Read `STATUS.md`,
then this file, then `LEDGER.md`. Do one gated commit per item, tick it in the
ledger with what it turned out to be and how it was proved, and shoot the tour
after every visual change. Wave 1 comes first because it is what the owner
felt most. Wave 3's T3.1 and T3.2 are small and can go in at any point.
