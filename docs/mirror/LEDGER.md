# Mirror ledger

The programme's brief is `docs/mirror/PROMPT.md`. One line per item: its
wave, what it turned out to be, and how it was proved. A measured "not
adopted" is a result. Items are ticked as they are committed.

## How a screen is scored

The same seven questions as Elevate, from the tour's shots at both sizes
("How a screen is scored" in `docs/elevate/LEDGER.md`): purpose, one main
action, "that's mine", width on a laptop, words, how much the visuals
explain, and taps to the next useful thing. The tour's own measures (screens
tall, words on the first screen, lime actions, text under 14 px, sideways
scroll, width use, console errors) sit in each set's `log.json`.

## Where it starts

Elevate's close (E5.6) with the laptop court screen (E5.7). Wave 0 reshoots
this as set `m0`, adds the two real-footage screens, and rescores only where
a shot differs.

| Screen | Purpose | Action | Mine | Width | Words | Visuals | Taps |
|---|---|---|---|---|---|---|---|
| 01 Landing | 9 | 8 | 5 | 7 | 7 | 5 | 9 |
| 02 Sample report | 8 | 6 | 4 | 7 | 7 | 7 | 9 |
| 03 Camera’s first-time card | 9 | 8 | – | 6 | 9 | 4 | 9 |
| 04 Filming guide | 9 | 8 | – | 6 | 8 | 8 | 7 |
| 05 Checking a clip | 9 | 9 | 5 | 5 | 7 | 6 | 10 |
| 06 Fresh report | 8 | 7 | 7 | 8 | 7 | 7 | 9 |
| 07 Report, reopened | 8 | 7 | 7 | 8 | 7 | 7 | 9 |
| 08 Lesson sheet | 8 | 7 | 4 | 6 | 8 | 8 | 7 |
| 09 Report after a drill | 8 | 6 | 7 | 8 | 7 | 6 | 9 |
| 10 Today | 8 | 8 | 6 | 7 | 8 | 6 | 9 |
| 11 Today’s session sheet | 8 | 8 | 5 | 6 | 7 | 4 | 9 |
| 12 Progress | 7 | 8 | 8 | 8 | 7 | 7 | 9 |
| 13 Settings | 8 | 9 | – | 6 | 8 | – | 9 |
| 13b Settings, never chosen | 8 | 9 | – | 6 | 8 | – | 9 |
| 14 Court screen | 8 | 8 | 6 | 8 | 7 | 5 | 10 |
| 15 Court, refused | 9 | 9 | – | 5 | 8 | 4 | 10 |
| 16 Court, strain | 8 | 8 | 6 | 8 | 6 | 5 | 10 |
| 17 Court, a fault moving | 8 | 8 | 7 | 8 | 7 | 5 | 10 |
| 18 Guided set | 8 | 8 | 6 | 8 | 7 | 5 | 10 |
| 19 Guided set, passed | 7 | 8 | 6 | 8 | 6 | 5 | 9 |
| 20 Practice video, checked | 7 | 8 | 5 | 6 | 7 | 6 | 7 |
| 21 Practice video, before | 9 | 8 | – | 5 | 7 | 3 | 9 |
| 22 Basket | 7 | 7 | 6 | 8 | 7 | 6 | 9 |
| **Mean** | **8.1** | **7.8** | **5.9** | **6.9** | **7.3** | **5.7** | **9.0** |

The tour's lime count at the start (set `w5`, with `e57` for the court
screens), before M0.2 teaches it to count only a sheet's own:

- Two on the laptop's sample report, fresh report, reopened report, report
  after a drill and basket: the main action and the player's play button
  (`watch-play`).
- Two on a phone's Today: "Start today's session" and the tab bar's Film tab.
- Two or three on every sheet (the camera's card, the lesson, the session,
  Settings), counting the screen behind it.

The budgets at the start: the entry chunk 382.60 of 385 kB raw and 130.23 of
132 kB gzip; the entry stylesheet 8.89 of 14 kB gzip; the split stylesheets
19.61 of 20 kB gzip. 2,474 checks pass.

## Wave 0: real footage and a baseline

- [x] **M0.1 A real report to measure against.** `scripts/landing-serve.mjs`
  now files its read as a stored report too (`public/landing/report.json`,
  38 kB): the frames dropped, the track kept, every clip time (the moments,
  the window, the track, contact, the ball's curve and the toss) moved onto
  the committed `serve.mp4` by matching the copy against the clip picture by
  picture, and one serve in it, since the copy is that serve alone.
  `--report` writes it alone, leaving the landing's clip and card as they
  are. `?demo=real` keeps the clip as a player's is kept and reopens the
  report; `&glance` opens the court screen. The tour shoots both
  (`07b-report-real`, `14b-glance-real`). `landingReport.test.ts` holds it:
  a report the app opens, on today's rubric, its score and first fix its
  own card's, every time inside the clip.

  Found on the way, and recorded rather than hidden:
  - *The engine doesn't read this clip the same way twice.* The landing's
    card was 79 with "Hitting elbow at drop"; two runs today read 83 with
    "Racket drop" (the trophy and the drop on one frame) and 84 with
    "Hitting elbow at drop". The extractor seeks the clip and gives up on
    a slow seek, so how busy the machine is changes the frames read. The
    trimmed copy itself reads 79 with another first fix, "Time from trophy
    to contact". So the report is the 84 read, the latest; the landing and
    a report of its serve must come from one run, which the script's full
    run now does, and M3.1 does that before the sample report becomes this
    serve.
  - *The court screen and the report disagree on a serve with no graded
    fault.* This serve's report says "Work on this next: Hitting elbow at
    drop" (the card row furthest off its band); the court screen says
    "Nothing stood out on that one", because it reads only the graded
    faults. Added as M1.4.
- [x] **M0.2 A sheet's own count.** Over an open sheet (the topmost
  `role="dialog"` with `aria-modal`), the tour now measures the sheet alone:
  its lime actions, its first-screen words and controls, and its width.
  The dimmed screen behind it can't be pressed or read. Recounted at both
  sizes:

  | Sheet | Lime | Words first, laptop | Width, laptop |
  |---|---|---|---|
  | 03 Camera's first-time card | 2 → **1** | 158 → **65** | 1 → **1** |
  | 08 Lesson sheet | 3 → **1** | 205 → **73** | 0.82 → **0.36** |
  | 11 Today's session sheet | 3 → **1** | 241 → **80** | 0.86 → **0.38** |
  | 13 Settings | 2 → **0** | 279 → **118** | 0.86 → **0.37** |
  | 13b Settings, never chosen | 2 → **0** | 276 → **115** | 0.86 → **0.37** |

  Each sheet has one lime action of its own, and Settings none (its choices
  are chosen states, not actions). The width is the finding: on a laptop
  the sheets use about a third of the width, which the old measure hid
  behind the screen they cover. That is M4.1's and M4.2's starting point.
  The camera's card is the full-width camera, so 1 is right. On a phone the
  sheets read 0.9 to 0.92 (from 0.96 to 1).
- [x] **M0.3 The baseline.** Set `m0`, shot at 47025796: 50 shots at both
  sizes, none failed, nothing clipped, no console errors. Against `w5` and
  `e57`, the measures moved only where M0.2 changed what is measured (the
  sheets, and the filming guide, which is a sheet too: 0.36 of a laptop's
  width, no lime action of its own) and where the court screen's "Read
  aloud" chip came or went with the browser's voices. No screen was
  rescored: the shots are the same. Still more than one lime action, as
  Wave 1 found: the play button beside the main action on the laptop's
  sample, fresh, reopened and after-a-drill reports and the basket, and
  the Film button beside "Start today's session" on Today at both sizes.

  The two new screens, scored:

  | Screen | Purpose | Action | Mine | Width | Words | Visuals | Taps |
  |---|---|---|---|---|---|---|---|
  | 07b Report on real footage | 8 | 8 | 8 | 8 | 7 | 7 | 9 |
  | 14b Court screen on real footage | 6 | 8 | 7 | 7 | 5 | 5 | 10 |

  The real report is the reopened report with the player's own clip and
  its moments under it (on a laptop the clip leads; on a phone the figure
  replay leads and the clip sits under it), and the only report with one
  lime action, since the browser's own controls play the kept clip. The
  real court screen says "Nothing stood out. Hit another." over a serve
  its report says to work on (M1.4), which costs it purpose and words.

  Means over the 25 screens: purpose 8.0, action 7.8, mine 6.1, width 6.9,
  words 7.2, visuals 5.7, taps 9.0.
- [x] **M0.4 Make room.** The entry chunk carried code for questions asked
  after the first paint, or after a tap. Read off a source-mapped build:
  - the offline badge's "is the model cached?" pulled in all three engine
    modules (the pose engine, the object engine, the refine engine and
    RTMPose's decoder); they now load when the question is asked;
  - the clip store loads with a reopened report, after a read, or when a
    clip is forgotten, not with the entry;
  - the backup code loads on the tap that exports it;
  - `isIOS`, `isInstalled` and `meteredConnection` moved to
    `lib/platform.ts`, so the first screen asks them without the backup
    code and the engine downloader (both re-export them).

  The entry chunk goes from 382.60 to 372.16 kB raw (10.44 freed) and from
  130.23 to 126.26 kB gzip (3.97 freed). The split stylesheets have no dead
  rules left (every class a source file names, or builds from a state, is
  drawn), so the room there is a move: Today draws the serve cards for every
  returning player, so their rules join Today's in the entry sheet. The split
  sheets go from 19.61 to 19.02 kB gzip (0.59 freed), the entry sheet from
  8.89 to 9.13 of its 14. The badge, Today, the landing and a reopened
  report with its kept clip were shot at both sizes with no console errors;
  the clip loads on both.

## Wave 1: one main action

- [x] **M1.1 Play isn't the main action.** The player's play button
  (`.watch-play`: the report's clip, the studio, the lesson's model, the
  track player) and the side by side's (`.side-play-btn`) were lime fills
  beside the screen's main action. Both are now the raised ink control
  (`--ink-4`, the icon in `--fg`), the same family as the Slow chip beside
  them, at the same size, with the same press and keys. The played-so-far
  bar stays lime: it is the current thing. The tour now counts one lime
  action on the sample, fresh, reopened, real and after-a-drill reports
  and the basket at both sizes (from two on a laptop). The lesson sheet
  counts none on its first screen: its pause was its only lime. Its action
  is further down the sheet, which M4.1's two panes bring up.
  `oneLime.test.ts` holds both rules. The tour's basket waits 9 s, not 6:
  it records its clip in real time, and at 6 s it was caught between
  screens twice.
- [x] **M1.2 The phone's Film tab.** DESIGN.md asks for both "the lime film
  button" between Today and Progress and one lime action a screen. On Today
  both stood lime: "Start today's session" and the Film button (the tab bar
  on a phone, the rail on a laptop). Decided by the screen: where it shows a
  lime main action of its own (`.shell:has(.btn--primary)`), the Film button
  steps back to a lime ring on ink, still the film button; where filming is
  the only action (Progress), it stays a fill. One CSS rule in Today's
  sheet, no prop to keep in step, so a Today with no programme (and no lime
  of its own) keeps a lime Film. The tour counts one lime on Today at both
  sizes (from two) and one on Progress. `oneLime.test.ts` holds it.
- [x] **M1.3 The report's first screen: not adopted, measured.** Listed
  control by control on `?demo=report`:
  - *Laptop, 19:* back and share (2); the studio's tools under the clip
    (11): the clip's play overlay and play button, the speed, a frame back
    and forward, the six moments; the right pane (6): the score's word and
    the speed's "Likely", each a tap to their meaning, the drill card, the
    second fix, "Start the drill" (the one lime) and "Film another serve".
  - *Phone, 7:* back, share, the two words, the drill card, "Start the
    drill" and "Film another serve".

  The laptop's count is the studio, which DESIGN.md makes the laptop's
  reason to exist, grouped under the clip. The right pane holds six, one of
  them lime, and nothing on it is off the next step. Folding the studio's
  tools would take away what the laptop is for, so nothing was folded. With
  M1.1 the screen has one lime action at both sizes, which is what this item
  was after.
- [x] **M1.4 The court screen names what the report names** (found in
  M0.1). The report leads with its graded faults, or, with none, the card's
  own focus (`plan = ranked.length ? ranked : [analysis.focus]`); the court
  screen read only the graded faults and said "Nothing stood out. Hit
  another." The court screen now falls back to the same focus, on court and
  off, and its laptop figure holds as the report's does (W5.3, W6.4): a
  graded fault at its row's moment with its part, a card-row fix at that
  row's moment with that row's part. On the real serve it now says
  "Hitting elbow at drop", held at the racket drop with the hitting arm
  painted, as its report does. A refused clip still names nothing. Proved
  on the real serve in `courtScreen.test.ts`, at both sizes in the tour;
  the other court screens read the same.

**Wave 1 closed.** Set `m1`, shot at 350b09a5: 50 shots, none failed, no
console errors, and no screen at either size with more than one lime action
(from seven). Before and after: `m0-m1-laptop-report_Today_real.jpg` and
`m0-m1-phone-Today_real.jpg`. Rescored: action on the sample report 6 to 7,
the fresh and reopened reports 7 to 8, the report after a drill 6 to 7,
Today 8 to 9, the basket 7 to 8; the court screen on real footage, purpose
6 to 8 and words 5 to 7. Means over the 25 screens: purpose 8.0 to 8.1,
action 7.8 to 8.1; the rest unchanged (mine 6.1, width 6.9, words 7.2,
visuals 5.7, taps 9.0). Not verified: anything on a real phone.

## Wave 2: pictures that explain

- [x] **M2.1 The camera's first-time card** shows the placement diagram.
  The guide's top-down drawing of where the phone goes is its own component
  now (`PlacementDiagram`, with its rules in `placement.css`), drawn by the
  guide and by the camera's first-time card. On the card it replaces the
  rule it draws ("Stand the phone side-on to you, about four to five metres
  away"), so the card is "Before you film", the picture, and the two rules
  a picture can't say: all of you in the picture, and start a second before
  the toss. On a laptop the card is held to 440 px, so the picture is drawn
  at the size it is meant for, not stretched across the screen. Words on
  the card's first screen 65 to 62 on a phone; the picture says it to a
  screen reader in the same words the guide's does. `pictures.test.ts`
  holds it.
- [x] **M2.2 A refusal shows its fix when the reason is the camera.**
  `lib/refusalPicture.ts` decides every reason, typed so a new one can't go
  undecided:

  | Reason | Picture |
  |---|---|
  | `body_not_visible` | framing: the phone upright, a player at full reach inside it, "racket in", "feet in" |
  | `camera_unusable` | placement: where the phone goes, from above |
  | `too_few_frames` | none: slow motion fixes it, which no honest picture shows |
  | `too_blurry` | none: light and slow motion |
  | a reason this build doesn't know | placement, the fallback's own hint |

  The framing picture is new (`FramingDiagram`), in the placement's
  language: hairline phone, lime player, faint labels; a diagram of the
  fix, never a reading of the clip. The court screen draws it between the
  refusal's title and its hints, at most 360 px wide at both sizes, the
  hints kept (they are also what is read aloud). `?demo=glance-refused`
  takes `&reason=`, and the tour adds `15b-glance-refused-frame`.
  `pictures.test.ts` renders every reason and checks it draws what the
  table says. Not here: the report's own line for a refused clip, which
  stays a warning over a report still shown.
- [x] **M2.3 A practice video, before checking,** drawn as a strip with the
  sample's picks marked. Under "10 minutes of video, so about 50 serves",
  the video is now a row of those serves (`PlanStrip`), the ones a sample
  checks in lime, picked by `sampleServes` itself (five spread over the
  first third, two over the middle, five over the last), the thirds marked
  "start", "middle", "end", and every serve the whole row. A picture of the
  plan, not a reading: the scan hasn't found a serve yet, and the sentence
  above it says "about". Held to 420 px so its labels stay near the words'
  size on a laptop. The screen had no picture at all (visuals 3).
  `pictures.test.ts` checks the row against the picker at 50, 30 and 8
  serves, where a short video's sample is every serve.
- [x] **M2.4 Today's session sheet** shows each drill's key position and the
  player's last serve at the drill's fault. Each drill row ends in a small
  figure (56 by 70): the lesson's own "The fix", the clean model serve at
  the moment the drill's fault is read at, from the camera it is shown from
  (`fixPose` in `lib/faultDemo.ts`, one clean serve built per camera and
  hand rather than per drill). The check row ends in the player's last
  serve at the first drill's fault, the part painted only when that serve
  had it. One line under the rows says which is which: "Small figures: the
  model at each drill's moment, and your last serve by the check." The rows
  were minutes and names with nothing shown (visuals 4). `pictures.test.ts`
  checks every demonstrated fault has its key position at its own moment,
  the clean serve is shared, and each figure says whose it is.

  Caught at the wave's tour: the taller rows pushed "Show the drill full
  screen" off a phone's first screen (lime actions 1 to 0). The sheet's one
  main action now stays at the sheet's foot while the rows scroll under it
  (`position: sticky`), so it is on screen whatever the rows hold: one lime
  action again at both sizes.
- [x] **M2.5 Checking a clip** shows the player's clip and the body found so
  far, in place of the model. Timed on the real bench clip: the player's
  tracked body ("This is you, as I track you") already replaced the
  stand-in, but only at about 54 s, after the scan had found the serve; for
  the first fifty seconds the screen showed a stand-in serve. The clip was on
  the device from the first second, so the checking screen now holds it
  there, still on an early frame and tagged "Your video", until the tracked
  body takes over. Held still on purpose: one decode beside the reading, not
  a picture played while the pose model runs. Hidden from a screen reader,
  which the status line already speaks to. For a basket sweep the clip is
  the same file. `pictures.test.ts` holds it.

**Wave 2 closed.** Set `m2`, shot at 93b8aa52 with the session sheet
reshot at f8859896: 52 shots (the new refusal at both sizes), none failed,
no console errors, one lime action at most on every screen. Before and
after: `m1-m2-laptop-pictures.jpg` and `m1-m2-phone-pictures.jpg`.
Rescored:

| Screen | Mine | Width | Visuals |
|---|---|---|---|
| 03 Camera's first-time card | – | 6 | 4 → **7** |
| 05 Checking a clip | 5 → **8** | 5 → **6** | 6 → **7** |
| 11 Today's session sheet | 5 → **6** | 6 | 4 → **7** |
| 21 Practice video, before | – | 5 → **6** | 3 → **7** |
| 15b Court, refused: not all in the picture (new) | – | 5 | 7 |

The new screen's other scores: purpose 9, action 9, words 8, taps 10. Means
over the same 25 screens as before: mine 6.1 to 6.3, width 6.9 to 7.0,
visuals 5.7 to 6.2; purpose 8.1, action 8.1, words 7.2 and taps 9.0
unchanged. Over all 26 with the new refusal: visuals 6.2, words 7.3.
Not verified: a real phone, and the checking screen's clip on a clip that
isn't the bench's.

## Wave 3: the player's own serve

- [x] **M3.1 The sample report is the landing's real serve: blocked here,**
  **done after the close** (under "After the close" below). The
  sample has to be the same read as the landing's card, so the whole
  landing script was run once to write the clip, the card and the report
  from one read. That run read 83 with "Racket drop" first, and its trophy
  and racket drop fell on the same instant (1.2035 s): a collapsed swing,
  graded with confidence 0.90 and no warning. With the earlier runs this
  clip has now read 79, 83 (collapsed twice) and 84. Shipping whichever
  read a run gives to the front door, or picking a run by hand, would be
  choosing a reading, so the four files were put back as they were and the
  sample stays the simulated serve. Unblocked by the engine reading a clip
  the same way twice, which is engine work outside this programme.

  *Corrected after the close (M6.1):* this paragraph first said the
  collapsed read broke "never grade an unsupported reading". It doesn't.
  A trophy and drop on one instant is how the engine reads a serve whose
  racket never drops (the beginner's commonest shape, held by
  `collapsedSwing.test.ts`): it refuses the three readings that need a drop
  of their own and keeps "Racket drop", the hand's height at the bottom of
  the drop, which is the finding there. On this clip the first model missed
  a drop the refinement sees; the cause was the same as the varying read.
- [x] **M3.2 The laptop court screen holds the player's own clip** at the
  fix's moment when it has one. A fresh read opens the court screen with
  its clip (`videoUrl` on the glance view), which the screen never used.
  It now hands it to the laptop's picture, which holds the player's own
  footage at the fix's moment with the part painted on it, through the
  report's own held frame (`RevealStage`), so the two screens hold the
  same picture. A stored report, with no frames to place the body on the
  picture, keeps the figure, as the report does. `?demo=glance&clip` gives
  the sample read a rendered clip; in the browser pane the stage became
  the clip and its canvas, the arm painted. Not in the tour: its headless
  browser doesn't decode the rendered clip within the stage's 2.5 s, so
  the stage falls back to the figure there, by its own design.
  `laptopCourt.test.ts` holds both branches. Not verified on real footage
  held this way: the real-footage route is a stored report.
- [x] **M3.3 The lesson sheet's "This fault" is the player's own serve,**
  beside the fix on the model. Where the report's serve had the lesson's
  fault, the lesson's left figure is now that serve: held at the moment the
  fault is read at, the part in red, captioned "Yours"; beside it the
  model's fix plays as before, captioned "The fix, on a model", and the
  small print says which is which. The player's serve stands at its own
  scale, not inside the model's player, which draws every body at one scale
  and compares them frame by frame: a phone's camera and distance aren't
  the model's, and a difference there would read as a difference in the
  serve. Where the serve didn't have the fault, and on the example report,
  the model's fault and fix stay. `pictures.test.ts` holds the rule.
- [x] **M3.4 A practice video and the basket show serves: not adopted,
  measured.**
  - *A practice video:* each serve's line holds its score, faults, toss and
    speed, but no body: a practice reads every serve lightly and only three
    in full, "for pictures" (`FULL_READS`). Those three already show the
    player's own still at contact under "Best and worst". A figure on every
    other row would be a body nobody read, so the rows stay rows.
  - *The basket:* each of its serves is read in full, but the report holds
    only the serve on screen; the rest sit in the app's cache. Drawing the
    serve chips as figures means handing those reads through `App.tsx`,
    which is at 1,198 of its 1,200 lines. Left for when the app's shell is
    split, rather than squeezed in under the line rule.

**Wave 3 closed.** Set `m3`, shot at the M3.4 commit: 52 shots, none
failed, no console errors, one lime action at most everywhere. Only the
lesson sheet changed in the tour: its left figure is the player's own serve.
The court screen's held clip shows only on a fresh read, which the tour's
routes don't make, so it is proved by the test and the browser pane, not
the shots. Before and after: `m2-m3-phone-lesson.jpg`. Rescored: the
lesson sheet, mine 4 to 7 and visuals 8 to 9. Means over the 26 screens:
mine 6.3 to 6.4, visuals 6.2 to 6.3; the rest unchanged (purpose 8.1,
action 8.1, width 6.9, words 7.3, taps 9.1). Of the wave's four items, two
landed (M3.2, M3.3), one is blocked on the engine (M3.1) and one was
measured and not adopted (M3.4). Not verified: a real phone, and a fresh
read's clip held on the laptop court screen with real footage.

## Wave 4: the laptop

- [x] **M4.1 The lesson and session sheets** in two panes on a laptop.
  `Sheet` takes `wide`: on a laptop a wide sheet is 920 px, not the
  shell's 560. The lesson holds its pictures (the player's serve and the
  model's fix, or the model pair) in the left pane, sticky as the steps
  scroll on the right. Today's session holds the plan's rows, with their
  figures, on the left, and the time, the calendar, the note and its one
  action on the right; it now fits one screen. Width use on a laptop: the
  lesson 0.36 to 0.58, the session 0.38 to 0.61. Found on the way and
  fixed: the lesson's check paragraph took a 200 px height at both sizes,
  a row layout's `flex-basis` in a column box, so its box stood mostly
  empty. `laptopPanes.test.ts` holds the sheets and their panes.
- [x] **M4.2 Settings** in two columns on a laptop. `Sheet` takes
  `columns`: a wide sheet whose rows flow top to bottom into two columns,
  none split across them. Settings reads its choices on the left (hand,
  speed unit, how often, sounds, the backup note) and what is kept on the
  right (the history, the videos, the download, the guide and the pages).
  Width use on a laptop 0.37 to 0.6, both the chosen and never-chosen
  states. `laptopPanes.test.ts` holds it.
- [x] **M4.3 The filming guide** in two panes on a laptop. A wide sheet:
  where the phone goes, drawn, and the model serve under it on the left;
  the five rules, what to avoid and the note on the right. The rules span a
  flexible second row, so the first row is only the drawing's height and
  the model serve sits right under it, not a list's height below. Width use
  on a laptop 0.36 to 0.59. `laptopPanes.test.ts` holds it.
- [x] **M4.4 The refused court screen** with its picture in the left pane.
  On a laptop a refusal with a drawn fix (M2.2) now puts the drawing in the
  court screen's left pane, as a read serve's picture is, with its words
  and the one action on the right; on a phone the drawing stays between the
  title and the hints. The body-not-seen refusal's width use on a laptop
  goes from 0.37 to 0.66. A refusal with nothing honest to draw (too short,
  too blurred) keeps its words alone at 0.43. `laptopPanes.test.ts` renders
  it at both widths.

**Wave 4 closed.** Set `m4`, shot at d1065049: 52 shots, none failed, no
console errors, one lime action at most everywhere. Before and after:
`m3-m4-laptop-panes.jpg`. Width use on a laptop: the filming guide 0.36 to
0.59, the lesson 0.48 to 0.58, today's session 0.38 to 0.61, Settings
0.37 to 0.6 (both states), the body-not-seen refusal 0.37 to 0.72.
Rescored, width: the filming guide, the lesson, today's session and both
Settings states 6 to 8; the body-not-seen refusal 5 to 8. Means over the
26 screens: width 6.9 to 7.4; the rest unchanged (purpose 8.1, action 8.1,
mine 6.4, words 7.3, visuals 6.3, taps 9.1). Not verified: a real phone,
and a laptop narrower than 1,440 px (the sheets are 920 px at most).

## Wave 5: words, purpose and the close

- [x] **M5.1 The court screen says why once** per fault per session. The
  why under the fix is now left out when the last serve on this trip was
  told about the same fault (the screen's `move`, whose own line says
  whether it moved), and in a guided set, where the player chose the
  drill. First-screen words where the why shows (hands-free off, as on a
  laptop): the fault moving 119 to 93, the guided set 117 to 93, the passed
  set 110 to 88. A phone opens these hands-free, where the why was already
  left for the report, so its counts are unchanged. The strain screen keeps
  its why: by this rule the player hasn't heard it on this trip, and its
  warning is the point, so its words weren't cut. `courtScreen.test.ts`
  holds the three cases.
- [x] **M5.2 One answer first** on Progress, the basket and a practice
  video. Looked at in `m4`: a practice video already leads with its one
  answer ("As the session went on you started to meet the ball lower"),
  and the basket is a report, which leads with its fix. Progress led with
  the number and the details of its last day, and gave its answer ("6
  weeks in, a typical serve scores 79, about where you started") as the
  chart's caption, under the chart. It now says it first, under "Typical
  flat serve", before the chart, which no longer repeats it. Words on the
  first screen unchanged (75 on a phone): the same sentence, moved up.
  `scoreRibbon.test.ts` holds the order.
- [x] **M5.3 The close.** Set `m5`, shot at e1469ebf: 52 shots at both
  sizes, none failed, nothing clipped, nothing scrolling sideways, no text
  under 14 px, no console errors, and no screen with more than one lime
  action. The programme's before and after, any two sets side by side from
  `gallery/index.html`: `m0-m5-phone.jpg` and `m0-m5-laptop.jpg`; each wave's
  own sheets are named under its close above.

  Every screen, from the baseline `m0` to the close (bold where it moved;
  Wave 5 moved words on the court screens where the why is said once, and
  Progress's purpose and words for its answer first):

  | Screen | Purpose | Action | Mine | Width | Words | Visuals | Taps |
  |---|---|---|---|---|---|---|---|
  | 01 Landing | 9 | 8 | 5 | 7 | 7 | 5 | 9 |
  | 02 Sample report | 8 | 6 → **7** | 4 | 7 | 7 | 7 | 9 |
  | 03 Camera’s first-time card | 9 | 8 | – | 6 | 9 | 4 → **7** | 9 |
  | 04 Filming guide | 9 | 8 | – | 6 → **8** | 8 | 8 | 7 |
  | 05 Checking a clip | 9 | 9 | 5 → **8** | 5 → **6** | 7 | 6 → **7** | 10 |
  | 06 Fresh report | 8 | 7 → **8** | 7 | 8 | 7 | 7 | 9 |
  | 07 Report, reopened | 8 | 7 → **8** | 7 | 8 | 7 | 7 | 9 |
  | 07b Report on real footage | 8 | 8 | 8 | 8 | 7 | 7 | 9 |
  | 08 Lesson sheet | 8 | 7 | 4 → **7** | 6 → **8** | 8 | 8 → **9** | 7 |
  | 09 Report after a drill | 8 | 6 → **7** | 7 | 8 | 7 | 6 | 9 |
  | 10 Today | 8 | 8 → **9** | 6 | 7 | 8 | 6 | 9 |
  | 11 Today’s session sheet | 8 | 8 | 5 → **6** | 6 → **8** | 7 | 4 → **7** | 9 |
  | 12 Progress | 7 → **8** | 8 | 8 | 8 | 7 → **8** | 7 | 9 |
  | 13 Settings | 8 | 9 | – | 6 → **8** | 8 | – | 9 |
  | 13b Settings, never chosen | 8 | 9 | – | 6 → **8** | 8 | – | 9 |
  | 14 Court screen | 8 | 8 | 6 | 8 | 7 | 5 | 10 |
  | 14b Court screen on real footage | 6 → **8** | 8 | 7 | 7 | 5 → **7** | 5 | 10 |
  | 15 Court, refused | 9 | 9 | – | 5 | 8 | 4 | 10 |
  | 15b Court, refused: not all in the picture (new) | **9** | **9** | – | **8** | **8** | **7** | **10** |
  | 16 Court, strain | 8 | 8 | 6 | 8 | 6 | 5 | 10 |
  | 17 Court, a fault moving | 8 | 8 | 7 | 8 | 7 → **8** | 5 | 10 |
  | 18 Guided set | 8 | 8 | 6 | 8 | 7 → **8** | 5 | 10 |
  | 19 Guided set, passed | 7 | 8 | 6 | 8 | 6 → **7** | 5 | 9 |
  | 20 Practice video, checked | 7 | 8 | 5 | 6 | 7 | 6 | 7 |
  | 21 Practice video, before | 9 | 8 | – | 5 → **6** | 7 | 3 → **7** | 9 |
  | 22 Basket | 7 | 7 → **8** | 6 | 8 | 7 | 6 | 9 |
  | **Mean, the 25 screens of m0** | 8.0 → **8.1** | 7.8 → **8.1** | 6.1 → **6.4** | 6.9 → **7.4** | 7.2 → **7.4** | 5.7 → **6.2** | 9.0 → **9.0** |
  | **Mean, all 26** | **8.2** | **8.1** | **6.4** | **7.4** | **7.4** | **6.3** | **9.1** |

  The budgets at the close: the entry chunk 372.66 kB raw and 126.49 kB
  gzip (of 385 and 132; it was 382.60 and 130.23 at the start); the entry
  stylesheet 9.38 of 14 kB gzip; the split stylesheets 19.37 of 20. 2,495
  checks pass.

  What this programme did not reach, said plainly:
  - *The sample report is still the simulated serve* (M3.1): the engine
    read the landing's clip differently run to run. Fixed after the close
    (M6.1); the collapsed read it gave was the engine's reading of a serve
    with no drop, not an unsupported grade (corrected under M3.1). Done
    after the close too: the sample is now that serve.
  - *A practice video's and a basket's serves as figures* (M3.4): a
    practice reads only three serves in full, and the basket's other reads
    would cross `App.tsx`'s line rule.
  - *The laptop court screen's held clip* is proved by a test and in the
    browser pane, not on real footage: the real-footage route is a stored
    report, which has no frames to place the body on the picture. Reached
    after the close: a stored report places it from its track (M6.2).
  - *"That's mine" is still the lowest mean* (6.4): the landing and the
    sample report show no serve of the player's own, and the tour's routes
    hold one real clip, so the screens that show a player's footage are
    scored mostly on the rig.
  - *Nothing has run on a real phone,* as before.
  - Owner steps: none added; `docs/next/OWNER-STEPS.md` is unchanged.

## After the close

- [x] **M6.1 The engine reads a clip the same way twice.** Asked for by the
  owner after the close. `scripts/read-repeat.mjs` reads one clip N times
  in one browser and prints each run's score, first fix, moments, how many
  frames the refinement read, and fingerprints of the frame times and body
  points. On the landing's licensed clip, five runs on a loaded machine all
  read 83 with "Racket drop" and the trophy and drop on one instant, with
  the refinement reading 0 of its frames: RTMPose's second read of the
  toss-to-contact window was abandoned whole past six seconds of wall
  clock, or when its first three frames projected past them. When the pass
  finished, the same clip read 84 with its drop seen. So which model read a
  serve depended on how busy the device was.

  No clock decides it now: `refineSwing` reads the whole window whenever
  the refinement model is on the device, and stops whole only for a cancel
  or a seek that doesn't land. Measured after: five runs all 84, "Hitting
  elbow at drop", 25 of 86 frames refined, the same frames and moments
  (one run's toss 3 ms later, from point jitter that follows how warm the
  engine is and never reached a score), in 52 to 62 s against 49 to 57 s
  before; and three runs beside a busy loop all the same 84, in 60 to 69 s.
  `refineRepeat.test.ts` holds that a pass on a slow, busy device reads
  the whole window without reading the clock, and still stops whole for a
  cancel or a failed seek.

  Still read with the first model alone: a quick check made before the
  refinement model is on the device, which the report already says is a
  quick check, with "Check it again in full". Saved reports keep their
  numbers; a device that used to drop the refinement reads with it from
  now on. Unblocked: M3.1, which needs only the landing re-read once, and
  moves the landing's shown score from 79 to 84.

- [x] **M3.1 The sample report is the landing's real serve.** On the
  owner's yes, after M6.1. The landing script ran once more and wrote the
  clip, the replay, the card and the stored report from one read: 84,
  "Hitting elbow at drop", Overhead throws, 15 throws, the read every
  repeat run gave in M6.1. The landing's card moves from 79 to 84; its fix
  and drill are unchanged.

  Found on the way: the first run filed the trimmed copy's start at
  -250 ms from where it was asked, the very edge of the script's search. A
  wider search with more probes put it at -283 ms, so the body points
  drawn on the landing's clip would have sat a frame off its picture. The
  search is wider now (-600 to +200 ms) and a best match on its edge
  throws, writing nothing. The committed run matched at -275 ms, the same
  as an independent check over 0.8 s either side with nine probes.

  "See a sample report" opens that serve: `lib/sampleServe.ts` fetches
  `landing/report.json` from the app's own origin (on the egress allow
  list) and hands the report its clip. A browser saving data gets the
  report without the clip. Neither file is precached, so offline the
  simulated serve stands in, and says so. The report reads "Sample
  report" and "This is a sample. I read a real serve filmed by Dardo 86 7
  (CC BY-SA 3.0), to show what you get back.", the licence linking to the
  clip's source. The clip plays in "Watch your whole serve", said to have
  come with the app, and the fine print says nothing on the page is the
  visitor's serve. On a laptop the clip leads the left pane. Fixed on the
  way: the simulated serve's outline said "Your video never left your
  phone… moving as you filmed it"; it now says nobody filmed it.
  `sampleReport.test.ts` holds the card's read, the label and credit, the
  clip played, none of a player's own claims, the stand-in's words, the
  loader's answers online, saving data and offline, and the app opening
  the real serve first. The entry chunk grows 279 bytes: the loader first
  imported `storage/db` dynamically, which kept every export of `db` in
  the entry whether used or not (1.6 kB), so it imports it statically, as
  the entry already does.

  Tour, set `m6` (the landing and the sample report;
  `m5-m6-phone-The_landing_The_sample_report.jpg`,
  `m5-m6-laptop-The_sample_report.jpg`): the sample report on a laptop
  2.1 to 1.8 screens and 140 to 95 words on the first screen; on a phone
  2.2 to 1.9 screens and 109 to 87 words. The plan below the first fix is
  gone because this read names one fix, not by trimming. One lime action
  each, nothing clipped, no console errors. Rescored, 02 Sample report:
  mine 4 to 6 (a real filmed serve and its real read, but not the
  visitor's), visuals 7 to 8 (the laptop leads with footage). Means over
  the 26: mine 6.4 to 6.5, visuals 6.3 unchanged.

  Not reached: on a phone the report's top picture is still the tracked
  figure, as for every reopened report with a kept clip, because the stage
  paints on the clip from the pose frames a stored report doesn't keep;
  the clip plays in the fold below (done next, M6.2). "You" under the
  sample's figure and the coaching voice speak as they would to the
  visitor. Not run on a phone.

- [x] **M6.2 A reopened report holds its kept clip at the top.** On the
  owner's yes. The report's top picture on a phone, and the laptop court
  screen, hold the player's clip at the fix's moment with the part to work
  on painted on it, placing the body from the read's frames. A stored
  report keeps no frames, so with its clip kept on the device both drew
  the figure instead. It does keep its swing as a track: the engine's own
  points for every frame from ready to finish, in the same levelled
  picture units, rounded to a thousandth of the frame. That is every frame
  the picture reads, so `lib/figure/pictureBody.ts` now places the body
  from the frames or, failing those, from the track, and both screens use
  it. What a track lacks is the 3D points, which the paint asks only which
  side is nearer the camera; without them it answers from which way the
  player faces. A row the tracker lost is skipped, a moment whose row was
  lost is held unpainted, and a report pruned to its six poses still
  draws the figure.

  `storedClip.test.ts` holds it: on the rig, at all six moments, the track
  places every point within 0.0005 of a frame height of where the frames
  did, the same frames and the same crop; on a tilted clip both go back
  on the raw picture the same way; on the landing's real footage the
  stored track is the body the landing draws on its clip, 46 of 46
  frames, within 0.0005. In the browser, the reopened real serve on a
  phone holds its clip at the drop (1.429 s) with the hitting arm painted,
  and "Play it again" replays from the toss at the slowed rate and comes
  back to 1.429 s. M3.2's test said a stored report draws the figure; it
  now says one with nothing to place the body does.

  Tour, set `m7` (07b, 02 and 14b, both sizes;
  `m5-m7-phone-A_report_on_real_footage.jpg`,
  `m6-m7-phone-The_sample_report.jpg`,
  `m5-m7-laptop-The_court_screen_on_real_footage.jpg`): the phone's
  reopened report and sample now open on the footage, the laptop court
  screen holds it; words, lime actions and screens unchanged. The tour
  waits 6 s, not 3, on the court screen on real footage, for the clip's
  first picture. Rescored: 07b Report on real footage mine 8 to 9 and
  visuals 7 to 8; 14b Court screen on real footage mine 7 to 8 and
  visuals 5 to 6. Means over the 26: mine 6.5 to 6.6, visuals 6.3 to 6.4.
  This answers the close's "the laptop court screen's held clip is not
  proved on real footage".

  Not reached: a fresh read's paint asks the 3D read which side is nearer,
  which decides only which painted limb is drawn in front; where that and
  the way the player faces disagree, a reopened report layers its paint
  the other way. Not run on a phone.
