# Summit: a holistic uplift of the journeys, the coaching, the read and the analytics

Written 2026-12-04 at af641d04, after Voice closed. Item ids start with S.

**To start it:** read this file, `STATUS.md` and `DESIGN.md`, write
`LEDGER.md` beside this file from Part 3, and begin with Wave 0. Work through
the items one by one: one gated commit each, ticked in the ledger with what it
turned out to be and how it was proved.

---

## Part 1. What the owner asked

After Voice, the owner asked for a detailed end-to-end review, and a round
that focuses on four things:

1. **Cleaner, more beautiful and clearer** experience and journeys.
2. **Coaching and education:** advice, guidance and drills that are very
   clear and intuitive, with smart visualisation that shows the player
   what to do.
3. **Deeper analysis:** more accurate, robust and reliable. Also smart
   analytics that make a player want to improve: the next development
   milestone, clear facts on where to focus, serve speeds and types
   (flat, kick, slice) shown well, and high-level placement.
4. **Any other core area** that is underdeveloped.

Every item here is something I can build, measure and prove on this machine
with what the repo already has. Anything only the owner can do stays in
`docs/next/OWNER-STEPS.md`, and nothing here waits on it.

---

## Part 2. The review: what is true today

The review read the current app (`9ff6f140`, unchanged since but for the
tour) in five parts:
- every screen of tour set `v3` at phone and laptop size, against `DESIGN.md`;
- the coaching and education layer;
- the engine's accuracy, robustness and reliability;
- the player's analytics;
- everything else.

Each finding below was read in the code; file and line references are as of
`af641d04`.

### 2a. Where each area stands, from 1 to 10

| Area | Score | In one line |
|---|---|---|
| The report's journey | 6 | The fix and the action are clear, but it runs 3 phone screens with three "what next" devices |
| Today | 7 | One "what now" and a strong goal card; the momentum line reads flat |
| Progress | 5.5 | A wall of sentences at the top; the next band and serve types are words, not pictures |
| The landing | 6.5 | Shows a real serve, but crops it to a strip under a card |
| The court screen | 7.5 | Big and readable, but it counts a step that can't be filmed |
| Coaching content | 7 | All 25 fixes answer six questions, sourced; long, and uneven in places |
| Coaching visuals | 5 | The side-by-side and 10 fault demos are good; no drill is ever shown |
| The read's accuracy | 5.5 | Honest by construction; the 3D knee and the arm at contact are known weak |
| The read's reliability | 6 | Read-repeat holds on one clip; the retest figures are stale |
| Analytics to improve | 5 | Speed is honest and charted; type, placement and milestones are thin |
| First-time path | 7 | Walked by `first-time-path.mjs`; the framing check runs on an empty fake camera |
| Laptop studio | 4 | Its tools work only on a fresh read; a reopened serve gets the browser's controls |
| Sharing | 6 | Builders tested; failures are silent and nothing is toured |
| Offline, storage, backup | 7.5 | 169 storage checks; a failed restore or export says nothing |
| Error, empty, refusal | 5.5 | The upload refusal is words only, and six states are never toured |
| Performance | 4 | First read 45 to 54 s; about 100 kB of coaching code in the entry chunk |
| Accessibility | 5 | Names and contrast checked; focus, text size and reduced motion not |
| Code health | 5.5 | `App.tsx` at 1,198 of 1,200 lines; the biggest players have no tests |

### 2b. The experience and the journeys

Read from tour set `v3` (`docs/elevate/gallery/v3/`) against `DESIGN.md`.
- **The report breaks two of DESIGN.md's rules.**
  - "On a phone it fits in one screen", for how did I do, what do I fix,
    what do I do now. It runs 3.0 to 3.3 screens (`06`, `07`, `07b`, `09`),
    with 136 to 148 words on the first.
  - "Three stacked exits" is banned. Under the comparison sit "Watch your
    whole serve", "Tell me how this serve went (optional)" and "Everything I
    measured".
- **The report has too many "what next" devices.** The player meets:
  - "What to do now", a card;
  - "Next steps", a comma list;
  - "Then work on" with a 2;
  - "First serve filmed", a card.

  It also has four bold-label paragraphs ("Why it matters:", "The feel:",
  "You'll know it's working:", "Next steps:"). Those read like a form.
- **The score sits under the action,** small, on a phone (`07b`). On a
  laptop it leads the right pane, which is better.
- **Progress opens on six sentences** in a narrow column beside a giant 79
  (`12`):
  - the type;
  - "6 weeks in";
  - Monday's range;
  - "Only your flat serves are shown";
  - the next step up;
  - what the first fix is worth.

  The chart under it has no line for the next band. Its "New scoring" break
  is faint. DESIGN.md says "the ribbon first".
- **"Faults, serve by serve" needs a paragraph to decode it.** Its squares
  are mostly dark, and the legend sits under all three rows.
- **Today's momentum line is honest and flat:** "6 weeks in, a typical serve
  scores 79, about where you started." Meanwhile the speed chart on Progress
  climbs from about 78 to 85 mph, and nothing says so.
- **The landing crops its real serve** to a thin strip under the 84 card
  and a credit pill (`01`). Below it come three stacked cards, three icon
  rows and a footer that repeats the header's links. DESIGN.md asks it to
  "demonstrate rather than claim".
- **The laptop report plays the clip in the browser's own white controls**
  (`07b` laptop): the one place the dark skin breaks.
- **The tour judges a stand-in.** Shots `06` and `22` use a dark generated
  clip (`src/dev/demoRoutes.ts:300`), so the report's picture and the "You"
  panel show a lone coral forearm. A real player sees their own video there.
- **Already good:**
  - the court screen (`14`): about 81 mph and 76 read from the baseline,
    the fault, the cue, one action;
  - the filming guide's top-down diagram;
  - the waiting screen's teaching line;
  - the laptop's two panes.

### 2c. Coaching and education

- **What exists:**
  - 11 named faults and 29 graded misses, giving 25 ladders of 4 or 5 steps
    and 63 unique steps;
  - every fix holds now, cue, steps, easier, mistake, pass, know and
    confirm, with a lesson cited or marked "Coaches teach this";
  - visuals: the hero frame with the fault in coral; the side-by-side
    against a lab serve, the player's best or last, with phase chips and
    time bars; the fault demo on the model for 10 of 11 faults; ModelPose
    thumbnails; TargetShape, TossMap, FiringTimeline, PlacementDiagram,
    FixedPair, ThenNow.
- **What a player never sees:**
  - **No drill is ever shown.** None of the 63 steps has a picture. The
    figures show the fix's pose, not the drill.
  - The 14 miss ladders have no demo at all (`DrillCard.tsx:125` needs a
    fault id).
  - The court screen's figure is laptop-only (`Glance.tsx:367`).
- **Confusing on court:**
  - **The court check counts a step it can't film.** `tripCheck.ts:67`
    takes the ladder's current step as it is. So shot `14` says "Drill: Toss
    and point · Film 5 more serves", but Toss and point is a toss and a
    catch, with no serve. Shot `18` counts "Throw from behind your back" on
    serves.
  - "Next steps" is a comma list (`Report.tsx:1041`), and two step names
    contain commas: "Half pace, arm up" and "Service line, one, two,
    three".
  - After Toss and point the advice is "Do it at half pace" (`practice.ts:494`),
    for a drill with no swing.
- **Under-specified:**
  - 32 of 63 steps never say where to stand;
  - 10 of the 34 filmed steps name no target;
  - "Play ten points" ends 21 ladders with no link back to the fault.
- **Incoherent:** `posture_collapse` steps 2 to 4 coach the eyes
  (`progressions.ts:301-313`), but the fault is a sideways bend at the
  waist.
- **Too many words:**
  - about 268 a fix;
  - the lesson sheet repeats the report's lines (`08`);
  - "Why it matters" often restates the line above it.
- **One fault, five names:** the racket drop appears as "The racket doesn't
  fall behind your back", "Let the racket fall behind you", "Racket drop:
  still there", "Let the tip fall behind you" and "Let the racket fall".
- **Education gaps:**
  - **The serve's six moments** have captions (`PHASE_COPY`,
    `phases.ts:988`), but the model serve that shows them appears only on
    the example report and in a folded part of the filming guide.
  - **The order fixes build in** lives only in code comments
    (`faultOrder.ts`).
  - **The 14 miss-led fixes get no road of weeks,** no guided set and no
    place on the serve path (`programme.ts:66`). That includes the owner's
    own example, "No stop at the top".
  - **The glossary links six terms.** "Half pace", "service line",
    "side-on" and "hammer grip" are never explained.

### 2d. The read: accuracy, robustness, reliability, depth

- **What is graded:**
  - 17 card rows: 14 on studies, and 3 on the Bath motion capture;
  - the fault ladder.
- **What isn't:**
  - Hip lead and pronation are measured and never named, because their
    noise is bigger than the misses.
  - Five readings are shown ungraded.
  - Chain timings, external rotation, knee extension, landing and toss
    placement are stored and never shown (`UNCALIBRATED`).
  - Every motion band is one right-handed player's 40 serves.
- **The 3D knee is the biggest risk.** Knee bend, shoulder tilt, elbow at
  the drop, arm extension and the trophy moment use MediaPipe's 3D points,
  and RTMPose sharpens only the picture points.
  - On the drawn-figure bench the 3D knee reads 55 degrees straighter, and
    the picture knee is within 3.7.
  - On real side-on footage one knee agrees within 3 degrees, and the other
    reads 13 to 19 degrees straighter (Apex A1.1).
- **The arm at contact** read as hanging down on 39 of 40 drawn serves, and
  34 were refused. RTMPose's crop box is built from MediaPipe's points
  (`rtmpose.ts:135`), so a lost hand stays lost. It didn't show on three
  real serves.
- **Noise is understated.**
  - `CARD_NOISE_SD` (`cardNoise.ts:77`) was measured with jitter about a
    quarter of MediaPipe's fitted error.
  - Under the fitted error, six rows fail the band rule, and arm extension
    already fails it at 1.12.
  - The three ball rows are graded with no measured noise.
- **Reliability:**
  - Read-repeat gave 5 of 5 identical reads, but on one clip.
  - The retest figures, `RETEST_SD` and the accuracy page's "1 to 9 points"
    (`accuracy.ts:33`) come from 2026-11-16 runs that predate M6.1 and had
    broken copies.
  - A still serve with half-bent legs is timed two ways, so 16 to 24% of
    steady baskets are told their timing moved (H46).
  - The speed pass has a 5 s wall-clock budget (`speedPass.ts:34`), the
    kind of flaw M6.1 removed from the refine.
- **Robustness:**
  - 24 and 25 fps clips lose two samples and are refused with the wrong
    reason in a quarter of reads.
  - 12 to 15 fps clips are called blurry.
  - The guide's own 4.5 m placement puts the player at 0.27 of the frame,
    under the 0.30 the framing check asks for.
- **Depth the data supports:**
  - **Legs before arm** can be read honestly side-on at 30 fps: an 86 ms
    gap, read to within 14 to 19 ms.
  - **Leg drive** is solid.
  - **Trunk rotation, racket path and shoulder-to-elbow order** are not
    supported: their noise is as wide as their bands.
  - **The real footage** is two players and nine distinct serves, the same
    serves the scan was tuned on. Nothing is held out.

### 2e. The player's analytics

- **Speed** is the ball's, scaled by the toss's fall:
  - a range of about ±5 to 7%, never past ±12.5%, holding the true speed
    at least 95% of the time on simulated serves (`serveSpeed.ts:131-140`);
  - side view only;
  - from the guide's spot, 30 fps almost never gives a speed and 60 fps
    about one serve in five. From 6 to 7 m it's three in four
    (`placement.ts:24-38`).
- **Speed is shown** on the report, the court screen, a fastest tile and a
  session chart. But:
  - the serve cards on Today say "86 mph" with no "about"
    (`ServeCards.tsx`);
  - a gain is never said, because the trend compares only the two newest
    sessions (`speedTrend.ts:87-94`).
- **Serve type** is one remembered choice for every serve ("Judged as",
  `Report.tsx:1418-1437`), so session speeds mix flat and kick. Reading the
  type from video was measured and turned down, and stays turned down:
  - flat against kick sits inside the body's noise;
  - slice needs the racket's path;
  - spin is a few blurred pixels.
- **First or second serve** is tapped by the player, and guessed only from
  their own pattern. The comparison of the two is folded under "More
  detail" (`Progress.tsx:471-506`).
- **Placement** is the player's own taps: in, long, net, wide
  (`db.ts:1574-1588`, "nothing sees the court"). There is no T, body or
  wide-in, and no picture of the box.
- **Milestones:**
  - the score bands at 55, 70 and 85;
  - each fault's ladder ("step 1 of 4");
  - three kinds of goal.

  85 is a lab serve's median, so a player on 79 has one step left. The four
  level names exist, but the level estimate falls back to 4
  (`tiers.ts:1634`), and the level picker only reorders the fixes.

### 2f. The rest

- **The studio.** Its drawing, zoom and frame keys live only in
  `PosePlayer`, which renders only for a fresh read (`Report.tsx:1155-1166`).
  The rail's Studio opens a reopened serve (`App.tsx:1131`), with native
  controls or no tools at all.
- **States nobody has seen:**
  - the upload refusal is inline words (`App.tsx:1065-1121`);
  - the turned and crash demos, an empty Progress, offline, the share
    choice, the poster, the coach's page and the five info pages are never
    toured;
  - a failed share goes quietly back to idle (`useShareState.ts:30-38`);
  - a failed restore or export is swallowed (`App.tsx:741-759`).
- **On court:**
  - DESIGN.md asks 27 px for court text, but the strain warning, the guided
    set's progress and refusal hints are 14 to 15 px (`states.css`,
    `Glance.tsx:398,515`);
  - the guided set leaves the bottom 40% of the screen empty (`18`);
  - recording a whole practice is unproven past 150 s.
- **Accessibility:**
  - a screen change only scrolls to the top (`App.tsx:557-559`), so focus
    is left on a button that's gone;
  - every font size is in px, so the browser's text size does nothing;
  - the tour never runs with reduced motion;
  - `a11y.test.ts` covers 6 screens.
- **Performance:**
  - finding the serve is 21 of the 45 to 54 s;
  - hands-free recording already reads the pose while filming
    (`FramingCheck.tsx:414-416`) but hands over only the file;
  - the entry chunk carries `coaching.ts` (22.5 kB), `progressions` (18.1),
    `progress` (14.9) and more that the landing doesn't need. `db.ts:13`
    imports all of `coaching.ts` for `SERVE_TYPES`.
- **Code health:**
  - `App.tsx` spends 140 lines passing 51 props to a 1,649-line `Report`;
  - `FramingCheck`, `PosePlayer`, `TrackPlayer` and `StoragePanel` are
    imported by no test;
  - nine exports are used nowhere.

---

## Part 3. The work

### The bar for the experience

- **One screen, one job.** The phone report's first screen answers how did
  I do, what do I fix and what do I do now: the picture, the fix by its
  miss, the feel, the first step, the score with its band, and the one lime
  action. Everything else is the player's choice, folded in order.
- **Pictures explain, words label.** Where a picture can say it honestly,
  the words shrink to a caption. No paragraph explains how to read a
  picture that could be made clearer instead.
- **Structure, not bold labels.** "Why it matters:", "The feel:" and the
  rest become a laid-out fix, not a form.
- **One "what next" per screen,** and no stacked exits.
- **Raised, not replaced.** Floodlit stays: dark, one lime, Archivo, the lit
  figure. Every new visual uses its tokens, type roles and motion language.
- **Every state is designed:** refusal, empty, offline, failed and slow.

### The bar for coaching

Voice's six answers stay. Summit adds four:
1. **Every drill step says where you stand,** with a ball or not, the
   target, how many, and what success looks like. It's drawn, not just
   written.
2. **Every drill that is part of the serve is shown moving** on the model:
   the swing from the drop, the toss alone, half pace. The rest get a court
   diagram.
3. **A check only counts what it can see.** A step the player checks
   themselves says so.
4. **The player can see where a fix sits:** which of the six moments it
   belongs to, and why it comes before the next one.

### The bar for the read

- **A change to a reading is adopted only if** it is better on the mocap
  bench, the pipeline bench and the real clips, and the noise and band-rule
  checks still pass.
- **A row that fails the band rule** under the measured noise becomes soft
  or ungraded. It is never quietly kept.
- **The real clips are the tuning set.** The ledger says so whenever they
  are used to judge.
- **A change that moves a saved score** bumps `SCORING_VERSION` and says
  whether it's `card-bands` or a `measurement`.

### The bar for the analytics

- **Every number a player can act on** says what it means for them and what
  moves it.
- **A milestone is built from tests the app already trusts.** No new graded
  band is invented to make one.
- **Told and measured are kept apart:**
  - what the player told it is labelled "from your taps";
  - what the video measured says "about" with its range;
  - nothing is inferred where the review showed it can't be: serve type, T
    against wide.

### What doesn't change

- **The look and scope:**
  - the dark skin (DESIGN.md), raised and not re-skinned;
  - one lime action per screen;
  - serves only;
  - nothing leaves the device;
  - up to two fixes in full.
- **Honesty:**
  - an unsupported reading is never graded;
  - an estimate is said as one;
  - a model figure is never passed off as the player.
- **Voice's copy rules:**
  - `cueIssues` and `machineIssues`;
  - the copy inventory in the gate;
  - one name per fault, changed only in its table.
- **No new download and no new dependency.** Licensed clips stay out of git.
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
  - check https://urbantorque.github.io/serve-coach/ by way of Today.
- **Never run prettier.**

### The measures

Wave 0 filled "Start", and Wave 6 filled "End" (S6.1, where each is explained).

| Measure | Start | Aim | End |
|---|---|---|---|
| Mean of the ten questions, every screen | S0.2 | up on each | up on nine, Taps held at 9.1 (S6.1) |
| Phone report screens (`06`, `07`, `07b`, `09`) | 3.0 to 3.3 | 2.5 or fewer | 2.1 to 2.4 |
| Report first screen holds picture, fix, feel, step, score, action | S0.2 | every report | every report, both sizes |
| Progress's first screen shows the ribbon and the next milestone | no | yes | yes |
| Drill steps with a setup and a picture | 0 of 63 | 63 of 63 | 62 of 62 |
| Drill steps shown moving on the model, where they are part of the serve | 0 | every one that is | 31 played; the other 31 drawn, each with why |
| Fixes with a model demo | 10 of 25 | every one the model can show, the rest listed with why | 15, the other 10 listed with why |
| Fixes with a road of weeks and a guided set | 11 of 25 | 25 of 25 | 25 of 25 |
| Graded rows failing the band rule under measured noise | 6 | 0 | 0 |
| Knee bend error side-on, pipeline bench (degrees) | 55 | under 5, or measured and not adopted | along the court -22 to -19 became -8 to -4; from the guide's spot, measured and not adopted |
| Arm read hanging at contact, drawn serves | 39 of 40 | measured down, or not adopted | down: the racket wrist near contact 0.634 → 0.128 of a body height, 37 of 42 measured |
| Clips with read-repeat proved | 1 | all 3 readable | 3 of 3 |
| Speeds shown without "about" | S0.1 | 0 | 0 |
| Kinds of milestone on one track | 0 | 5 | 5 |
| Court-screen lines under 27 px | S0.1 | 0 | 0 as it opens; 4 and 5 in the open "how it went" fold |
| States never toured | S0.1 | 0 | 0 |
| Entry chunk headroom (kB raw) | 5.03 | 10 or more | 18.49 |
| `App.tsx` lines | 1,198 | under 1,000 | 1,002 |

### Wave 0: see it all, and measure the start

- **S0.1 The tour sees what a player sees.**
  - Shots `06`, `08` and `22` run on the real landing serve's clip.
  - New shots: the studio on a reopened serve; the share choice, the
    poster and the coach's page; the upload refusal; the turned and crash
    screens; an empty Progress; a cold start offline; the five info pages.
  - The tour also counts:
    - words above the fold;
    - court lines under 27 px;
    - speeds without "about".
  - It runs once more with reduced motion, at 320 px wide, and at 200%
    text.

  *Done when* every state has a shot at both sizes, and the counts are in
  the ledger.
- **S0.2 A tenth question: "Looks finished".** 10 means the hierarchy,
  spacing, type and pictures are as clean as a premium sports app. 1 means
  it reads as a draft. Score every screen on all ten as set `s0`.
- **S0.3 The read's honest baseline.**
  - Re-run the retest bench with whole copies, after M6.1.
  - Run read-repeat on all three readable clips.
  - Replace `RETEST_SD` and the accuracy page's "1 to 9 points" if the new
    figures differ.
- **S0.4 Room to build.** A script, `scripts/entry-map.mjs`, uses the
  already-installed `source-map-js` to say what each module costs the entry
  chunk.
  - Move the ids and constants `db.ts` needs into a small module.
  - Move the coaching tables the landing doesn't draw into the chunks that
    do.
  - Cap each large module's share in `bundle.test.ts`.

  *Done when* the entry chunk has 10 kB or more of headroom.

### Wave 1: a cleaner, clearer journey

- **S1.1 The report's first phone screen does its job** (the bar for the
  experience). The score with its band moves up into it.
- **S1.2 One fix, laid out.** The fix reads as see it, feel it, drill it,
  check it:
  - the picture;
  - the feel;
  - the ladder strip (S2.2) with the current step;
  - how you'll know, and what the next video checks.

  The bold-label paragraphs, the comma list, "Then work on" and the stacked
  exits become one fold, "More on this serve". *Done when* phone reports
  are 2.5 screens or fewer, the rendering tests still find all six answers
  and the score's five, and no screen has more than one "what next".
- **S1.3 Progress starts with the ribbon:**
  - the score's range over time, with the next band drawn as a line;
  - under it, the milestone track (S4.3);
  - the six sentences become one line and a fold;
  - "Faults, serve by serve" carries its own key in the row, and counts the
    clean serves.
- **S1.4 Today says what moved.** The momentum line names the latest
  milestone reached, or the one closest. It never says only "about where
  you started" when a speed or a fault has clearly moved.
- **S1.5 The landing demonstrates.** The real serve gets the full stage,
  with the fault drawn and the fix beside it, before any card. The stacked
  cards and icon rows fold into one "How it works" picture, and the footer
  stops repeating the header.
- **S1.6 The studio for every serve.** One studio wrapper shares the tool
  row and key map across `PosePlayer`, `KeptVideo` and `TrackPlayer`.
  - Studio opens the newest serve with a kept clip or a stored track.
  - The browser's own controls are gone.
  - Points can be placed with the arrow keys and Enter.
- **S1.7 Every state designed.**
  - The upload refusal becomes its own screen, with the drawn fix, and two
    panes on a laptop.
  - A failed share, export or restore says so in one line.
  - An empty Progress and offline each get a screen.
- **S1.8 Readable by everyone.**
  - Focus moves to each screen's heading.
  - Type tokens are in rem, so the browser's text size works.
  - `a11y.test.ts` covers every screen.
  - The tour's reduced-motion, 320 px and 200% passes have no clipped text
    and no sideways scroll.
- **S1.9 On court at 27 px.** Every line a player reads on the court
  screens is 27 px or more. The guided set uses its empty lower half for
  the drill's picture (S2.1).

### Wave 2: coaching a player can see

- **S2.1 A setup for every drill step.** `Step` gains a typed `setup`:
  - where you stand;
  - a ball or not;
  - the target;
  - how many;
  - what success looks like.

  It's drawn as a small top-down court in the filming guide's style, with
  lime for the target. *Done when* a coverage test passes for all 63 steps,
  and the drill card, the lesson sheet, the session sheet and the guided
  set draw it.
- **S2.2 The ladder strip.** Numbered rungs replace "Next steps" and "All N
  steps":
  - the current rung lit;
  - a mark for "film it" or "check it yourself";
  - the goal at the end.

  A lint fails any step name with a comma.
- **S2.3 Drills shown moving.** Where a drill is a part of the serve, the
  model plays that part:
  - from the racket drop up;
  - the toss alone;
  - at half pace;
  - with no stop at the top.

  Each is labelled the model. *Done when* every such step maps to a model
  segment, the others are listed as diagram-only with why, and a render
  test finds the demo on the drill card.
- **S2.4 Demos for the miss ladders.** Use the model's existing dials
  (`trophyHitchSeconds`, `trophyKneeAngle`, `tossArmHold`, `shoulderTilt`,
  `contactReach`, `dropElbowLift`), under the fault demos' rule: the app's
  own row reads outside its band on the fault, and inside on the fix.
  *Done when* `faultDemo.test` covers every miss that can be shown, and
  lists the rest with the reason.
- **S2.5 The court check counts only what it can see.** `tripDrillCheck`
  goes through `filmable`. A self-checked step says "check it yourself", or
  counts toward the next filmable step. Six dots (clean, not yet, unread)
  replace "Film 5 more serves". *Done when* unit tests pass, and shots `14`
  and `18` are re-taken.
- **S2.6 Your serve in six moments.** Six stills of the model with the
  `PHASE_COPY` captions:
  - the fix marked on its moment;
  - the serve path's parts in order, each with one line on why it comes
    first, from `faultOrder.ts`.

  It's on the report (folded), on Progress, and in the glossary's "serve".
- **S2.7 Every fix gets a road.** `Goal` gains `kind: 'miss'`, where a row
  inside its band counts as clean. All 25 fixes then get a road of weeks, a
  guided set and a place on the serve path, "No stop at the top" first.
- **S2.8 Fewer words, one voice.**
  - A word budget for each fix, held by a test.
  - The report and the lesson sheet never print the same line twice.
  - One name for the racket drop, and for every fault, across `verdict`,
    `GOAL_TITLE` and `FAULT_NAME`.
  - `posture_collapse`'s steps coach the trunk.
  - Advice when stuck depends on the kind of step.
  - Every term in a drill has a glossary entry.

### Wave 3: a more accurate, robust and reliable read

- **S3.1 The knee and the trophy off the picture, side-on.** Read the near
  leg, gated on the camera's angle. *Done when* the mocap bench (error by
  angle), the pipeline bench (knee and trophy error), `real-probe` and the
  noise and band-rule checks all agree. Otherwise it's measured and not
  adopted.
- **S3.2 The hand stays in the crop at contact.** Build RTMPose's box from
  the points over ±0.15 s and the racket's box. Reject a one-frame wrist
  jump of more than 0.3 of a body height. *Done when* the pipeline bench's
  contact error falls and fewer drawn serves are refused, with no real clip
  read worse.
- **S3.3 The noise table on the read the app makes:** RTMPose's noise
  inside the sharpened window, MediaPipe's outside. Re-run `bandNoise` and
  `realTakes`. Rows that fail become soft or ungraded, arm extension first.
- **S3.4 The ball rows' noise,** measured by painting a ball on a known arc
  in the pipeline bench.
- **S3.5 Three known faults closed:**
  - H46's timing mix: compare only serves timed the same way, proved in
    `consistency.test.ts`;
  - the speed pass off the wall clock, proved by read-repeat under load;
  - the right refusal reason for 24, 25 and 12 to 15 fps clips, proved in
    the rate tests.
- **S3.6 The filming guide and the framing check agree.** The guide's 4.5 m
  puts a player at 0.27 of the frame, under the check's 0.30. Settle one
  number, proved on the simulated serves.
- **S3.7 The order the body fires in,** where it can be read: legs before
  arm, side-on, shown as an order with its gap, and never graded below its
  resolution. Shoulder-to-elbow and trunk order stay unshown. The ledger
  says why.

### Wave 4: analytics that make a player want to improve

- **S4.1 "Faster since you started."** Compare the first and latest
  sessions with the `apart` rule the speed goal uses. Every speed on every
  screen says "about". *Done when* simulated climbing and flat histories
  pass (a flat one stays silent), and the copy lint finds no bare speed.
- **S4.2 Each serve's type, told once and changed in one tap.** Flat, kick
  or slice, per serve: a default from the player's usual, changed with one
  tap, never inferred. Speed, in-rate and score are split by type, and the
  speed chart draws each type. *Done when* render tests pass on a mixed
  basket, and the tour shoots it.
- **S4.3 The milestone track.** "3 of 5 reached; next: …", built only from
  tests the app already has:
  - a fault fixed (its ladder passed);
  - the 70 and 85 bands crossed;
  - second serves clearly more often in (`clearlyMoreIn`);
  - clearly faster than at the start (`apart`);
  - the steadiest session yet.

  It's on Today and Progress. *Done when* a pure function is tested on
  simulated histories and the tour shoots it.
- **S4.4 First against second, out of the fold:** the speed gap, each one's
  in-rate and score, and "a pro's second serve runs about 17% slower" as a
  fact, not a grade.
- **S4.5 Where the points go, over a session:** `pointsLost` averaged over
  the latest session, with `scoreIfFixed` for the plan's two fixes. *Done
  when* a test proves the shares add up to the gap.
- **S4.6 Placement from your taps.** An optional T, body or wide on a serve
  that went in, then a service-box picture by serve number and type,
  labelled "from your taps". The video can't see the bounce, and the screen
  says so once.
- **S4.7 Film for speed.** A mode that moves the framing check and the
  diagram to the 6 to 7 m placement and asks for slow motion. *Done when*
  the simulated serves show the speed read rate rising from about one in
  five toward three in four.
- **S4.8 How the ball leaves the racket.** The launch angle, from the speed
  fit, shown with its range and never graded. Once types exist: "your kicks
  leave higher than your flats", only when the ranges are apart. *Done
  when* simulated serves with known angles and phone tilts hold 95%
  coverage in `serveSpeed.test.ts`.

### Wave 5: what sits underneath

- **S5.1 A quicker read after hands-free filming.** Pass the viewfinder's
  serve moment with the clip, so the scan searches near it. *Done when*
  read-repeat gives the same read, and the stage times (three runs, the
  median) show the scan shorter.
- **S5.2 The court path, end to end, on a fake camera.**
  1. Draw the model serve in a page.
  2. Write it to a `.y4m` file from Node.
  3. Run Chrome with `--use-file-for-fake-video-capture`.
  4. Drive the framing check, hands-free recording, the court screen and
     the guided set.

  Then soak a 30-minute practice recording, asserting the file's duration
  and a flat heap.
- **S5.3 Code that can carry the next round:**
  - a `ReportHost` that owns the report's props;
  - a test that caps `App.tsx`'s lines;
  - render tests for `FramingCheck`'s states, `PosePlayer`, `TrackPlayer`
    and `StoragePanel`;
  - the nine unused exports deleted.
- **S5.4 Sharing that says how it went:** a failed state with one line,
  tested with a share that rejects, and the button never stuck on
  "Preparing…".

### Wave 6: the close

- **S6.1** Re-run every bench and fill the measures' "End" column.
  - Re-shoot the tour as set `s6` and rescore every screen on the ten
    questions.
  - Regenerate `COPY.md` and write `docs/summit/BEFORE-AFTER.md`.
  - Run `npm run release`, push, and check the live site.
  - Update `STATUS.md` and memory, and add anything only the owner can do
    to `OWNER-STEPS.md`.

### How to run it

- One item at a time, one gated commit each, ticked in `LEDGER.md` with
  what it turned out to be and the proof.
- **For anything a player sees:**
  - use the design-taste-frontend skill inside DESIGN.md (DESIGN.md wins);
  - look at it under playwright-cli at both sizes, and read the console;
  - run web-design-guidelines over the changed files.
- Measure before changing. Every Wave 3 and 4 item starts from its number
  and ends with a new one. A measured "not adopted" is a result.
- Rewrite in the tables, never by patching one screen.
- When an aim and a rule in "What doesn't change" pull against each other,
  keep the rule, and say in the ledger what the aim cost.
- A wave closes with:
  - its benches re-run;
  - the tour re-shot for the screens it touched;
  - `npm run release`;
  - a push, and a live check through Today.
- Run `playwright-cli close-all` at the end of every session.
