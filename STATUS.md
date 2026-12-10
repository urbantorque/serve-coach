# Status

Serve Coach coaches a tennis serve from one phone clip, read entirely on the
device. This page says what works, what is open, and what is the owner's call.
The programmes run newest first below: Summit, then Voice and Teach. Before
those came Mirror (`docs/mirror/PROMPT.md`, `docs/mirror/LEDGER.md`, closed
on 2026-11-29), Elevate (`docs/elevate/PROMPT.md`, `docs/elevate/LEDGER.md`)
and Apex (`docs/apex/HANDOVER.md` with `docs/apex/LEDGER.md`). The visual
rules are `DESIGN.md`, and `README.md` says how to run it.

The current programme is **Summit** (`docs/summit/PROMPT.md`, ledger
`docs/summit/LEDGER.md`): an end-to-end review, then a holistic uplift in
six waves. **Summit is closed: Waves 0 to 6 are done and live
(2026-12-11).** The next round is the owner's call.

**Summit at its close** (S6.1, tour set `s6`: all 56 screens at phone and
laptop size, scored on the ten questions):
- **The ten questions.** On the 41 screens Summit started with, nine of the
  ten means rose and Taps held at 9.1:
  - Visuals 6.0 → 6.9 and Looks finished 6.3 → 7.2;
  - Act on it 7.8 → 8.2, Words 7.8 → 8.0, Width 7.2 → 7.4;
  - Purpose, Action, Mine and Sounds like a coach by 0.03 to 0.12.

  The 15 screens new since then average 7.3 on Looks finished. The lowest
  are the clip on its side, the checked practice video and the accuracy
  page, at 5.
- **The measures** (`PROMPT.md`'s "End" column):
  - every report's first screen holds picture, score, fix, feel, step and
    action, at both sizes, in 2.1 to 2.4 phone screens (3.0 to 3.3 at the
    start);
  - every drill step has a setup and its drawing, 62 of 62; 31 play on the
    model, and the other 31 say why they are drawn only;
  - 15 of the 25 fixes play a model demo, and the other 10 say why not;
    all 25 have a road of weeks and a guided set;
  - no graded row fails the band rule (6 at the start);
  - no speed without "about", no court line under 27 px as the screen
    opens, five kinds of milestone on one track, every state toured;
  - the entry chunk has 18.49 kB of room (5.03 at the start).
- **Missed, or measured and not adopted:**
  - App.tsx is 1,002 lines against an aim of under 1,000, from 1,198. It
    wasn't cut further to make the number; a test caps it at 1,050.
  - The knee off the picture was adopted only along the court, where its
    error came down to 4 to 8 degrees, against an aim of under 5. From the
    guide's spot it was measured and not adopted, and both knees read 55
    to 58 degrees out there.
- **The benches at the close.**
  - The mocap bench prints line for line as at Wave 5.
  - The pipeline bench measures 37 of 42 drawn serves (3 at Summit's start),
    contact 9 ms out at the median. 51 read 69 once, against 72 in every
    other read, alone and in its batch: the run-to-run wobble.
  - The real clips read Saque 83 and 0SAQUE 82, and Rola is refused as
    blurry, with every fingerprint as at Wave 4.
  - Rola's third read once found 6 serves instead of 8, on the slowest scan.
    Three more reads matched. A slow frame is waited for only 25 ms, which
    would fit, and wasn't proved.
- **The words.** `docs/summit/BEFORE-AFTER.md` lists every line a player
  reads that changed in Summit: 137 went and 404 came, in 62 files.
- **SCORING_VERSION stays 8.**
- **Open:**
  - a read that depends neither on what the engine read before (S5.1) nor,
    perhaps, on how fast the machine shows a frame;
  - three screens score 5 on Looks finished, and no item reached them: the
    clip on its side, the checked practice video and the accuracy page;
  - the split stylesheets are 19.71 of 20 kB gzip.
- **For the owner:** `docs/next/OWNER-STEPS.md` has a new Summit section,
  unranked: the court path and a practice on a real phone, serves filmed
  from behind and from the side for speed, a coach's look at the drill
  setups, and the before-and-after list.

**Wave 5, what sits underneath** (tour set `s5`: the report, the camera,
the sheets, Settings and the share choice, at phone and laptop size):
- **A quicker read after hands-free filming** (S5.1), measured and left out.
  A scan near the viewfinder's serve times was shorter, but moved the read
  by a point or two: the pose engine carries what the scan saw into the
  swing. `read-repeat.mjs` now prints each run's serve and stage times.
- **The court path on a fake camera** (S5.2). `node scripts/fake-camera.mjs
  court` plays the drawn model serve as Chrome's camera. It walks the framing
  check, hands-free recording, the court screen and a set, in about 100 s.
  `soak` films a 30-minute practice; the app stops it at 20 minutes, the file
  keeps its length, and the heap stays flat.
  - The walk found the second hands-free serve taking the page out of the
    app, back to whatever the tab showed before it. `backStack.ts` now waits
    for its own back to land before it pushes.
  - The drawn serve reads about two times in three, live, so the walk films
    again when a read refuses.
- **Code that carries the next round** (S5.3). `ReportHost` owns the report's
  props, and App.tsx fell from 1196 lines to 1002, held under 1050 by a test.
  `FramingCheck`, `PosePlayer`, `TrackPlayer` and `StoragePanel` have render
  tests. Ten unused exports and three unused components are gone, and
  `deadExports.test.ts` keeps it so. The entry chunk fell from 383.05 kB to
  366.44 kB.
- **Sharing that says how it went** (S5.4). A share, save or export that
  throws now ends on "That didn’t work. Try again", and the button is free
  to try again. It used to stay on "Preparing…".
- **The benches at the close.** The mocap bench prints line for line as at
  Wave 4's close. The pipeline bench measures 36 of 42 drawn serves: 52 was
  refused once and measured at 70 in all five reads since, and every serve
  read at both closes scores the same. The real clips read Saque 83, 0SAQUE
  82 and Rola refused as blurry, with every fingerprint as at Wave 4.
- **SCORING_VERSION stays 8.** Nothing graded moved in this wave.
- **Open:**
  - the same serve reads a point or two apart depending on what the engine
    read before it (S5.1);
  - the fake-camera walk needs the dev server and runs for minutes, so it
    isn't in the release;
  - the first soak's missing file wasn't reproduced;
  - the split stylesheets are 19.71 of 20 kB gzip.

**Wave 4, analytics that make a player want to improve** (tour set `s4`:
Today, Progress, the report, the court screen and the filming guide, at
phone and laptop size):
- **Faster since you started** (S4.1). Progress sets the latest session
  against the first and says so only when the two ranges are clear of each
  other. A gate test holds every speed on every screen to "about".
- **One serve type at a time** (S4.2). Every speed comparison stays inside a
  type. Progress draws a speed chart for each type and sets the types side
  by side, and the court screen changes a fresh serve's type in one tap.
- **The milestone track on a phone's Today** (S4.3), in one line beside its
  stops, with the closest stop called "Next".
- **First serves against second** (S4.4), out of the fold: each one's typical
  score, in-rate from the player's taps and speed, with the gap said beside
  a pro's as a fact.
- **Where the points go** (S4.5). The gap between the typical score and 100
  is split across the areas over the latest session, with what the plan's
  two fixes are worth.
- **Where in the box** (S4.6). A serve tapped in says wide, body or T, and
  Progress draws the taps in a service box for each serve number and type.
- **Film for speed** (S4.7). Set to Speed, the framing check moves the
  player to six to seven metres, aimed past them towards the net, and asks
  the camera for slow motion. The guide and the first-time card draw the
  speed placement. On the simulated serves at 60 fps, a speed is read on 13%
  from the guide's spot, 74% where the check says film, 83% at 120 fps.
- **How the ball leaves the racket** (S4.8). The launch angle comes off the
  speed fit, with down taken from the toss and the range taken across the
  phone's lean. The report draws it and says it as a band, never graded;
  Progress says "Your kicks leave the racket higher than your flats" only
  when the ranges are apart. On 593 simulated serves from turned and leaning
  phones, the range held the true angle on 99.8%.
- **The benches at the close.** The mocap bench prints line for line as at
  Wave 3's close. The pipeline bench measures 37 of 42 drawn serves, contact
  9 ms out at the median, as at Wave 3. The real clips read Saque 83, 0SAQUE
  82 and Rola refused as blurry, with every fingerprint as at Wave 3.
- **SCORING_VERSION stays 8.** Nothing graded moved in this wave.
- **Open:**
  - the side call (S4.7) trusts the pose model's left and right in a side
    view, which real footage can swap;
  - the launch angle has met no real ball: the simulated ones carry drag
    but no spin, and the landing serve has no speed, so the sample report
    shows no angle;
  - the split stylesheets are 19.72 of 20 kB gzip, and the entry chunk is
    383.05 of 385 kB.

**Wave 3, a more accurate, robust and reliable read** (tour set `s3`: the
report and the accuracy page, at phone and laptop size):
- **The hand at contact** (S3.2). A wrist a model loses for a few frames is
  put back on its path, and RTMPose's crop reaches an arm above the head. On
  the pipeline bench's 42 drawn serves, 37 are read where 3 were, and
  contact's moment is 9 ms out at the median, from 50.
- **The knee along the court** (S3.1). With the phone behind or in front of
  the server, the trophy and the knee bend come off the picture's nearer
  leg. From the guide's spot the 3D knees stay: the picture's knees read
  worse on two benches of three.
- **The noise table is the app's own read** (S3.3), RTMPose's sharpened
  window included. Arm extension, the elbow at the drop, shoulder tilt and
  the 3D knee move as far as their targets there, so they are graded only
  far outside.
- **The ball rows measured** (S3.4) on a ball painted on a known arc, and
  in the noise table with the rest.
- **Three faults closed** (S3.5): load ratio is compared only between serves
  timed alike; the speed pass is bounded by its frames, not the wall clock;
  a slow file is refused for its frame rate. The Rola serve's refusal and
  the blur gate's flip were measured and left: both are the picture.
- **The framing check matches the guide** (S3.6). Its floor is 0.22 of the
  picture, from 0.30, so nobody filmed from 4 to 5 m is told to move closer.
- **Which led, the legs or the arm** (S3.7), from the side at 20 fps and
  up, with the gap in tenths of a second, the finest step two takes agree
  on. The trunk and the hand stay unshown.
- **The benches at the close.** The mocap bench reads every moment and
  reading as it did after S3.1, the score 1 to 2 points higher from S3.3.
  The pipeline bench measures 37 of 42 drawn serves, contact 11 ms out at
  the median. The real clips read as at S3.3: Saque 83, 0SAQUE 82, and Rola
  refused as blurry.
- **SCORING_VERSION 8** goes out with this wave. It is a measurement, so a
  serve saved before keeps its score as its own era, and every new read is
  scored on 8.
- **Open:**
  - from the guide's spot the knee still stands on MediaPipe's 3D knee;
  - from behind, the read finds the right swing on 4 of the 42 drawn serves
    (S3.1);
  - a first read, made before the sharper tracker is on the phone, hedges
    as the full read does (measured at the close), so a first report names
    fewer fixes: the landing serve's names none, where its full read names
    the drop;
  - `TossMap` on the report borrows Progress's chart styles (found at S3.7);
  - the entry chunk is 380.94 of 385 kB.

**Wave 2, coaching a player can see** (tour set `s2`, every screen at phone
and laptop size):
- **Every drill step is drawn** (S2.1). Each of the 62 steps on the 25
  ladders has a setup seen from above: where you stand, the ball, the target
  and what a good one looks like.
- **The ladder as numbered rungs** (S2.2), each marked "film it" or "check it
  yourself", with the goal at the end. No step name has a comma.
- **Drills shown moving** (S2.3). The model plays the part of the serve a
  step works on, under the step: 31 of the 62 steps, from the toss, the
  racket drop up, half pace and the swing with no stop.
- **Misses shown moving** (S2.4), beside their fix, for the 8 the rig can
  pose. The rest are listed with why.
- **The court check counts only what serves can show** (S2.5). A step with
  no served ball says "Check it yourself" and its bar, and six dots replace
  "Film 5 more serves".
- **Your serve in six moments** (S2.6), on the model, with the fix marked on
  its moment and the order fixes go in, with why.
- **A road for every fix** (S2.7). A miss gets a goal with weeks up its own
  ladder, a guided set counted on its row and a place on the serve path:
  25 of 25 fixes, "No stop at the top" first.
- **One voice, fewer words** (S2.8):
  - one how a step, and one name a fault, the racket drop's included;
  - posture's ladder coaches the trunk;
  - easing off fits the drill;
  - five more court words a tap away;
  - the lesson leaves out what the report said, so its first phone screen
    went from 142 words to 48;
  - 210 words a fix at most, held by a test, with a mean of 195.
- **Against `s1`:** every phone report still holds the picture, the score,
  the fix, the feel, the step and the one action on its first screen, in
  2.1 to 2.4 screens.
- **Open:**
  - the other 31 steps aren't part of the serve (points, throws, catches),
    so nothing plays for them;
  - 13 of the 21 misses with a ladder can't be posed by the rig, so they
    have no demo;
  - the entry chunk is 379.22 of 385 kB.

**Wave 1, the journey** (tour set `s1`, every screen at phone and laptop size):
- **The report's first phone screen does its job** (S1.1, S1.2). Every
  report the tour opens holds the picture, the fix by its miss, the feel,
  the step, the score with its band and the one action, on a phone and a
  laptop. One fix reads as see it, feel it, drill it, check it, and the rest
  is in one fold, "More on this serve".
- **Progress and Today.** Progress opens on the typical score and the
  ribbon, with the next band drawn, then the milestone track (S1.3). Today
  says what moved, naming the newest milestone (S1.4).
- **The landing and the studio.** The landing gives its real serve the
  stage, with the fix beside it (S1.5). Every serve gets the studio: one
  tool row and key map, and a kept clip on the app's own controls (S1.6).
- **Every state designed** (S1.7). A refused upload has its own screen with
  a picture for each reason, a failure is said in a line where it was
  tried, an empty Progress draws an example season, and no signal has its
  own screen.
- **Readable by everyone** (S1.8). Type is in rem, so a browser's text size
  reaches every line. Nothing is cut or pushed sideways at 200%, at 320 px
  or with reduced motion. Focus moves to each screen's heading, and
  `a11y.test.ts` covers 17 screens.
- **On court at 27 px** (S1.9). Every line on the court screen is 27 px or
  more, and a guided set shows the drill's shape on the model.
- **Against `s0`:**
  - court lines under 27 px went from 142 to none;
  - speeds without "about" went from 10 to none;
  - lines under 14 px on the coach's page went from 4 to none.
- **Open:**
  - at 320 by 640 px, the two refusals' button and a passed set's "Move up a
    step" sit just under the fold;
  - the guided set's picture shows for the 10 faults the model can show,
    until S2.1 draws a setup for every step;
  - the entry chunk is 373.71 of 385 kB.

**Wave 0** measured where the app starts.
- **The tour sees what a player sees** (S0.1). It covers 41 screens at
  phone and laptop size, plus 320 px, reduced motion and 200% text. It
  also counts words above the fold, court lines under 27 px and speeds
  without "about". At 200% text nothing scales. Court screens carry 4 to 13
  lines under 27 px each, and Today shows 5 bare speeds.
- **Every screen scored on ten questions** (S0.2, set `s0`). The tenth is
  "Looks finished", which averaged 6.3. The lowest screens were the coach's
  page (3), then 08 (4), then 28, 32b and 20 (5). The coach's page was
  printing "Nothing stood out" over a real plan; that is fixed.
- **The read's honest baseline** (S0.3). The score moves up to 7 points
  between copies of a real serve, not "1 to 9", and `RETEST_SD` is
  re-measured. Read-repeat gives the same read 5 times in 5 on all three
  readable clips. The Rola serve is refused for a still wrist, and the blur
  gate flips on re-encoded copies; both go to S3.5.
- **Room to build** (S0.4). The coaching words moved off the first screen
  (`coachingCore.ts`). The entry chunk is 365.72 of 385 kB, 19.28 kB of room,
  and `bundle.test.ts` caps every module of 5 kB or more
  (`scripts/entry-map.mjs` says what each one costs).

Before it, **Voice** (`docs/voice/PROMPT.md`, ledger
`docs/voice/LEDGER.md`, tour sets `t4` before and `v3` after), closed and
live on 2026-12-03. It worked on the words a player reads, how practical the
coaching is, and what the score means.
- **The words.**
  - `docs/voice/COPY.md` holds every line a player can read, checked in the
    gate.
  - The gate fails on any line with one of seven machine habits.
  - Measurements are named "Your …", and a fix is headed by its miss.
  - Times read as a player would ("about half a second").
  - The comparison says "A good serve", with its source a tap away.
- **The coaching.** All 25 fixes answer six questions, in order:
  1. what your video shows;
  2. why it costs you;
  3. one feel;
  4. a drill with a real ball by step 2;
  5. how you'll know on court;
  6. what the next video checks.

  The timing fault is rewritten around "No stop at the top".
- **The score.** "What does 84 mean?" under the number gives:
  - a good serve's score, about 85 (`LAB_SERVES`);
  - why not 100;
  - where the missing points are;
  - what the first fix is worth on this serve's own arithmetic
    (`scoreIfFixed`);
  - the next step up.

  Progress names the next step up too.
- **The measures.** "Sounds like a coach" went from 6.4 to 7.9, and "Act on
  it" from 7.5 to 8.0. Every changed line is in `docs/voice/BEFORE-AFTER.md`.
- **Open:**
  - the owner's coach read of the new coaching;
  - where the score's bands start (`docs/next/OWNER-STEPS.md`);
  - the entry chunk at 379.97 of 385 kB, made room for at Summit S0.4.

Before it, **Teach** (`docs/teach/PROMPT.md`, ledger
`docs/teach/LEDGER.md`, tour sets `t0` before and `t4` after). It started
from a review of the app end to end, then worked through coaching a player
can act on, a comparison on their own footage, and a clearer first-time
path. All four waves are done and live (2026-11-30). Every screen was
rescored on eight questions, and "Act on it" rose from 6.3 to 7.3.

Waves 0, 1 and 2:
- **The tour.** It catches cut-off boxes.
- **The coaching.** Every one of the 29 graded misses has a full fix:
  ladder, lesson, and causes read off the same serve.
- **The report.** It shows up to two things to work on, with the lesson
  under the fix.
- **Today.** It carries a first serve's fix.
- **The comparison.** It says what it is next to and what to look at. It
  shows the player's own video beside a good serve filmed from their
  phone's view. A timing fault gets real-time play with time bars, and a
  check row lights its part.
- **The ghost** over the player's video was measured and left out (T2.4).

Wave 3, a first-time player knows where they are:
- **Nothing is cut off.** Meanings sit on the top layer, and a row that
  scrolls fades at its edge.
- **One name per fault** on every screen. Today's goal says "Because …" with
  the fault's own name.
- **Today after a first serve** shows its next step, and says "score so
  far" until there are three serves.
- **A first report has a key** to the page, until "Got it". The report's
  headings follow a player's questions.
- **On a laptop** the report's pictures sit on the left and its words on the
  right.
- **Progress** says its fault rows in a player's words.
- **`npm run release`** walks the first-time path from an empty device.
- **The court screen** says the fix's first move under the fault (T4.2).

Still open from Teach: the coach's read of the new lessons
(`docs/next/OWNER-STEPS.md`).

Finished ledgers from earlier loops are in `docs/history/` and `docs/next/`, with
the full design record that used to be the README
(`docs/history/README-design-record.md`). Source comments cite them by their old
names.

## What works

- **One serve, read and coached.** Filmed in the app or picked from the camera
  roll; MediaPipe finds the body and RTMPose refines the swing. The report opens
  on the player's own clip held at the moment of the first fix, with the shape
  to aim for where a figure can be drawn honestly, and leads with any injury
  warning. Two to four fixes, worst cause first.
- **Coaching you can see and follow.** Ten of the eleven faults are shown
  moving on a model serve, the fault beside its fix, from the camera the fault
  is read from; the eleventh is measured to have nothing a camera can show.
  Each fault has a short lesson: what it costs and what good looks like, every
  claim cited or marked as coaching, and the player's own earlier serve that
  had it right. A drill check runs as a guided set, hands-free, the phone on a
  bag: the step and cue said, each serve read against the drill's one fault,
  and the set ended when it has an answer. A serve filmed after a drill block
  is read against that drill first, past the player's own spread.
- **Honest by construction.** Every graded band rests on a study or on real
  serve motion, named beside it; a reading with neither is shown and never
  graded. A clip the engine cannot trust is refused with what to change. The
  `/accuracy` page is built from the tables the engine grades with.
- **Against the player's own serve.** Each serve read against their usual and
  their best, past their own measured noise.
- **On court.** Hands-free recording with a spoken countdown and framing check,
  a glance between serves, a court card, and today's session in minutes.
- **Over time.** Today answers what the serve is like now, whether it is
  getting better and what to do this week, on its first screen; each recent
  serve's card is held at its own fault and says its score against the
  player's usual, past their noise. Progress is one story: the serve now,
  "since you started" on the player's own two bodies with one graded fault
  marked on both, the faults serve by serve against the drill check's mark,
  speed (about, with its range, never graded), what changed, and one fold for
  the rest. After a drill block, the next report leads with whether it worked
  and what to do next.
- **The laptop studio,** on the rail. Frame keys (arrows, J K L, 1 to 6),
  zoom and pan, lines and angles measured on the picture and kept with the
  serve and shown on the coach's page, the best serve's ghost at four
  strengths, a still or an annotated clip saved on the device, and two or
  four up: this serve beside the best, the last and one from a month before,
  every clip moved to the same moment together.
- **Sharing, by the player only.** A poster, a slow-motion clip, then and now,
  and a coach's page.
- **Offline and protected.** One stated download, a first read before the
  refinement model is in, a rolling local copy, and export and import that
  carry everything, the plan included.
- **The commercial surface, switched off.** Free and Plus behind one
  `can(feature)`, a signed pass with no accounts, Cloudflare Pages Functions for
  checkout (monthly, and by the year and with a trial when the owner sets them),
  claim, refresh and the portal, tested against a local stand-in. None of it
  makes a request until the owner switches it on.

## The test site

**https://urbantorque.github.io/serve-coach/**, public, built and published from
`main` on every push (`.github/workflows/pages.yml`, GitHub Pages). A first read
of an 18 s clip there reached the report in 40 s in Chrome on a laptop
(2026-11-24), the basket scored behind it. Payments are off. GitHub Pages sets
no response headers, so the content security policy in `public/_headers` does
not apply there and the swing refine runs on one thread. Not yet opened on a
phone.

## What is open

- **Nothing has run on a real phone,** and nothing has decoded in Safari's
  engine or Firefox (the owner's yes to a 200 MB download).
- **Real footage is thin:** four licensed tennis clips, all 640 by 480 or
  smaller. Whether the trophy and knee should be read off the picture side-on
  waits on sharper footage or the owner's own serves (A1.1).
- **The report's moment** holds the player's footage at the fix's moment and
  paints the body part the fix is about, but draws the target figure on 1 of
  7 serves, by the rule that no picture-space shape is re-measured as a 3D
  angle.
- **The front door** plays a licensed real serve with its own read. On slow
  4G with a four times slower processor its LCP is 1.7 to 1.9 s and the clip
  is in by 2.6 s (W6.10), measured in Chrome, not on a phone. Ask the coach
  is not built (egress, the owner's call).
- **A first read** reaches the report in 45 to 54 s on an 18 s clip, the
  rest of the basket scored behind it (W6.9). The scan that finds the serve
  was half of that; its first look is now sparser, 23% fewer readings on that
  clip (W6.14), not yet timed on a quiet machine or a phone. Against serve
  times marked by eye in the four bench clips it finds 12 of 13 (W6.11) and
  calls 2 rally shots serves where it called 7 (W6.12). Only serves are
  graded; other shots are left out and counted (W6.13).
- **The drill library** has not had a coach's full review.
- **Recording a whole practice in the app** works where the browser can write
  a file as it records (N4.4), but has not run past 150 s in a browser or on a
  phone.

## The owner's call

Everything only the owner can do is in `docs/next/OWNER-STEPS.md`, in order:
what is free and what Plus costs (the Apex proposal is
`docs/apex/PLANS-PROPOSAL.md`), a Stripe account and its prices (monthly, and
optionally yearly and a trial), the pass keys, a domain (the remote is done), the
Cloudflare Pages project, a reading of the terms and privacy page, and the
switch to live. Also: the owner's own serves in `bench-data/own/`, more licensed
footage, the 200 MB browser download, and whether Ask the coach may ever be
switched on.

## Resuming this loop

The Elevate programme is closed (2026-11-26), on `main` and pushed to `main`
and `apex`. It lifted how the app feels, explains and reads, in five waves
over 23 scored screens; the ledger's close has every screen's before and
after scores. A screen tour is committed: `node scripts/tour.mjs <set>`
against the dev server on 5180 shoots every main screen at 390 by 844 and 1440
by 900, with its console, its words, its lime actions, clipped text and width
use, into `docs/elevate/gallery/`, and `docs/elevate/gallery/index.html` sets
any two sets side by side (`w0`, the baseline, to `w5`, the close). Before it,
Apex closed on 2026-11-23 (tagged `apex-close`); its galleries are
`docs/lift/apex-gallery.html` and `docs/lift/apex-gallery-laptop.html`. What is
left is in "What is open" and "The owner's call" above. After the close, the
laptop court screen drew the player's serve beside its reading (E5.7).

**Mirror is closed** (2026-11-29), on `main` and pushed to `main` and
`apex`. It was about pictures: the player's own serve wherever the app talks
about it, and a picture wherever one can say honestly what words say. Five
waves over 26 scored screens, with real footage in the tour for the first
time (`?demo=real`, the landing's licensed serve as a stored report); the
ledger's close has every screen's before and after scores, in sets `m0` to
`m5` beside Elevate's in `docs/elevate/gallery/`. Two items were measured and
not adopted (M1.3, M3.4). After the close the engine was made to read a clip
the same way twice (M6.1, `scripts/read-repeat.mjs` measures it), which
unblocked the one item that waited on it: "See a sample report" now opens
the landing's real serve with its clip, credited and labelled a sample, and
the landing's card says that read's 84 (M3.1; the simulated serve stands in
offline). And a reopened report with its clip kept now holds that clip at the
top on a phone, and on the laptop court screen, the body placed from the
stored track (M6.2, `lib/figure/pictureBody.ts`).

The suite runs **2,508 checks** (2026-11-29, after M6.2). The last
loop tag is `loop-green-15`, from the August loop.

The entry chunk budget is 132 kB gzip and 385 kB raw (`bundle.test.ts`); it is
372.94 kB raw and 126.71 kB gzip after M6.2 (372.66 and 126.49 at Mirror's
close, after M0.4 moved what the first screen doesn't use into the chunks that
do). A module the entry already holds is imported statically: imported
dynamically, every export it has stays in the entry. The split stylesheets are
at 19.41 kB gzip of their 20 kB budget, and the entry stylesheet at 9.43 of
14, after Elevate took out rules nothing drew (E0.3, E2.0); a new screen style still
pays for itself from what it replaces. Run `npm run build` before trusting a
size figure: `bundle.test.ts` reads `dist/`.

How to work here, in short:

- One commit per ledger item, ticked in the programme's ledger with what it
  turned out to be and how it was proved. A measured "not adopted" is a result.
- After a visual change, shoot the tour and look: `scripts/tour.mjs` shows a
  clipped label or a second lime action in its own numbers.
- Before a commit, chained so a failure cannot commit: `npm run typecheck`,
  `npx eslint .`, `npm run build`, `npm test`. `npm run release` runs all of it
  and then checks the built app offline in a browser.
- `SCORING_VERSION` is 7: a change that moves a saved report's number bumps it
  and says whether it is `card-bands` or a `measurement`.
- Long browser timings on this machine are unreliable: other apps load the
  CPU. Measure on a quiet machine.
- Edit files that hold backslashes with the Edit or Write tool; shell heredocs
  drop them.
- This section is held to the suite by `handover.test.ts`: the check count
  above must stay within a few percent of the suite's own.
