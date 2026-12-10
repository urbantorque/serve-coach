# Summit ledger

The review, the bars and every item in full are in `PROMPT.md` beside this
file. Tick an item here when its commit lands, with what it turned out to be
and how it was proved. A measured "not adopted" is a result.

## How a screen is scored

Each screen is scored from 1 to 10 on Teach's eight questions (purpose,
action, that's mine, width, words, visuals, taps, act on it), written out in
`docs/teach/LEDGER.md` and `docs/elevate/LEDGER.md`, and Voice's ninth,
"Sounds like a coach" (`docs/voice/LEDGER.md`). Summit adds a tenth:

- **Looks finished.** Is the screen as clean as a premium sports app: one
  clear hierarchy, even rhythm and spacing, type in its roles, pictures
  doing the explaining, nothing that reads as a placeholder or a draft? 10
  means nothing would be changed for polish. 1 means it reads as a
  prototype.

## Wave 0: see it all, and measure the start

- [x] **S0.1 The tour sees what a player sees.**

  Set `s0` in `docs/elevate/gallery`: 81 shots at phone and laptop size, and
  40 more in each of `s0-narrow` (320 px), `s0-reduced` (reduced motion) and
  `s0-large` (text at 200%). Nothing failed. The only console errors are the
  crash screen's own and the offline shot's refused download, both on
  purpose.
  - **The real serve.** `08` (the lesson sheet) now opens on the landing's
    licensed serve. `06` and `22` stay on the rig's report, because a fresh
    read and a basket are what they show and the rig is what was read. Their
    stand-in clip used to be a blank court, with the fault's coral marking
    floating on it. It now paints the rig's own body frame by frame
    (`sampleClip` in `sampleAnalysis.ts`), so the fault sits on a body. The
    real serve's fresh report is `07b`.
  - **New shots, 14 states.** The studio on a reopened serve (`23`, laptop
    only, as the studio is); the share choice, the poster and the coach's
    page (`24`–`26`, each opened from the real share sheet's download); the
    upload refusal, the turned phone and the crash screen (`27`–`29`); an
    empty Progress (`30`); a cold start offline (`31`); and plans, accuracy,
    privacy, terms and credits (`32a`–`32e`).
  - **New counts**, each in the log and the index:
    - **Court lines under 27 px**, on the six court screens: 4 to 13 a
      screen at phone size (glance 12, strain and move 13, guided set 11),
      3 to 11 on a laptop, 4 to 10 at 320 px. S1.9's work.
    - **Speeds without "about"**: 5, all in Today's speed list (`10`),
      on every size. None anywhere else.
    - **Words above the fold**, already counted, now on every screen. The
      most: phone 159 (`20` practice), 155 (`32b` accuracy); laptop 278
      (`32b`), 247 (`04` filming guide), 244 (`07b`, `23` studio).
  - **What the three passes found.**
    - **320 px:** no sideways scroll and no cut row on any screen. One
      "clipped" line was a card edge over its own screen-reader label; the
      clip check now skips text that is drawn nowhere. The accuracy page runs
      12.3 screens.
    - **Reduced motion:** every screen measures as it does at phone size.
    - **200% text: nothing grows.** Every screen measures as at 100%. A
      check in the browser confirmed it: with the root at 200%, the heading
      stays 33 px and body text 17 px. The type is set in px, so a player's
      own text size is ignored. S1.8's work.
  - **Other findings, for the items that own them.**
    - The coach's page has 4 items under 14 px on every size (S1.7).
    - Offline, the download says "The download didn't finish. Try again"
      and never says there's no signal (S1.7).
    - In dev, a lazy screen that can't load offline blanks the phone landing
      (S1.7).
    - On a laptop, the info pages use 0.56 to 0.58 of the width, with panes
      off by 0.7 to 1.0, and the accuracy page's by 4.6. The share choice
      uses 0.34 (S1.7).
    - The studio's first screen holds 244 words (S1.6).
  - **The tour itself.** The report after a drill waits 5.2 s, not 2.6: its
    action bar arrives about 5 s after load, and at 320 px the shot was
    taken before it.
- [x] **S0.2 A tenth question: "Looks finished".**

  Every screen in `s0` on the ten questions, scored from the shots and each
  shot's words in `log.json`: the phone first, the laptop pulling a score
  down only where it is clearly worse. The 27 screens scored at Voice's
  close keep their nine scores unless their shot changed; a bold number
  moved.

  | Screen | Purpose | Action | Mine | Width | Words | Visuals | Taps | Act on it | Sounds like a coach | Looks finished |
  |---|---|---|---|---|---|---|---|---|---|---|
  | 01 Landing | 9 | 8 | 5 | 7 | 8 | 5 | 9 | 8 | 8 | 7 |
  | 02 Sample report | 9 | 7 | 6 | 8 | 8 | 8 | 9 | 9 | 8 | 7 |
  | 03 Camera’s first-time card | 9 | 8 | – | 6 | 9 | 7 | 9 | 8 | 8 | 7 |
  | 04 Filming guide | 9 | 8 | – | 8 | 8 | 8 | 7 | 8 | 8 | 7 |
  | 05 Checking a clip | 9 | 9 | 8 | 6 | 7 | 7 | 10 | – | 7 | 6 |
  | 06 Fresh report | 9 | 8 | 8 | 9 | 8 | 8 | 9 | 9 | 8 | 6 |
  | 07 Report, reopened | 9 | 8 | 8 | 9 | 8 | 8 | 9 | 9 | 8 | 6 |
  | 07b Report on real footage | 9 | 8 | 9 | 9 | 8 | 9 | 9 | 9 | 8 | 7 |
  | 08 Lesson sheet | 8 | 7 | 7 → **6** | 8 → **5** | 9 | 9 → **4** | 8 | 9 | 8 | 4 |
  | 09 Report after a drill | 9 | 7 | 7 | 9 | 8 | 7 | 9 | 9 | 8 | 6 |
  | 10 Today | 8 | 9 | 7 | 7 | 8 | 6 | 9 | 8 | 7 | 7 |
  | 10b Today, after a first serve | 8 | 9 | 7 | 7 | 9 | 6 | 9 | 8 | 8 | 6 |
  | 11 Today’s session sheet | 8 | 8 | 6 | 8 | 7 | 7 | 9 | 7 | 8 | 6 |
  | 12 Progress | 8 | 8 | 8 | 8 | 9 | 7 | 9 | 8 | 8 | 6 |
  | 13 Settings | 8 | 9 | – | 8 | 8 | – | 9 | – | 8 | 8 |
  | 13b Settings, never chosen | 8 | 9 | – | 8 | 8 | – | 9 | – | 8 | 8 |
  | 14 Court screen | 8 | 8 | 6 | 8 | 7 | 5 | 10 | 7 | 8 | 7 |
  | 14b Court screen on real footage | 8 | 8 | 8 | 7 | 7 | 6 | 10 | 7 | 8 | 7 |
  | 15 Court, refused | 9 | 9 | – | 5 | 8 | 4 | 10 | 8 | 8 | 5 |
  | 15b Court, refused: not all in the picture | 9 | 9 | – | 8 | 8 | 7 | 10 | 9 | 8 | 6 |
  | 16 Court, strain | 8 | 8 | 6 | 8 | 8 | 5 | 10 | 7 | 8 | 6 |
  | 17 Court, a fault moving | 8 | 8 | 7 | 8 | 8 | 5 | 10 | 7 | 8 | 7 |
  | 18 Guided set | 8 | 8 | 6 | 8 | 8 | 5 | 10 | 8 | 8 | 7 |
  | 19 Guided set, passed | 7 | 8 | 6 | 8 | 7 | 5 | 9 | 8 | 8 | 6 |
  | 20 Practice video, checked | 7 | 8 | 5 | 6 | 7 | 6 | 7 | 5 | 7 | 5 |
  | 21 Practice video, before | 9 | 8 | – | 6 | 7 | 7 | 9 | 7 | 7 | 6 |
  | 22 Basket | 7 | 8 | 6 → **7** | 8 | 8 | 6 → **8** | 9 | 9 | 8 | 6 |
  | 23 Studio, reopened serve (laptop) | 9 | 8 | 9 | 9 | 8 | 8 | 9 | 9 | 8 | 6 |
  | 24 Share choice | 9 | 8 | – | 6 | 8 | 4 | 9 | – | 7 | 7 |
  | 25 Shared poster | 9 | – | 8 | – | 7 | 9 | – | – | 7 | 8 |
  | 26 Coach’s page | 6 | – | 6 | 5 | 5 | 6 | – | 3 | 4 | 3 |
  | 27 Upload refused | 9 | 9 | 6 | 8 | 8 | 4 | 9 | 8 | 8 | 6 |
  | 28 Clip on its side | 9 | 9 | – | 6 | 9 | 2 | 9 | 9 | 8 | 5 |
  | 29 Crash screen | 9 | 8 | – | 6 | 9 | – | 9 | 8 | 8 | 6 |
  | 30 Progress, nothing filmed | 9 | 9 | – | 8 | 8 | 3 | 9 | 8 | 8 | 6 |
  | 31 First download, offline | 8 | 8 | 5 | 7 | 7 | 5 | 9 | 5 | 7 | 7 |
  | 32a Plans | 9 | 7 | – | 7 | 8 | – | 9 | – | 8 | 7 |
  | 32b How sure I am | 7 | 9 | – | 7 | 4 | 3 | 9 | – | 5 | 5 |
  | 32c Privacy | 9 | 9 | – | 6 | 9 | – | 9 | – | 9 | 6 |
  | 32d Terms | 9 | 8 | – | 6 | 8 | – | 9 | – | 8 | 7 |
  | 32e Credits | 9 | 9 | – | 6 | 7 | – | 9 | – | 7 | 7 |
  | **Mean** | **8.4** | **8.2** | **6.8** | **7.2** | **7.8** | **6.0** | **9.1** | **7.8** | **7.7** | **6.3** |

  - **The 27 old screens** keep Voice's means on the first nine questions
    except Width (7.6 → 7.5) and Visuals (6.5 → 6.4), both from 08. Their
    "Looks finished" mean is 6.4. The 14 new screens average 6.1 on it.
  - **What moved.**
    - **06:** Visuals stays 8, now earned: the fault's marking sits on a
      body. It falls short of 9 on a laptop, where the clip is a still model
      under body lines with black bars.
    - **08:** On the real serve, the lesson sheet is words only. Its fault,
      the straight arm in the racket drop, has no demo (`hasDemo` in
      `DrillCard.tsx`), so the "Yours / The fix, on a model" pair that the
      toss fault drew is gone. On a laptop, half the sheet is an empty box.
      This is S2.4's work.
    - **22:** The painted body replaces a lone marking: Visuals 6 → 8.
  - **The five lowest on "Looks finished".**
    1. **26 Coach's page (3).** A white page in the browser's own font, a
       table with cells wrapped to three or four lines, text at 12 to 13 px,
       and figures with no racket and no fault marked.
    2. **08 Lesson sheet (4).** As above.
    3. **28 Clip on its side (5).** No picture, and two-thirds of the phone
       empty, where 15b already has an upright-phone drawing.
    4. **32b How sure I am (5).** One card repeated 13 times over 8 phone
       screens, 1,221 words of figures where a chart would explain.
    5. **20 Practice video, checked (5).** A cramped stack beside the score,
       a line of tallies, and half the laptop empty.

    15 (Court, refused) also scores 5.
  - **What pulls the rest down,** in brief:
    - **Empty space with no picture:** 14, 14b, 18, 19 (a third or more
      of the court screen blank), 28, 30.
    - **The browser's own video controls as a hero:** 02, 07b and 23 on a
      laptop.
    - **A tool row that reads like a developer's:** 06 and 07 on a laptop.
    - **Uneven blocks and gaps:** 09, 11 (the pinned button covers the
      last row; the figures' rackets are cropped), 12, 16, 17.
    - **A second lime item:** 01, 03, 10, 31, 32a.
    - **Narrow laptop columns:** 04, 08, 15, 21 and the info pages.
    - **Drawing out of family:** 15b's stick figure, 24's trophy for "a
      picture".
  - **Faults the shots turned up.**
    - **The coach's page told a coach "Nothing stood out on this serve"**,
      while its own table marked the elbow "work" and the report's first
      fix was that elbow. The report shared its causal plan, which is empty
      when the first fix comes from a card row, not the plan on its screen.
      **Fixed in this commit** (`Report.tsx`): the page now lists "1. Your
      arm stays straight in the racket drop" with its drill, checked by
      shooting `26` again.
    - The privacy page's "Questions" heading has only a date under it when
      no contact address is set (`InfoPage.tsx:369`). This is S1.7's work.
    - `23` is the same first screen as `07b`, pixel for pixel: the rail's
      Studio button opens the newest saved report, and a saved report has no
      studio tools. That is S1.6's finding, not a broken shot.
- [x] **S0.3 The read's honest baseline.**

  The headline number moves **up to 7 points** between two copies of one
  real serve that the app would show, 2 in a typical pair. The accuracy
  page said "1 to 9". `RETEST_SD` is re-measured, and three of its rows
  turned out to be inside the rig's noise.
  - **The bench.** `retest.html` now reads each clip as filmed as well as
    its five re-encoded copies (plain, darker, further, smaller, a frame
    later), and keeps every copy's raw readings
    (`docs/next/bench/retest.json`, 18 rows). November held each copy to
    the plain re-encode alone, so a refused control left its clip with
    nothing to compare. Now every two shown copies of a clip are held to
    each other: 30 pairs from 12 copies of the two 320 by 240 clips,
    originals included. Saque_con_pelota showed 78 to 85, 0SAQUE 81 to 84.
  - **The first run was thin.** Saque's late copy was refused at blur 0.97
    and 0SAQUE's control at 0.79. In the second run every one of those 12
    copies read. So the blur gate can flip on a re-encoded copy between two
    recordings of the same bench. Read-repeat (below) shows the originals
    don't flip. This goes to S3.5 as a fourth known fault.
  - **`RETEST_SD`, one read, pairwise RMS ÷ √2, rounded up:**

    | Reading | Was | Now | Rig (`CARD_NOISE_SD`) | Pairs |
    |---|---|---|---|---|
    | Contact height | 0.046 | 0.047 | 0.0087 | 30 |
    | Leg drive | 0.019 | 0.032 | 0.0072 | 30 |
    | Release height | 0.018 | 0.02 | 0.0077 | 30 |
    | Tossing arm hold | 2.4 | 6.1 | 2.33 | 30 |
    | Swing after the trophy | 3.9 | 2.5 | 2.38 | 30 |
    | Drop to contact (ms) | | 43 | 16.4 | 9 |
    | Knee bend | 5.8 | inside, 2.5 | 4.27 | 30 |
    | Hand under elbow | 3.5 | inside, 1.3 | 2.65 | 30 |
    | Drop depth | 0.081 | inside, 0.0081 | 0.0099 | 30 |

    Drop to contact rests on the 9 pairs where both copies saw the drop.
    Contact ahead had 1 pair, too few to list. November's drop depth of
    0.081 came from broken copies. The heights still move most, as before,
    because the ruler is read off the same frames. The table is still not a
    floor under grading. The accuracy page shows it as "On two small, dark
    public clips", and the stale "Nothing reads it yet" in its doc is gone.
  - **Read-repeat on all three readable clips**, five runs each, one
    browser:
    - Saque_con_pelota: 84, "Your arm stays straight in the racket drop".
    - 0SAQUE: 83, the same fix.
    - Both: 25 and 23 of 86 frames refined; the same frame times on every
      run; the same moments but for one toss 3 ms off on one run each. That
      is M6.1's point jitter, and it never reached a score.
    - Blaz_Rola_NCAAs_2013: refused as too blurry on all five runs, every
      moment the same.
    - Body-point fingerprints differ run to run on all three clips, as in
      M6.1. No speed is shown on any of them.
    - `read-repeat.mjs` now prints each run's outcome and speed and checks
      both.
  - **Found: the Rola clip is refused.** The whole read refuses it at blur 1,
    the rule that calls a wrist frozen between the drop and contact a blur
    (`triage.ts:244`, from August). Apex's probe bench read its body points
    and did not pass it through triage, so whether the app ever showed this
    serve is not known. If a real serve from behind the baseline is refused
    for a still wrist, that is a wrong refusal. It goes to S3.5, with the
    flipping gate.
  - **Found on the way: five straight apostrophes.** They were on the
    accuracy and privacy pages, the report's comparison line and the corpus
    page, two of them written as `&apos;`. All five are curled.
    `copyVoice.test.ts` now fails on any player line with a straight one.
    `plainSource` matched only straight apostrophes in "the rig's", and the
    sources use curly ones, so it now matches those.
- [x] **S0.4 Room to build.**

  The entry chunk went from 380.02 kB raw (128.47 gzip) to 365.72 (124.44):
  19.28 kB of headroom against the 385 kB budget, where the aim was 10.
  - **What it was made of.** `node scripts/entry-map.mjs` reads the build's
    source map and gives every byte of the entry chunk to the module it came
    from; the rows sum to the file. The build now writes its maps as
    `hidden`: beside each chunk, named in none and precached by none, so a
    player downloads none of it. Before the move, after react-dom (131.80
    kB), the largest was `coaching.ts` at 22.58 kB, and 15.23 kB of that was
    the lines the report prints about each measurement. The first screen
    used none of them: Today and the stores read a row's band, its drill, the
    areas and the serve types.
  - **The move.** `coachingCore.ts` holds what every screen needs:
    `METRIC_SPECS` (each measurement's name, band, axis, weight and drill),
    the shared drills and `DRILLS`, `FUNDAMENTALS`, `SERVE_TYPE_SPECS`
    (label, word, moved bands and drills) and `drillFor`. `coaching.ts`
    keeps the words: `METRICS` spreads each spec and adds its insight, fix,
    title and source, and `SERVE_TYPES` does the same for a serve type.
    Bands and drills are still written once. The nine modules on the first
    screen that imported `coaching.ts`, `db.ts` and `ledger.ts` among them,
    read `coachingCore.ts` now, and `coaching.ts` passes its old exports
    through, so nothing else had to change. `COPY.md` is the same 2580
    lines, one more file.
  - **The caps.** `bundle.test.ts` counts the same bytes off the gate's own
    build (`scripts/entry-bytes.mjs`, shared with the map) and caps the 15
    modules that cost 5 kB or more, each about a tenth over its cost now.
    A new module of that size fails until it is given a cap. `coaching.ts`
    is capped at 0: if the first screen imports it again, the gate names it.
  - **The budgets stay** at 385 kB raw and 132 gzip, on purpose: the room is
    for Summit's waves to spend on the first screen, and the caps keep any
    one module from taking it all.

## Wave 1: a cleaner, clearer journey

- [x] **S1.1 The report's first phone screen does its job.**

  Every report the tour opens now holds the six parts on its first phone
  screen, above the action bar: the picture, the fix by its miss, the feel,
  the step, the score with its band, and the one lime action. The tour checks
  it: each part is marked `data-first`, and `scripts/tour.mjs` prints "first
  screen holds 6" or names what is missing. A picture counts when its top
  shows and three quarters of it is above the bar, because the studio's
  player runs on into its own controls.
  - **Phone, 390 by 844:** the sample, a fresh report, a reopened one, the
    real serve and a report after a drill all hold 6. Wave 0 had no such
    measure; on the first cut of S1.1 the step was under the bar on all five.
    The laptop holds 6 on all five as well.
  - **What moved.** The score and its band sit first under the picture. The
    picture's caption says whose serve it is ("Your serve, paused at the
    racket drop"), so the phone's three-line key is gone; the laptop keeps its
    key, which names the two panes. The picture is shorter on a phone
    (min(32dvh, 290px)), and shorter again when two or more lines lead the
    fix (the drill just done, the move, a best). The step card puts the reps
    and the ladder on one row, reads the step number out ("step 2 of 5"),
    and its how-to moved to the fold on a phone. A cause the serve shows
    ("fix the toss height first") stays with the fix, because it can change
    what to work on. The sample's credit line moved under the step.
- [x] **S1.2 One fix, laid out.**

  The fix reads as see it, feel it, drill it, check it: the picture and what
  your video shows; "The feel" over the one cue; "What to do now" with the
  ladder strip (`LadderStrip.tsx`, the current rung lit); and "How you'll
  know" with what the next video checks. Everything else is in one fold,
  "More on this serve", each part under its own heading: why it matters with
  its source, the drill step by step, what the number means (the score's
  five), the second fix ("Then work on", up to two in full as the owner
  set), the moment card, your whole serve to play, how this serve went, and
  everything I measured.
  - **Done when, measured.** Phone reports are 2.1 to 2.3 screens (Wave 0:
    2.7 to 3.3), with 216 to 275 words (was 314 to 385). The rendering tests
    still find all six answers in order (`sixAnswers.test.ts`, now see, feel,
    drill, know, confirm, then why in the fold) and the score's five
    (`scoreWorth.test.ts`). `render.test.ts` checks one fold of the report's
    own, "What to do now" once, and one action bar.
  - **Gone:** the bold-label paragraphs ("Why it matters:", "The feel:"), the
    comma list of next steps (now a numbered list from the next rung), the
    plan block between the fix and the serve, the tags' own fold and the
    measurements' own fold.
  - **Guidelines.** On a phone a part reached by the keyboard now scrolls
    clear of the fixed bar (`scroll-padding-bottom`).
- [x] **S1.3 Progress starts with the ribbon.**

  Progress opens on the typical score with one line on what moved, then the
  ribbon, then the milestone track, then one fold for the rest.
  - **The ribbon** draws the next band as a dashed line with its number and
    name ("85: a seriously good serve"), and the axis stretches to hold it. A
    grid number that would sit under that label is left off.
  - **The milestone track** (`milestones.ts`, `MilestoneTrack.tsx`) is S4.3's
    pure function, built here because S1.3 and S1.4 both need it. Its stops:
    a fault fixed (its graduation, held now), the 70 and 85 lines crossed by
    a typical serve, second serves clearly more often in (`clearlyMoreIn`),
    clearly faster (`apart`), and the steadiest session (the tightest gap,
    set after the first basket). A stop the player can't move toward is left
    off: no 70 for a player who started at 79, no second-serve stop without
    tagged second serves. `milestones.test.ts` holds each on simulated
    histories (11 checks). On the tour's season it reads "2 of 4 reached",
    with the closest said under it: "Your typical serve is 6 points below 85."
  - **The six sentences** are one line and a fold. The line is
    `momentumLine`: the score over the stretch when it moved, else the newest
    milestone reached. On the tour's season it was "6 weeks in, a typical
    serve scores 79, about where you started"; it is now "Clearly faster than
    when you started, on Dec 1. Your typical score is about where you
    started." The day and range, the next step up and the first fix's worth
    are in "More on your typical serve". The set-aside note is the ribbon's
    one caption.
  - **Faults, serve by serve** has its key as a row drawn with its own
    squares (clean, fault seen, your last 6), and each fault counts its clean
    serves beside its name ("1 of 10 clean"). The paragraph under the grid is
    gone.
  - **Found on the way.** The then-and-now said "That fault has gone" from
    two serves while the track, which needs the fault's pass mark, said no
    fault was fixed. It now says "Not seen on the later serve."
  - **Budgets.** The track's styles live with the ribbon's in `today.css`,
    as Today draws it too (S1.4): split sheets 19.86 kB gzip (was 19.77),
    the entry sheet 9.72 (was 9.48). Phone Progress is 3.1 screens (3.0).
- [x] **S1.4 Today says what moved.**

  Today's line under the score is now `momentumLine`, the one Progress opens
  with, in place of the six-week line alone. When the score moved, it says
  the score. When the score sat still and a milestone was reached, it names
  that first and then says the score sat still. On a short history, it names
  the closest milestone, but only once something has moved toward it.
  - **On the tour's season** Today said "6 weeks in, a typical serve scores
    79, about where you started". It now says "Clearly faster than when you
    started, on Dec 1. Your typical score is about where you started."
    `milestones.test.ts` holds this on simulated histories (14 checks):
    - a still score with a faster serve names the speed;
    - a moved score says the score;
    - a first serve keeps its streak line;
    - Today calls `momentumLine`, not `sixWeekMilestone` alone.
  - **The track on Today.** The laptop's right pane draws the milestone track
    under the ribbon ("2 of 4 reached", closest: 6 points below 85). The
    phone keeps the one line and leaves the track to Progress, as it leaves
    the ribbon. So S4.3 stays open for Wave 4 to settle the phone.
  - **Found on the way.**
    - Today's serve cards said a bare "85 mph", 5 flags on the Wave 0 tour.
      `aboutSpeedShort` now says "about 85 mph", as every speed does, and
      `speedCopy.test.ts` holds it.
    - The fault line said "all of your last 1 serves" on a single serve. It
      now says "your one serve so far".
  - **Measured.** Phone Today 1.4 screens, first-run Today 1.2, laptop Today
    1.3, each with one lime and nothing under 14 px. Entry chunk 370.62 kB
    raw, 125.88 kB gzip.
- [x] **S1.5 The landing demonstrates.**

  - **The stage.** The real serve has the stage: on a phone, 54% of the
    screen, up from a strip about 140 px high under the card. The body is
    framed in the stage's right part, held to its furthest reach so the
    swing never runs off the edge.
  - **The fix beside it.** The read sits on the open side in plain type, no
    glass card over the body: the 84, "Work on this next", the fix and its
    drill, with the clip's credit above them.
  - **The fault drawn.** At the hold the hitting arm is drawn bolder:
    `paintWorkOn`'s `bold` rings it dark and fills it fuller. In coral alone
    it was lost on this player's red shirt. The tour now shoots the landing
    in the hold, so `01` shows the fault drawn.
  - **"How it works" is one picture** of this serve (`HowPicture`), its poses
    copied from the read (`landingPose.ts`, held to `serve.json` by
    `landingServe.test.ts`):
    1. the phone on a bag filming it from the side;
    2. every joint dotted;
    3. the hitting arm in coral with a lime ring where it bends, the pair
       DESIGN.md gives for "from this, to that".

    The numbered steps sit under it. The three cards and three icon rows are
    gone. The icon rows' three points are one line: how sure I am, where the
    video goes, what it costs. On a laptop the picture sits under the serve
    with the words beside it, as the stage above.
  - **The foot** lists only what the top links don't: How sure I am, Terms,
    Credits. Both now read one list (`TOP_PAGES`).
  - **Measured.** Phone landing 2.1 screens (Wave 0: 2.4), laptop 1.8 (1.9),
    narrow 2.6. Each has one lime, nothing under 14 px and no console error.
    Split sheets 19.99 kB gzip (19.86), so the room left is 0.01 kB, and
    S1.6 onwards must find its own.
- [x] **S1.6 The studio for every serve.**

  - **One studio.** `useStudio` holds the tool, the zoom, the pan, the point
    and the keys; `Studio.tsx` draws its row (`StudioRow`) and its marks
    (`StudioMarks`). `PosePlayer`, `KeptVideo` and `TrackPlayer` all take
    them from there, and none keeps a zoom of its own.
  - **The kept clip on the app's controls.** A reopened serve's video lost
    the browser's controls. It plays on the live read's own: play, Slow, the
    frame steps, the track with a tick at each moment, and the moment chips.
    The pressed moment follows the clip, as on the live read: Ready at the
    start, Finish after 40 frame steps. Before, every reopened serve had
    Contact pressed while it sat on its first frame. Two up and four up share
    the same row and play every clip together.
  - **Points from the keyboard.** With Line or Angle picked from the
    keyboard, the point starts in the middle of the picture and focus moves to
    the player. The arrows move it a hundredth, or a twentieth with Shift.
    Enter places it. Checked by hand on the reopened serve: Line, four Shift
    lefts, Enter, six Shift rights, Enter drew "90° from upright", and Undo
    mark took it away.
  - **The Studio button** opens the newest serve with a kept clip or a stored
    swing (`studioServe`), so its tools have a picture under them. With
    neither anywhere, it opens the newest, as before. Its label says so.
  - **What each player gets.** The kept clip, alone, gets the whole row:
    Line, Angle, zoom, Undo mark, Save still and Save clip. Two up and four up
    get no drawing, since a mark belongs to one picture. The stored swing
    gets zoom only: marks are kept on the clip's picture, and the stored
    swing is placed differently on its stage, so a line drawn on one would
    land wrong on the other.
  - **Measured on a laptop.** `23` and `07b` 2.0 screens (Wave 0: 1.8; the
    tool row is the difference), `06` 2.2 (2.2). The studio's first screen
    holds 192 words (244). Each has one lime and no console error.
    `studioTools.test.ts` holds it in 7 checks. Split sheets 19.98 kB gzip:
    the controls' styles were already in `player.css`, and two dead rules
    went. Entry chunk 125.96 kB gzip.
- [x] **S1.7 Every state designed.**

  - **A refused upload is its own screen** (`report/Refused.tsx`), not a
    card on the report. It draws the fix for every reason: framing and
    placement as before, and two new pictures for the two that had none
    (`SlowMotionDiagram.tsx`). Too short, normal speed catches the racket
    in three coral places and slow motion in twelve lime ones. Too blurry,
    dim light smears it and bright light shows it sharp. On a laptop the
    picture and the words sit side by side. "Film it again" is the one
    lime; "Show me the numbers anyway" stays.
  - **A failure says so where it was tried.** Share, save still, save clip,
    the coach's page, the season card and the consistency card used to go
    back to idle when the share or save failed. Each now says "That didn't
    work. Try again" on its own button, and the share choice announces it.
    Today's backup and restore say so in a line each, and a restore that
    brought nothing back keeps its card. A store error on import no longer
    shows the browser's message: only the file's own refusals keep their
    words (`BackupRefused`).
  - **An empty Progress draws its chart.** With no serves it shows an
    example season, grey and said to be an example, to the screen reader
    too. With one serve it draws that serve as the first point and asks
    for one more. On a laptop the words and the chart sit side by side.
  - **Offline.** A screen that can't be fetched gets its own screen ("No
    signal", Try again, Back to Today), not "Something in the app broke",
    and reloads by itself when the signal is back. Online, the same fault
    reads as a newer version having replaced it. The landing's download
    says there's no signal and offers no download that can't run.
  - **Wave 0's findings.** The coach's page sets nothing under 14 px. The
    privacy page's last heading is "When this changed" when no address is
    set. Info pages with four or more headings get a contents list in the
    laptop's left pane, so the pane does work beside a long page.
  - **Kept as it is.** The share choice uses 0.34 of a laptop's width
    because it is a dialog of three choices; a wider one would only stretch
    the buttons. The accuracy page's panes-off reads 4.1 (4.6): the metric
    counts its sticky contents pane, which is meant to stay put.
  - **Measured.** `27` and the new `27b` (too short) are one screen with one
    lime on both sizes: 75 and 76 words, width 0.92 phone and 0.79 laptop.
    `30` 61 words phone, 0.73 laptop. `31` 2.1 screens (2.4). The new
    `31b` is one screen of 35 words. `32b` 4.8 screens (5.0). No clipped
    text, no console errors but 31b's deliberate failed fetch.
    `states.test.ts` holds it in 7 checks, `pictures.test.ts` the refused
    screen for every reason. Entry 126.51 kB gzip, entry sheet 9.89, split
    sheets 19.90. App.tsx 1198 lines.
- [x] **S1.8 Readable by everyone.**

  - **Type in rem.** All 382 font sizes in the stylesheets, the three type
    tokens and the inline ones in the tab bar and first-run top bar now use
    rem, 16 px to the rem. At the default nothing moves; at 200% every line
    is twice its size. Wave 0 measured the heading at 33 px with the root at
    200%; it is now 66. Labels drawn in pictures are the one exception. That
    is the 7 rules that set a `fill`, and `svg` itself, which pictures without
    a rule of their own inherit from. They stay in the picture's units and
    scale with the picture: grown with the text, the toss map's and the
    diagrams' labels ran out of their frames. DESIGN.md says so under "Type".
    `wordsInChrome.test.ts` fails on any other px size. It reads rem back as
    px for the 14 and 15 px floors. The coach's page is in rem too.
  - **Room to grow.** What the 200% pass cut or pushed sideways, and the fix:
    - The landing's read sat on the picture's open side at a fixed height.
      From 125% text it runs down the picture instead, and the stage grows
      to hold it. This uses a container query in rem, since rem follows the
      text size there and a media query's does not.
    - Today's header wraps.
    - The tab bar's side padding shrinks as the text grows.
    - The film button grows with its word, on the phone and on the rail.
    - The laptop rail widens in rem.
    - Serve cards are sized in rem.
    - Segmented choices wrap, with a rem radius that keeps one row a pill.
    - Milestones, the court's speed and score, the serves strip, the serve
      tags and the player's controls all wrap.
    - Today's numbers and Progress's record tiles fit as many across as the
      text allows.
    - The coach's table lost its Area column: each area now heads its own
      rows, and the table stacks into labelled lines when it can't fit.
  - **The tour was blind to sideways scroll on a phone.** It compared the
    page with the window. On a phone, a page wider than the screen widens the
    window and zooms out, so the two always agreed. Wave 0's "no sideways
    scroll at 320 px" never held, and at 200% the zoom-out pushed the tab bar
    below the fold, failing four shots. It now compares the page with its
    own width. A saved picture opened in the browser's own viewer is not
    counted.
  - **Focus moves to each screen's heading** (`lib/screenFocus.ts`). One
    watcher, installed in `main.tsx`, waits for a new `.screen`, including
    one that loads lazily after the tap. It focuses that screen's h1 without
    scrolling, and the h1 is a script-only stop with no ring. Nothing moves
    until the player has touched or typed. A sheet, a field, or a control on
    the same screen keeps its focus. Checked by hand:
    - the Progress tab put focus on "Progress";
    - Enter on "Show me the numbers anyway" put it on the report's headline;
    - Tab from a heading went to the screen's first control;
    - a first load and an open sheet kept theirs.
  - **`a11y.test.ts` covers every screen**: 17 renders, against 6 before.
    - New: a serve being read, the refused report, the refused and on-court
      glance, an empty Progress, a practice set at each of four stages, the
      crash screen and the no-signal screen.
    - Each has one heading, and every file that draws a `.screen` (16 roots,
      the info pages and the app's own error included) draws an h1 with it.
    - The focus rule is tested on its own: from the page, from a tab, and
      kept by a sheet, a field and a control already on the screen.
  - **The passes, all at phone size.**

    | Pass | Shots | Sideways | Clipped |
    |---|---|---|---|
    | `s1-large`, 200% | 42 | 0 | 0 |
    | `s1-narrow`, 320 px | 42 | 0 | 0 |
    | `s1-reduced`, reduced motion | 42 | 0 | 0 |

    The only console errors are the crash screen's own and the offline
    shot's deliberate failed fetch. On a laptop at 200%, Today was checked by
    hand: the rail fits its words and nothing scrolls sideways.
  - **Budgets.**
    - Lazy sheets: rem costs bytes, and they went to 20.06 kB gzip against
      20. They are back at 19.98 without moving a screen's styles:
      - the report's headline rule, a copy of `.t-display`, became the class;
      - its keyframes, a copy of `rise`, became `rise`;
      - three rules it repeated from the entry sheets were merged into them;
      - one dead rule went.
    - Entry chunk 126.91 kB gzip (126.51). The 0.4 is the focus watcher.
    - Entry sheet 10.07 (9.89). App.tsx 1198 lines.
    - The lint warning S1.7 left in `ProgressCharts.tsx` went with
      `exampleSeason`, which moved to `lib/exampleSeason.ts`.
- [x] **S1.9 On court at 27 px.**

  - **Every line on the glance is 27 px or more**, on court and off, at
    every width. The glance is the court screen whether hands-free is on or
    not, so all of it was lifted. Before and after, at phone size:
    - The readout's "about", "mph" and "score" were a fifth of the figure,
      23.8 px. They are never under 27 now.
    - The speed's range and the score's move went from 15.5 to 27. The move
      under the fault went from 19 to 27.
    - The fault itself went from 27.3 to 32, so it stays a size over the
      lines under it.
    - The countdown went from 15 to 27, with tabular figures, in the muted
      grey it had on court.
    - The drill check, a fault moving, the strain warning and a set's line
      went from 14 to 27, and their glyph grows with them. The drill's name
      now sits on its own line: at 27 px the dot between it and the count
      was left hanging at a line's end.
    - Off court (a laptop, or hands-free off):
      - the heading went from 24 to between 32 and 40;
      - the why went from 15 to 27;
      - the speed line and "serves in that clip" went from 14 to 27;
      - the laptop picture's caption went from 15 to 27.
    - A refusal's heading went from 22.6 to 32, and its hints from 15 to 27.
    - Controls (chips, the fold's summary, buttons) keep their own 15 px.
  - **Two figures still share a row.** With 27 px units, two full-size
    figures no longer fit across 320 px, and the score dropped under the
    speed, 200 px further down. The figure is now capped at 60cqw − 5.75rem:
    two digits are 0.83 of the size, and the units and gap 9.3rem. At
    320 px the figures are 76 px side by side. At 390 px nothing changed
    (118 against 119). Past that, as with large text, the score wraps.
  - **The refusal keeps its action on the screen.** At 27 px its hints put
    "Film another serve" under the fold. The button now comes before the
    countdown, as it already did on court. A refusal also keeps the court
    glance's tighter spacing and a 48 px mark. At phone size the button ends
    at 761 px and the countdown at 835, inside the 844 px screen.
  - **Labels drawn in a picture stay with the picture.** The refusal
    diagrams' labels are 14.7 px as drawn on a phone. A player reads them up
    close, beside the shapes they name. The tour now lists them apart, at
    their drawn size, and doesn't count them as court lines. DESIGN.md says
    so in the floor paragraph.
  - **The guided set's lower half holds the drill's picture.** It shows the
    model at the moment the drill's fault is read, labelled "The model: the
    shape this drill builds."
    - While the set counts, it sits over the tally, in the half the set's
      lines left empty.
    - Once the set has its answer, it moves under the tally, whose "Move up a
      step" is the screen's one action.
    - It shows only for the faults the model can show, 10 of 25 today. S2.1's
      setup drawing joins it for every step.
    - Its box is drawn at once, and only the model loads after, so nothing
      under it moves.
    - In a set on court, the hidden heading the screen's focus reads (S1.8)
      now names the set's line, not another fault.
  - **The glance's readout moved out of `court.css`** into `states.css`,
    beside the rest of the glance. Split CSS went from 19.98 to 19.69 kB gzip.
    The entry sheet went from 10.07 to 10.45 kB. The entry chunk stayed at
    126.91 kB.
  - **The tour counted what a closed fold hides.** The rows inside a closed
    `<details>` still have boxes, so the tag fold's three labels counted as
    seen on every glance. They were 3 of each glance's "under 27 px" and
    added to its first-screen words. A row inside a closed fold no longer
    counts. Any other screen with a closed fold was counted high the same
    way, and the next full tour reads it right.
  - **Proof:** `courtScreen.test.ts`.
    - Every size the glance's rules set comes to 27 px or more: 13 sizes,
      the least 27. The heading and the fault are a size over, and
      `court.css` no longer sizes the readout.
    - A guided set draws the model's box and its caption. A serve outside a
      set draws none.
    - The picture sits over the tally while the set counts and under it
      once it's over.
    - A refusal on court puts the next serve before its countdown.
  - **The tour,** set `s1-court`, the eight court screens at each size:

    | Size | Lines under 27 px, before | After | Lime action on the first screen |
    |---|---|---|---|
    | Phone | 4 to 13 | 0 | 8 of 8 |
    | Laptop | 3 to 11 | 0 | 8 of 8 |
    | 320 px | 4 to 10 | 0 | 5 of 8 |

    At 320 × 640, the two refusals' button and the passed set's "Move up a
    step" now fall under the fold, after a short scroll. Every line at 27 px
    doesn't fit on a screen that small. No console errors.

## Wave 2: coaching a player can see

- [x] **S2.1 A setup for every drill step.**

  - **Every step now has a setup.** It says where you stand, whether there's
    a ball, the target, and what a good one looks like. The count is the
    step's own `reps`, so there's one source for it. That covers the 63 steps
    on the 25 ladders, and the toss's two first steps for the way it
    wandered, the baseline and the fence: 65 in all.
  - **It's a table by name, not a field on `Step`.** The ladders
    (`progressions.ts`, 18 kB) load with the first screen, and the entry
    chunk has 11 kB of room left. The setups are read only by the four
    screens that draw them, which all load later. So `stepSetup.ts` keys them
    by the step's name, as a ladder finds its step, and a step met on two
    ladders is set up once. The coverage test holds it as a required field
    would: a step with no setup fails, and so does a setup for a step no
    ladder has.
  - **It's drawn as a court from above,** in the filming guide's style:
    hairline lines, you in lime, the target in lime (`SetupCourt.tsx`).
    - A ball that crosses the net, served or thrown, is drawn on the whole
      court, from where you stand to where it lands. The targets drawn there
      are the box, past a line, both boxes for points, middle and wide, the
      three lengths, high and far, and landing inside the baseline.
    - A toss, a swing with no ball, a bench serve or a hop is drawn close
      up, where a racket length is big enough to see. Those targets are the
      catch, a spot or a racket in front, the baseline, a fence rail, the
      fence brushed, the fence ahead and the line hopped. A swing with no
      ball is drawn as its path from behind you to in front.
    - Under the picture, a line says where you stand and whether there's a
      ball, then one sentence says what a good one looks like. The picture
      says itself to a screen reader.
  - **Where it's drawn:**
    - **The lesson** (`08`): under how to do the step.
    - **The drill full screen:** at the card's own 24 px.
    - **The session sheet** (`11`): under each drill row.
    - **The guided set** (`18`), for every step. The court's caption is only
      the good one at 27 px, because the picture says the rest. The model
      sits beside that line for a fault it can show, tagged "the model" in
      the picture. S1.9's figure showed for 10 faults only and said "The
      model: the shape this drill builds." under it.
    - On a laptop the drawing stops at a phone's width (360 px), so its
      labels stay the size of the words beside it.
  - **The copy lint caught two lines.** "The ball still drops in" used
    "drop", which means only the racket drop. "Just after it peaks" was a
    hedge. Both were rewritten.
  - **The tour reads a label laid over a picture as a picture label.** The
    model's tag is HTML, not SVG, so it's marked `data-picture-label`, and
    the tour lists it with the drawn labels rather than as a line on court.
  - **Proof:**
    - `stepSetup.test.ts`:
      - every step of all 25 ladders has a setup, and there are no stale
        ones;
      - the setup agrees with the step's own words, so "from the service
        line" stands at the service line, a step counted in tosses tosses,
        and one counted in serves serves;
      - a ball across the net is drawn on the whole court;
      - each good line is one sentence of 13 words or fewer that passes
        `cueIssues` and `machineIssues`.
    - `setupCourt.test.ts`:
      - every drawing stays inside its frame and has its spoken label;
      - the lesson, the drill full screen and the session sheet draw it,
        one under each drill row.
    - `courtScreen.test.ts`: a guided set draws its own step's setup and the
      tagged model, a grip set draws its own close up, and a serve outside a
      set draws none.
  - **The tour,** set `s2-setup`: `08`, `11` and `18` at both sizes, with no
    console errors. On a phone, `18` has no lines under 27 px, with its 4
    picture labels listed apart. A contact sheet of all 65 drawings was
    checked for labels crossing lines. The catch's "you" sat in its ring and
    "onto the strings" crossed the baseline; both were moved.
  - **Budgets:** the entry chunk is 373.77 kB (373.71), and the entry
    stylesheet is 10.64 kB gzip (10.45), which holds the setup's rules. The
    split sheets are near their 20 kB, so they took none.
- [x] **S2.2 The ladder strip.**

  - **Numbered rungs replace both step lists** (`LadderRungs` in
    `LadderStrip.tsx`):
    - the report's "The drill, step by step", which listed only the step
      names after this one;
    - the lesson's "All N steps", which was every step in a box with its how
      and reps.
  - **What the rungs show:**
    - every step of the ladder, numbered, down one line;
    - the steps done, filled;
    - the one you're on, lit, and said to a screen reader as "the step
      you're on";
    - each step marked "film it" (a camera) when the app reads it on a served
      ball, or "check it yourself" (a tick) when there's no ball for it to
      read;
    - the goal at the end, behind a flag. A fault's goal is its `GOAL_TITLE`,
      and a miss's is its ladder's `say`.
  - **How to do a step is said once,** for the step you're on, above the
    rungs. The rest is a name you can read ahead. The report's first-screen
    strip (S1.1) now ends at the flag too.
  - **Ten step names lost their comma.** A comma inside a name read as one
    more step in a list of them: "Half pace, arm up, Toss and catch" is
    three. All ten were renamed, and the old names are read as the new ones
    through `RENAMED_DRILLS`, so a stored report still finds its step:
    - Half pace, arm up → Half pace with the arm up
    - One toss, two targets → One toss for two targets
    - Swing, then serve → Swing then serve
    - Sock, then racket → Sock then racket
    - Service line, one, two, three → Serve to a count of three
    - Two words, no gap → Two words with no gap
    - Half pace, tuck the arm → Half pace with a tuck
    - Same height, full serve → Same height at full pace
    - Toss one, throw one → Toss one and throw one
    - Push up, land inside → Push up and land inside (a card's drill)
  - **Looked at,** at phone and laptop sizes, in the lesson and in the
    report's fold, with no console errors. Two fixes came from the pictures:
    - the goal's dashed ring read as a cog at 28 px, so it's a plain ring
      with the flag;
    - the lesson's "Too hard?" sat right under the goal, so it starts 12 px
      clear.
  - **Proof:**
    - `stepSetup.test.ts`, the lint: none of the 68 drill names a player is
      handed has a comma. Each of the 33 old names is read as a current one
      in one step, never through a second old name.
    - `ladderRungs.test.ts`:
      - all 25 ladders, drawn on each of their rungs: the steps in order and
        numbered, one lit and marked as the one you're on, the ones before
        it done, and the goal last;
      - each rung's mark matches how it is checked: 80 to film and 42 to
        check yourself;
      - the first-screen strip ends at the goal, and stays hidden from a
        screen reader beside the words that say the step.
    - `lessonOnPage.test.ts` and `missCoaching.test.ts` read the rungs and
      the goal on the report and in the lesson.
  - **The tour,** set `s2-ladder`: `08` at both sizes, with no console
    errors.
  - **Budgets:**
    - The entry chunk is 374.28 kB (373.77), for the rename table.
    - The entry stylesheet is 10.78 kB gzip (10.64), which holds the
      ladder's rules.
    - The split sheets are 19.53 kB gzip together, down from 19.69, because
      the old lists' rules were removed.
- [x] **S2.3 Drills shown moving.**

  - **The model plays the part of the serve a step works on** (`StepMotion`,
    under the step's setup in the lesson). Each part is cut from the clean
    rig serve, the one the fault demos fix to (`modelSegment` in
    `faultDemo.ts`), and its caption says it is the model:
    - **From the racket drop up** (7 steps): from the trophy, through the
      drop and contact, to the finish.
    - **The toss on its own** (11): from the start to the ball at its peak,
      the ball drawn and fitted in the picture.
    - **At half pace** (11): the whole serve built at twice its time to
      contact (`motionSeconds`), the same shape slower. It is not the full
      serve played slowly: the player's own speed button does that.
    - **With no stop at the top** (3): the whole serve at its own pace.
  - **The other 33 steps are drawn only,** by their setup, and
    `stepMotion.ts` says why for each:
    - 6 are throws, and the model only serves;
    - 4 are points played, whole serves the fault's demo already plays;
    - 6 are serves aimed at places on court, which the drawing shows;
    - 11 are a whole serve or swing with one thing to watch, which the
      fault's demo plays;
    - 2 use a sock, 1 a bench and 1 a hop, which the model can't;
    - 2 are a ball on the racket, with no swing.
  - **On a laptop the moving model takes the lesson's empty left pane.**
    That pane was the fault demo's (M4.1), so a miss, which has no demo, left
    it bare: the `08` shots of S2.1 and S2.2 show half the sheet empty. Where
    there is a demo, the demo keeps it and the step plays on the right.
  - **Looked at,** at phone and laptop sizes, with no console errors. Three
    fixes came from the pictures:
    - on a laptop the figure stood 570 px tall and pushed its caption off the
      sheet, so the stage stops at `min(44svh, 22rem)`;
    - the moments ran off a phone's edge in one scrolling row, so a part's
      few moments wrap;
    - the dev server had kept the card from between two edits, which
      showed as `StepMotion is not defined` until it reloaded.
  - **Proof,** `stepMotion.test.ts`:
    - every one of the 65 steps is played or drawn only, never both, with no
      stale names;
    - the part agrees with the step's own words: a step counted in tosses is
      the toss and only those are, one said at half pace is played at half
      pace, throws and points are drawn only, and a sock, bench or hop step
      says so;
    - every caption and reason passes `cueIssues` and `machineIssues`, and
      every caption starts "The model";
    - each part is cut where it should be, for either hand: the toss runs
      past the ball's peak with no contact, the drop runs trophy to finish,
      and half pace holds the same six moments and takes 2.17 s to contact
      against 1.15 s;
    - the lesson plays the part under how to do the step, and a throw step
      plays none.
    - `laptopPanes.test.ts` reads that a step shown moving takes the left
      pane where there is no demo.
  - **The tour,** set `s2-motion`: `08` at both sizes, with no console errors.
    On a laptop its first screen now holds 179 words in both panes (160).
  - **The gate:** the full run failed only `laptopPanes`, whose selector check
    hadn't been taught a shared rule yet. That test was fixed and passes, and
    typecheck and lint were run again.
  - **Budgets:** the entry chunk is unchanged at 374.28 kB. The parts are
    built in `faultDemo`'s lazy chunk (1.78 kB), and the table and player
    load with the report. The entry stylesheet is 10.84 kB gzip (10.78), and
    the split sheets are unchanged at 19.53 kB.
- [x] **S2.4 Demos for the miss ladders.**

  - **A miss now shows its fault moving, as a named fault does,** in the same
    "This fault / The fix" pair, wherever the rig can pose it
    (`MISS_DEMOS` in `faultDemoDials.ts`, `missDemo` in `faultDemo.ts`).
    The rule is the fault demos': the app's own row reads outside its band on
    the miss's side on the fault serve and inside it on the fix, and the two
    bodies differ by a tenth on the part named, or by a pause.
  - **8 of the 21 misses with a ladder are shown:**
    - **The stop at the top** (`loadRatio/high`): `trophyHitchSeconds` 0.55.
      The row reads high from 0.5 s, and past 0.6 s the serve is no longer
      found. No instant is a tenth apart, so it is held as time: 0.47 s more
      from the top of the swing to the hit.
    - **Bending too deep** (`kneeBend/high`): `trophyKneeAngle` 85°, under a
      new part, the knees, with the fix's legs hung from the same hips (0.117).
    - **The ball met far below its peak** (`contactBelowPeak/high`): a toss
      that goes too high, the same drawn apex as `toss_height`'s (0.764).
    - **The hand not under the elbow** (`handUnderElbow/low`): `dropElbowLift`
      −1, the racket head (0.208).
    - **The arm straight in the drop** (`elbowAtDrop/high`) and **the hand
      sunk below the shoulder** (`dropDepth/high`): `dropBelowShoulder` at
      0.45 m and 0.7 m, the arm hanging down the back. The hand moves most,
      so a new part, the hitting arm, paints upper arm and forearm with the
      fix's hung from the shoulder (0.297, 0.456). The first is the real
      serve's own fix, so shot `08`'s empty half sheet now holds it.
    - **Knees that barely bend** (`kneeBend/low`) and **an arm still bent at
      the hit** (`armExtension/low`) borrow their ladder's fault
      (`MISS_ALIASES`), whose demo reads them: 5 against a 35 floor, and 98°
      against 145.
  - **The other 13 are listed with a reason, each held to it** (`NO_MISS_DEMO`).
    The reasons were found by sweeping 23 body and timing dials of the rig,
    a few settings each. That overturned one I had written first: the
    straight arm in the drop, listed as out of the elbow dials' reach, reads
    high once the hand drops below the shoulder, so it is shown above.
    - **The band runs to the top of what can be measured** (2): the tossing
      arm held up, and an arm with no give at the hit.
    - **No dial reads it** (3): the elbow folded too far in the drop, and the
      ball let go too low or too high.
    - **Only a dial that poses something else reads it** (4). The test holds
      each named dial to reading it, so the reason can't go stale:
      - a rushed swing after the trophy: only a late leg push;
      - a slow swing up from the drop: only a slower whole serve;
      - a short one: only a faster whole serve or the stop at the top;
      - a hit past the top of the reach: only a taller reach, where its
        ladder fixes a lean back to a ball behind the head. Shown under that
        lesson, a longer arm would teach the wrong picture.
    - **Read, and under a tenth apart from every camera** (2): the shoulder
      line too flat or too tilted.
    - **Never read on a model serve** (2): the ball's own height at the hit,
      which needs a ball filmed to the strings.
  - **Looked at** on the real serve's lesson at phone and laptop sizes,
    parked at the racket drop, with no console errors. The fault's arm hangs
    in coral beside the model's elbow up at the shoulder, and on a laptop
    the demo takes the sticky left pane and the step plays on the right.
  - **Proof,** `faultDemo.test.ts`, 76 checks:
    - each shown miss reads on its side on the fault and inside on the fix,
      for either hand, and shows what it names, or a pause of at least 0.25 s;
    - each builds for either hand and paints its part with a dashed fix;
    - every miss with a ladder, its own or a fault's, is shown or listed,
      never both and never neither, and `hasMissDemo` agrees;
    - each listed miss is held to its kind: the band's edge, the dials
      reading inside, the named dials reading it, the row absent, or the gap
      under a tenth from side, behind and corner.
    - `missCoaching.test.ts`: the stop at the top's lesson shows its demo, a
      listed miss's shows none, and a fault's lesson shows only its own.
  - **The tour,** set `s2-demo`: `08` at both sizes, with no console errors.
    Its first screen holds the same words and screens as S2.3's.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is unchanged at 374.28 kB. The demos build in
    `faultDemo`'s lazy chunk (1.87 kB, from 1.78), and the stylesheets are
    unchanged: 10.84 kB gzip for the entry and 19.53 kB for the split sheets.
- [x] **S2.5 The court check counts only what it can see.**

  - **A step serves can't show is the player's to check** (`countedStep` in
    `tripCheck.ts`, by `filmable`). On an ordinary trip, a player on a toss
    caught, a throw or a swing with no ball is told "Check it yourself:" and
    the step's own bar, and nothing is counted. Shot `14` said "Drill: Toss and
    point" over "Film 5 more serves". It now says "Check it yourself: move up
    when you point all the way to the catch on twelve of fifteen."
  - **A guided set counts toward the drill chosen for it,** or the next step
    up that a served ball can show. Before, it counted toward the player's
    rung whatever the set was for: shot `18` counted "Throw from behind your
    back" on serves, and now counts "Let the racket fall", the drill it was
    filmed for, and draws that drill's setup. The chosen drill now reaches the
    check (`trip.drill`, from `App.tsx`).
  - **Six dots replace "Film 5 more serves"** (`CheckDots`): one per counted
    serve, oldest first, green where the fault was gone and filled grey where
    it was still there, as Progress draws them, and rings for the ones still to
    film. The line under them is the tally alone, once a serve is clean, and
    the dots are said ("4 of 6 serves checked: fault gone on 3, still there on
    1. 2 more to film.").
  - **The practice video's check goes the same way** (`sessionDrillCheck`): it
    had the same fault, and draws the same box.
  - **The bar had to be folded into the line.** "Check it yourself." ahead of
    a two-sentence bar made three sentences, so it reads "Check it yourself:
    move up when…".
  - **Looked at** on shots `14`, `18`, `19` and `20` at both sizes, with no
    console errors. The dots scale with the court's 27 px and sit under the
    drill's name. The practice demo has no drilled fault, so its box is held
    by the render test.
  - **Proof:**
    - `tripCheck.test.ts`:
      - a self step counts nothing, says its own bar, and offers no move, even
        over six clean serves and on a trip's first serve;
      - a guided set counts toward its chosen drill, the next step with a
        served ball above a self step, or above the player's rung when no
        drill is named;
      - all 19 self-checked steps have a step a set can count toward above
        them, and their lines pass the copy lint;
      - the dots are the counted serves oldest first, and their label says
        what's left.
    - `sessionEvidence.test.ts`: a practice on a self step counts nothing.
    - `render.test.ts`: the glance draws six dots that match the serves, says
      no "Film N more", and on a self step draws no dots and no move.
    - The tests that counted on serves now put the player on a step with a
      served ball. Medium faults start on step 2, which on the drop and the
      toss is self-checked. One of them had been passing on the toss's count.
  - **The tour,** set `s2-court`: `14`, `18`, `19` and `20` at both sizes,
    with no console errors.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 376.01 kB (374.28): the counting step and
    the dots' label sit with the court screen, in the first chunk. The dots are
    their own chunk (0.29 kB). The entry stylesheet is 10.91 kB gzip (10.84) and
    the split sheets are unchanged at 19.53 kB.
- [x] **S2.6 Your serve in six moments.**

  - **One fold, "Your serve in six moments"** (`SixMoments`, opened by
    `SixMomentsFold`):
    - the model held at each moment, with its `PHASE_COPY` caption, each still
      labelled the model;
    - "Your fix is here" on the moment the first fix is read at;
    - the parts of the serve in the order fixes go in, each with a line on why
      it comes there (`PART_WHY` in `faultOrder.ts`), the fix's part marked.
      At club level and below the racket drop comes before the legs, as the
      plan orders them.
  - **Where it is:** on the report, in "More on this serve" after the moment
    card; on Progress, under the serve path in "More detail"; and in the
    glossary as "serve", which the fold's first line opens. The model is built
    only when the fold opens (`modelServe`, once per hand), in its own chunk.
  - **Two things the first look found:**
    - `.moment` was already Today's class, and painted every still lime. The
      fold's classes now all start `six-`.
    - "Your fix: Your arm stays straight…" said "your" twice, since most fix
      titles start with it. The moment says "Your fix is here" instead.
  - **Sized by the fold, not the screen.** Six across on a laptop left the
    report's column with 65 px stills, so the fold goes six across only where
    it's 40rem wide itself: three in the report's column, six on Progress. The
    model is drawn at 0.7 of a still's height, so the racket at contact stays
    in.
  - **What it can't mark yet:** a fix from a card row has no part of the serve
    until S2.7 gives misses a place on the path. On the real serve the moment
    is marked and no part is.
  - **Looked at** on the real serve's report and the history's Progress, at
    both sizes, with no console errors and no sideways scroll. The fold keeps
    the house folds' summary, focus ring and hidden chevron, and the
    web-design-guidelines pass found nothing new.
  - **Proof:** `sixMoments.test.ts`:
    - the model builds for both hands with all six moments, built once;
    - six moments in order, each with its caption and a still labelled the
      model;
    - the fix marked once on its moment and once on its part;
    - the parts in `hierarchyFor`'s order at every level, each with its
      reason, the drop before the legs at club level;
    - every reason and the glossary's "serve" pass the copy and machine-voice
      lints (the first "serve" line was 28 words, and was cut to 24);
    - the report and Progress each fold it in once.
  - **The tour,** set `s2-moments`: new shots `09b-six-moments` and
    `12b-progress-six`, which open the fold, at both sizes, with no console
    errors.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 376.63 kB (376.01), for the parts' reasons
    and the glossary's "serve". The fold is its own chunk and the six moments
    another (1.83 kB), loaded on the tap. The entry stylesheet is 11.20 kB gzip
    (10.91), for the fold's rules, and the split sheets are unchanged at
    19.53 kB.
- [x] **S2.7 Every fix gets a road.**

  - **`Goal` gains `kind: 'miss'`**, stored as `{ kind: 'miss', miss, startedAt }`
    and read back by the restore. A serve is clean of a miss when its row is
    inside its band (`judgeMiss` in `progressions.ts`). A row outside on
    either side is not clean: past the band the other way is not the fix
    either. A soft row (under `SOFT_MEASUREMENT`), a refused serve or a serve
    with no row is not judged.
  - **All 25 fixes, one road.** `FixKey` is a fault or a miss, and
    `ladderOf` gives either one's ladder. That is 11 faults, 14 misses with
    ladders of their own, and 7 that borrow a fault's. Through it each fix
    gets:
    - a goal with weeks up its own ladder and a closing hold week
      (`programmeFor`). It is chosen for the player or picked, and offered
      beside the faults;
    - a guided set counted on its row: the court screen says "good on this
      serve" or "not yet", with the six dots;
    - a place on the serve path, in its row's part (`ROW_GROUP` and `groupOf`
      in `faultOrder.ts`). The six moments mark that part too, which S2.6
      couldn't;
    - a goal reached once it passes its top step and holds over two
      sessions.
  - **"No stop at the top" first,** the owner's own example
    (`loadRatio/high`). On Today it is "Keep the racket speeding up",
    because "your racket pauses at the top of the swing", on "Start behind
    your back", step 2 of 5. On Progress it is "The timing of the swing:
    Working on, step 2 of 5". A goal's words come from the report that led
    with it (`goalOfFix`), so a miss goal reads as the report did.
  - **The landing's real serve** now gets that road too: "Bend the elbow" with
    its weeks and "Start today's session", as a fault's first serve does. The
    T1.8 fallback card is left for an older report that stored no miss. The
    serve itself, under "Your last serves", still opens the report.
  - **Kept out of the entry.** The misses' ladders live in the report's chunk
    (`missCoaching`, about 27 kB), so `fixPlan.ts` registers `ladderForMiss`
    when it loads. Today, Progress and the sheets fetch it with
    `useMissLadders` and draw again. Until then a miss keeps the one step its
    report stored, so Today is never blank while it loads.
  - **The lesson sheet counts a miss's steps** as a fault's. It said a miss's
    served steps moved on the player's word "when 4 of their reports no
    longer name this", since nothing could count them. Now a filmed step
    offers "Film serves to check it", which starts the guided set, and moves
    up on its count. A step with no served ball still moves on the player's
    word.
  - **The model's pose for a miss** the rig can show (`MISS_DEMOS`, 8 of
    them, from S2.4). It shows beside the court screen's line and the sheet's
    drill row, as a fault's does.
  - **What a miss doesn't get, on purpose:**
    - no graduation card. Its before-and-after picture is drawn from a
      fault's dial;
    - no counting from a practice video, whose serves keep no rows to judge
      it by (`evidence.ts`).
  - **Looked at** on the real serve and the new `?demo=guided-miss`: Today,
    the session sheet, Progress's path and six moments, and the court screen.
    Both sizes, no console errors. The first look found the demo's serves
    still carried the sample's primary fault, so Today led with the tossing
    arm, and that was fixed. The markup changed by one line, a miss's
    because-line in the house `next-meta`, and the web-design-guidelines pass
    found nothing new.
  - **Proof:** `missRoad.test.ts`:
    - the registry is in once the report's module is;
    - judging in band, out on either side, soft, refused, no row;
    - "No stop at the top" as a goal with weeks, its set's intro, dots and
      lines, its place on the path, a goal reached, picked and offered. Every
      line it says passes the copy lint;
    - all 25 fixes have a road, a set and a place;
    - every posed miss has its pose at its moment;
    - before the ladders load, a miss keeps its stored step.

    `firstFixToday.test.ts` now holds the miss's goal card, the serve still
    there to open, and the fallback for an older report. `missCoaching.test.ts`
    holds the lesson's count and its "Film serves to check it".
  - **The tour,** set `s2-road`: `10b-today-first` re-shot, and new shots
    `10c-today-miss`, `11b-session-sheet-first`, `12c-progress-miss` and
    `18b-guided-miss`, at both sizes, with no console errors.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 379.17 kB (376.63), 128.84 kB gzip
    (127.95). That pays for the plan, the programme, the path and the court
    screen taking a fault or a miss, and the misses' groups; their ladders stay
    in the report's chunk. The stylesheets are unchanged: 11.20 kB gzip for
    the entry's, and 19.53 kB for the split sheets.
- [x] **S2.8 Fewer words, one voice.**
  - **One how a step.** "Swing at every toss" and "Point high and swing" each
    had two hows. The toss's ladders now share one `EVERY_TOSS`, and the
    trunk's steps (`SEATED`, `TALL_SERVES`) sit in `ladderSteps.ts` with the
    other shared steps. Each of the 65 step names has one how wherever it is
    given.
  - **Posture coaches the trunk.** Its steps were "Chin up after contact",
    "Listen for the bounce" and "Eyes up on first serves", for a fault that is
    a bend at the waist. It now climbs Point high and swing, Seated serves,
    Tall serves from the service line and Play ten points: shoulder tilt's
    trunk steps, each with its setup and motion. A stored report's old step
    reads as the new one (`RENAMED_DRILLS`).
  - **Easing off fits the drill.** "At half pace" was said of every drill that
    stuck or slipped. Now a toss or a bounce is eased "with slower tosses,
    catching each one", a swing "in slow motion", a throw "at half effort",
    and a serve still "at half pace" (`easeOff`).
  - **Five words a tap away:** half pace, service line, baseline, side-on and
    hammer grip. A drill's how is linked wherever it is drawn: the lesson, the
    court card, the practice card and Today's session sheet. The drills use
    those words 101 times, and each is linked.
  - **One name a fault.** Each fault's short name is said word for word in its
    verdict and its goal. The racket drop's five names are one: "Your racket
    drop stops too high", "Get a full racket drop", "Racket drop", and the
    swing thought "Let the racket drop behind you". The rest are your grip,
    toss height, toss line, tossing arm, contact point, contact height, leg
    push, upper body, hitting elbow and chest turn. Step names stay what to do
    ("Let the racket fall").
  - **The lesson says nothing the report said.** The first fix's lesson opened
    on the report's title, what your body does, what I measured, the cause and
    the feel, and repeated how you'll know and the first reason it matters.
    It now leaves out whatever the page printed (`printedOnPage`), and opens
    on the step. The step's how and its rungs went the other way: they are the
    lesson's alone, so the fold lost "The drill, step by step" and the laptop
    card its how.
  - **"Why it matters" says the cost.** Seven reasons said the line above
    again, "A racket jammed against your back has no room to speed up" under
    "the racket ends up jammed against your back". Now each says what it costs.
    Ten "When it's right" lines said how you'll know again, and one said the
    feel; each now draws the target.
  - **A word budget:** 210 words a fix, as the report and its lesson print it:
    the title, the six answers, the easier way in, the mistake, the longest
    step's how, the step names and why it matters, which has 45 of them. Three
    fixes were over: the pause at the top (225), the grip (222) and toss
    height (215). The grip's feel also lost an "X, not Y" turn. The mean was
    197 and is now 195; the most is 208.
  - **The step card fits its row again.** The goal's flag (S2.2) made the
    report's ladder strip six rungs, and on a phone it wrapped under the reps,
    so the card's foot sat under the action bar: the tour's first screen lacked
    the step. Its rungs are smaller on that row now, and the first screen
    holds all six again. At 320 px the feel and the step still fall below it,
    as they did at S1.
  - **Looked at** on the real serve, at both sizes: the report, its lesson,
    the court card, Today's session sheet, Progress and a practice video. No
    console errors. The changed markup only drops lines or adds a linked word
    in a paragraph, and the web-design-guidelines pass found nothing new.
  - **Proof:** `oneVoice.test.ts`:
    - each of the 65 step names has one how;
    - each named fault's short name is in its verdict and its goal, and the
      racket drop's swing thought says it too;
    - posture's steps coach the trunk, never the eyes;
    - easing off fits what a drill counts;
    - every court word a drill uses is linked, where each how is drawn;
    - every fix reads in 210 words, its why in 45;
    - no reason says the line above again, and no "when it's right" says how
      you'll know again;
    - on four serves, the report and its lesson share no line, and the lesson
      as it was is caught sharing at least three.

    `lessonOnPage.test.ts` now finds the step's how and rungs in the lesson,
    and not on the page. `firstLesson.ts` renders both for the two tests.
  - **The tour,** set `s2-voice`: `02-sample-report`, `07b-report-real`,
    `08-lesson-sheet`, `11-session-sheet`, `12-progress` and `20-practice`, at
    both sizes, with no console errors. The lesson's first screen is 48 words
    on a phone, from 137 at S2.2.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 379.22 kB (379.17), 129.00 kB gzip
    (128.84), for `easeOff`, the glossary's five words and the shared steps.
    The entry stylesheet is unchanged at 11.20 kB gzip; the split sheets are
    19.54 kB (19.53), the strip's smaller rungs less the steps block's styles.

## Wave 3: a more accurate, robust and reliable read

- [x] **S3.1 The knee and the trophy off the picture, along the court.**
  Adopted for a camera looking along the court (`front-back`), measured and
  not adopted from the guide's spot.
  - **What "side-on" turned out to mean.** A server stands side-on to the
    net, so the picture shows the leg bending across it when the phone is
    behind or in front of the server: the app files that camera
    `front-back`. From the guide's spot, beside the court, the knee bends
    towards the lens and a picture cannot show it. The brief's "side-on" is
    the player's, not the camera's.
  - **The mocap bench, error by angle** (`npm run bench:mocap -- --knee`,
    the Bath capture filmed every 10 degrees round, no model in the phone).
    The nearer leg off the picture against the same leg in the capture, by
    the engine's own angle to the court:

    | Engine's angle | Median | 90th |
    |---|---|---|
    | 0–10° | 1.2° | 3.7° |
    | 10–20° | 2.6° | 5.2° |
    | 20–30° | 4.0° | 11.9° |
    | 80–90° (the guide) | 60.5° | |

    The gate is the app's own `front-back`, under 28.5 degrees.
  - **The trophy off the picture's knees, by placement,** clean capture
    frames at 30 fps, engine minus the capture's deepest knee:

    | Placement | Picture's knees | 3D knees |
    |---|---|---|
    | The guide | 63 ± 76 ms | -17 ± 20 ms |
    | Back fence | -16 ± 19 ms | -17 ± 20 ms |
    | Rear oblique left | -55 ± 57 ms | |
    | Rear oblique right | 3 ± 11 ms | |

  - **Not adopted from the guide's spot.** On the pipeline bench's drawn
    serves, replayed in Node (`pipeline-replay.mjs`), the picture's knees
    put the trophy 84 ms out (median), against 166 ms on MediaPipe's 3D
    knees. The mocap bench says the opposite: 63 ± 76 ms against -17 ± 20.
    Knee bend at that trophy read 54.5 rms against 45.3, and the loading
    ratio 3.78 against 2.81. Better on one bench and worse on two is not
    adopted.
  - **The change.** `runAnalysis` finds the serve on the 3D knees, files
    the camera, and where it looks along the court finds the trophy again on
    the picture's knees, both legs' mean (`kneesAlongTheCourt`,
    `detectServe`'s `kneesFromPicture`). Knee bend is then read off the
    nearer leg in the picture at that trophy (`nearLegKnee`), the leg
    MediaPipe's depth puts nearer the lens. Everywhere else nothing changes.
    The skeleton says so (`trophyFromPicture`), so a contact read from the
    ball re-detects on the same knees. Where the picture's knees find no
    serve, the 3D ones keep the one the first search found. A saved report
    is re-scored and re-diagnosed on the knees its own view picks
    (`detectOnView`), with the same fallback. The mocap engine, the
    pipeline bench's Node replay and the fixture runner take the same step.
  - **The mocap bench, whole** (`npm run bench:mocap`): only the back fence
    moves. Its trophy goes from -17 ± 20 to -16 ± 19 ms at 30 fps, -10 ± 12
    to -8 ± 10 at 60 and -12 ± 13 to -11 ± 12 at 120. Knee bend's median
    moves under half a degree. The guide's spot, the far side and both rear
    obliques (filed `angled`) print the same lines.
  - **The pipeline bench from behind** (`--place back --dist 4.5`, the
    guide's distance, 42 drawn serves, one browser run before and one after).
    From behind the read finds the right swing (contact within 0.1 s) on 4
    serves. On the rest, contact lands about 0.7 s early and the triage
    refuses them for too few frames or blur, which is S3.5's.
    - On those four, against the capture's own knee at the load, knee bend's
      error goes from -21.6 (21.7 rms) to -11.3 (13.7). On the three the app
      files `front-back`, -22.2, -20.6 and -19.3 become -8.1, -8.4 and
      -4.4. The one filed `angled` stays at -24.3.
    - The trophy lands on the drawn one: median 0 ms and 46 at the 90th,
      from 16 ms late (33 either way at the median, 56 at the 90th).
    - The bench's own truth, the engine on the clean drawn frames, moves with
      the reading: from -0.8 of the capture to -3.3 (4.3 rms). That is the
      nearer leg against both legs' mean, plus the picture's geometry.
    - 2 of 42 measured, from 3. The one lost, bath-108, was read on the wrong
      swing both times (contact 707 ms early) and was refused as blurry the
      second time. Blur flipping between recordings is S3.5's.
    - bath-115 went from "too blurry" to "The clip ends before the racket
      reaches the ball": the second search, on the picture's knees, refused
      a serve the first had found. Hence the fallback. Six serves read again
      with it: bath-115 is back to its old refusal with the same read, and
      bath-2 and bath-3 hold at -8.0 and -4.9 degrees.
    - The bench varies between recordings: on that re-read bath-134 filed
      `angled` (its knee back on the 3D landmarks, -16.4) and bath-2's
      contact moved 28 ms. From behind at 4.5 m the app's angle to the court
      sits near the gate's 28.5 degrees.
  - **The real clips** (the tuning set), five reads each on the new code.
    `read-repeat` now prints the camera's view.
    - Saque_con_pelota 84 and 0SAQUE 83, the same fix as at S3.2, 25 and 24
      frames refined, the same frame times and moments. Both are filed
      `angled`, so the gate leaves them on the 3D knees.
    - Blaz_Rola is filed `front-back`, so the gate applies. Read twice on
      S3.2's code and five times on this, it is refused as too blurry every
      time (S3.5's), with the same fix. The score moves from 71 to 72, the
      trophy one frame later (125.676 to 125.708 s) and the finish 32 ms
      earlier. With no truth and no report shown, it cannot judge the change.
    - Sharapova is refused at the first search, before the gate, as before.
    - `real-probe` reads MediaPipe's samples before any guard or refine,
      which this does not touch, so its run of 2026-11-21 stands. At the
      deepest bend the picture shows on Blaz_Rola, the 3D knees are 32 and 30
      degrees straighter: the same way as the drawn serves from behind.
  - **`kneeView.test.ts`:** the gate reads only `front-back`; from the back
    fence every Bath serve is found on the picture's knees and from the
    guide's spot on the 3D ones; a saved report is found again on the knees
    its view reads; from the back fence the nearer leg is within 3.1 degrees
    of the capture's at worst, over 12 reads. The mocap bench prints the
    same lines with the fallback as without.
  - **SCORING_VERSION stays 8,** as S3.2 said: the knee and the trophy of a
    clip from behind move, which needs the frames, so it is a measurement,
    and it lands at the same break. `read-repeat` prints the camera's view.
  - **The gate** passed whole, `kneeView.test.ts` with it.
    `guideFraming.test.ts`, S3.6's, still waits outside the tree.
  - **Budgets:** the entry chunk is 379.24 kB (379.24), 129.16 kB gzip
    (129.15). No stylesheet changed.
- [x] **S3.2 The hand stays in the crop at contact.** Done before S3.1,
  because S3.1's knee reads the swing RTMPose sharpens, and that read lost
  the hand.
  - **What was wrong.** On the pipeline bench's drawn serves MediaPipe put
    the racket hand by the hip within a tenth of a second of contact (0.63 of
    a body height at worst, median over serves). RTMPose did not find it
    again, because its box was MediaPipe's body on that frame
    (`boxFromFrame`): where the hand was lost, the box stopped at the head.
    The true hand was inside RTMPose's crop on 49% of the samples within a
    twentieth of a second of contact. With no hand overhead the detector read
    the other arm, and the serve was refused as "The clip ends before the
    racket reaches the ball".
  - **A new bench step.** `node scripts/pipeline.mjs --dump` keeps each drawn
    serve's MediaPipe samples and filmed truth, and
    `node scripts/pipeline-replay.mjs` reads them again with today's engine in
    Node, in seconds where the browser takes half an hour
    (`pipelineEngine.ts`, `pipelineReplay.ts`). `--with try.ts` runs a change
    first. On the browser bench, `--fast` skips the reads the app does not
    make, `--whatif swing` runs only those whose name holds the word, and
    `--unfinished` has the app read the two serves whose capture stops.
  - **The wrist guard** (`wristGuard.ts`). A wrist that jumps more than 0.3
    of a body height between two samples, into a stretch of no more than
    0.15 s and straight back, is a model losing a hand. The stretch is filled
    from the path either side, at zero visibility, as a missed detection is.
    The elbow is filled with it: filling the wrist alone left the elbow by the
    hip, and seven serves read the arm at contact bent to 25–78° where it was
    straight to about 150. A hand lost and never found again is left alone.
    - Measured first: the fastest real wrist on the Bath capture moves 0.27
      of a body height a frame at 30 fps from the baseline and 0.16 from the
      back fence. The jump grows with the time between samples, so a slow
      clip's swing is not cut.
    - `wristGuard.test.ts`: no real swing is cut, on 504 takes (six serves,
      three placements, 24 to 120 fps, clean and under both models' fitted
      noise); one or two samples lost at contact are filled to within 0.037
      of a body height; a hand lost to the end is untouched.
    - It runs after the swap guard wherever the app's frames come off a
      model, as `guardPose`, and so does every bench and test that stands in
      for the app's read.
  - **The swing box** (`swingBox`). RTMPose is pointed at the body raised to
    an arm's length above the higher shoulder (`armReach`, the longer arm's
    median over the clip). The true hand is then inside the crop on all of
    the samples near contact, for a crop a fifth taller:

    | Box | Hand in crop, ±0.05 s of contact | ±0.35 s | Crop height |
    |---|---|---|---|
    | The frame's body, as shipped | 49.2% | 74.5% | 0.308 |
    | The frame's body, after the guard | 58.3% | 79.3% | 0.317 |
    | The body over ±0.15 s (the brief's) | 79.2% | 95.2% | 0.390 |
    | An arm's reach above the shoulders | 100% | 99.5% | 0.378 |

    The brief's ±0.15 s window was measured and not adopted: the hand is
    highest at contact, so the frames around it do not reach it. The
    racket's box was not used either: the racket detector runs after the
    refine, on the refined keyframes.
  - **The rescue read.** With the guard and the box, 14 serves were still
    refused, all at the first keyframe search, before RTMPose ran: "The clip
    ends before the racket reaches the ball", contact found on the toss.
    Every one swings through to the finish. So that refusal now carries
    `lostSwing`, and the read answers it with RTMPose over the whole window
    in the swing box, the guards again and one more search. A clip that
    really stops is refused by that search. A first read, with RTMPose not
    yet on the phone, is refused as before.
    - Measured first, as a read the app does not make ("RTMPose on every
      frame, the swing box", `--whatif swing`): 13 of the 14 measured, with
      contact within 31 ms of the truth on every one.
    - In the app's own read it measures 12 of them; 53 and 56 are still
      refused.
    - Their contact height reads low, 0.01 to 0.62 of a body height: the hand
      is still lost at contact on most, and the guard fills it from either
      side, which runs under the peak. The card hedges it on 11 of the 12,
      from the wrist's zero visibility, so it is never scored, banded or made
      the fix. On the twelfth, bath-4, it is graded 0.077 low. The bench now
      shows which readings the card hedged (`soft`), and a "graded" count
      and RMS for each row.
  - **Results** on the pipeline bench's 42 drawn serves from the guide's
    spot, `--fast`:

    | | Start of the wave | Guard and box | With the rescue |
    |---|---|---|---|
    | Measured | 3 | 25 | 37 |
    | Refused, contact found on the toss | 34 | 14 | 2 (53, 56) |
    | Refused, too few frames | 3 | 0 | 0 |
    | Refused, too blurry | 0 | 1 | 1 (94) |
    | Contact's moment, error median and p90 | 50 and 77 ms | 7 and 26 ms | 9 and 26 ms |
    | Racket wrist near contact, the app's frames | 0.634 | | 0.125 |

    The framing check reads before all of this, and refused 6 and then 5:
    it moves by a serve between runs. The racket wrist at the start is
    MediaPipe's, which was the app's frame there. The two capture-stops
    serves (86 and 95) are still refused for contact on the toss, rescue and
    all.
  - **What it costs and what it doesn't fix.**
    - The joints after the refine: elbow 0.029 to 0.022 of a body height,
      knee 0.035 to 0.018, ankle 0.035 to 0.022, wrist 0.038 to 0.031.
    - Arm extension over the measured serves: rms 20.2 on 3, 18.5 on 25,
      16.8 on 37, bias +9.5. It is graded on 7 of the 37, at rms 20.4: the
      card hedges the rest. On the three serves measured at both ends it read
      worse on all three (bath-2 28.5 to 29.2, bath-45 -8.8 to +16.4, bath-57
      18.1 to 21.8). Contact in front read much better on two of them (-28.0
      to -10.6, -22.1 to -0.9). Arm extension fails the band rule on the
      app's read either way. It is S3.3's, first.
    - The score is 10.6 under the truth's on average (11.3 rms), from 8 on
      the three at the start. Knee bend reads 44 degrees straighter and the
      trophy lands 166 ms late on every measured serve, start and end. Both
      are the 3D knee, which is S3.1's.
    - A rescued read costs RTMPose over the whole window: about 90 frames for
      a three-second clip, where the refine reads about 30. It runs only
      where a serve would otherwise be refused.
  - **The mocap bench** at the guide's spot (`--chain --place 0`) prints the
    same 247 lines before and after. On the takes under both models' fitted
    noise the guard cuts nothing.
  - **The real clips**, five reads each in one browser, as at S0.3:
    Saque_con_pelota 84 and 0SAQUE 83, each with "Your arm stays straight in
    the racket drop" on every run, 25 and 24 frames refined (25 and 23 at
    S0.3), the same frame times, and the moments within 4 ms. Blaz_Rola is
    refused as too blurry on all five, as before: that is S3.5's. No real
    clip reads worse. `real-probe` reads MediaPipe's samples before any
    guard or refine, so it cannot see this change.
  - **SCORING_VERSION 8, a measurement.** Contact and every reading taken at
    it move on a clip where a model lost the hand, and serves that were
    refused are measured. It needs the video. The rest of Wave 3's
    measurement changes land at the same break, since none of it ships
    before the wave closes.
  - **The landing's serve, read again on rubric 8:** 84 and the same fix, at
    the racket drop. `landing-serve.mjs` found the fix's card row by its
    label, which stopped matching when Wave 2 gave fixes their own titles,
    so the replay fell back to contact. It now asks `focusRowOf`, as the
    report does. The "How it works" figures (`landingPose.ts`) are copied
    from the new read: the hitting elbow at the drop moved most, 0.027 of a
    clip height. Looked at, the landing and its picture, with no console
    errors.
  - **Kept for S3.1 in this commit:** the bench's `--place back`, its
    near-leg knee lines (`kneeNearPictureVsLeg`, `kneeNearPictureVsMean`)
    and `kneeAnglesAt` in `mocapServe.ts`. They only measure.
  - **The gate** passed whole. `guideFraming.test.ts`, S3.6's, waits
    outside the tree until its item.
  - **Budgets:** the entry chunk is 379.24 kB (379.22), 129.15 kB gzip
    (129.00), for the refusal's mark and the rescue. No stylesheet changed.
- [x] **S3.3 The noise table on the read the app makes.** Adopted: the
  table is the app's read now, and the four rows the camera moves as far as
  their targets are shown loosely unless they sit far outside.
  - **The read measured.** The table was the suite's read: MediaPipe's
    fitted error on every frame. The read the app makes (`appOnFile` in
    `repeatability.ts`) adds RTMPose's fitted error on the joints it
    sharpens, from the toss to just past contact, and samples a file the way
    `readingPlan` does: a 30 fps file and a 60 fps one are both read at
    about 30 samples a second, and slow motion is retimed first. The six
    Bath serves, 120 takes each, from the guide's spot and the back fence,
    each at 30 and 60 fps: the worst serve's spread in the worst of the four,
    over the takes where the row is graded. The band rule is 1.96 spreads
    over half the target's width, and above 1 fails.

    | Reading | Suite's read | App's read | Band rule | Worst |
    |---|---|---|---|---|
    | Release height | 0.0077 | 0.021 | 0.21 | bath-6, guide, 30 |
    | Toss arm hold | 2.33 | 3.36 | 0.29 | bath-1, back, 60 |
    | Toss path | 0.30 | 0.68 | 0.89 | bath-39, back, 30 |
    | Knee bend | 4.27 | 13.9 | **1.21** | bath-112, guide, 30 |
    | Shoulder tilt | 3.04 | 8.90 | **1.59** | bath-39, back, 30 |
    | Leg drive | 0.0072 | 0.023 | 0.28 | bath-1, guide, 60 |
    | Drop depth | 0.0099 | 0.017 | 0.17 | bath-1, guide, 60 |
    | Elbow at the drop | 5.81 | 22.6 | **1.61** | bath-112, guide, 30 |
    | Hand under elbow | 2.65 | 5.87 | 0.24 | bath-1, back, 30 |
    | Drop to contact | 16.4 | 28.1 | 0.92 | bath-1, back, 60 |
    | Contact height | 0.0087 | 0.023 | 0.24 | bath-6, guide, 30 |
    | Arm extension | 10.0 | 24.4 | **2.73** | bath-112, guide, 60 |
    | Contact in front | 3.46 | 4.43 | 0.54 | bath-63, guide, 60 |
    | Loading ratio | 2.38 | 2.34 | 0.46 | bath-6, guide, 60 |

    Every row but the loading ratio moves two to five times what the suite
    said. The ball rows are S3.4's.
  - **Four rows fail, and where.** Read over all eight cells, the rear
    corners too (`appnoise`, 5,760 takes, 2 refused):
    - arm extension 2.2 to 2.9 times what its target allows, and the elbow
      at the drop 1.2 to 2.2, in every cell;
    - shoulder tilt up to 1.59, failing in five cells of eight;
    - knee bend off MediaPipe's 3D knees 1.12 to 1.21 on a 30 fps file from
      the guide's spot, on every serve, and 0.93 to 0.97 on a 60 fps one.
      The app reads both at about 30 samples a second and cannot tell them
      apart, so the knee is noisy wherever it is read off the 3D knees. Off
      the picture's knees from behind (S3.1) it is 0.38.
    - Averaged over two frames either side of the trophy instead of one, the
      3D knee still moves 1.07 at 30 fps: measured, not adopted.
  - **The change.** A noisy row (`BAND_NOISE_SD`, `noiseOutgrowsBand`) is
    hedged unless its reading sits 1.96 of its spreads from the middle of
    its target, where the camera alone could not have put a serve at the
    middle, one take in forty. A hedged row gets half its confidence
    (`NOISIER_THAN_BAND`): it is shown loosely, keeps half a vote in its
    area, is never the weakest link and never the fix. The reason it gives
    is the camera's, not the clip's. What is still graded:
    - arm extension under 115 degrees, 30 under its target;
    - the elbow at the drop under 23 or over 112;
    - shoulder tilt under 8 or over 42;
    - knee bend off the 3D knees under 30 or over 85.
  - **Measured and not adopted.**
    - A hedge at 1.645 spreads past the target's edge: whether a row could be
      the weakest link flickered between takes (the loading ratio's floor
      sat at 14 against 9).
    - Comparing only rows read the same way (`readAlike` on confidence) made
      low contact soft on 70% of takes.
    - A flat 0.3 vote, then 0.5, without the middle: the fix checks failed.
  - **The noise table is the floor everywhere it was.** `CARD_NOISE_SD`
    is now the app's read, so the usual, the baskets, the bests, the links,
    the season and the spread on the consistency card all wait for a move
    the app's camera can show. On the app's read, under the suite's floor,
    the baskets said a row had drifted on 5.8% of takes from the guide's spot
    and 4.2% from the back fence (the bar is 1%); under the new one, none.
    The usual's false rate went from 3.17% to 0.75%.
  - **The fix checks** hold: a low contact made clean reads better on 94.0%
    of takes (94.3% before), and the modal serve made clean reads no
    different on 1.5% (1.8%).
  - **What it costs.**
    - A knee inside its target read off the 3D knees is never set against
      the usual: soft rows are left out of every comparison, as before.
    - A best is found among six serves only with 10 on the card worst, from
      9 (`BEST_WORST`): the modal serve's low-reach arm sits near the line
      past which it is graded, and a basket that holds it on both sides of
      the line reached 9.
    - The release height, leg drive, drop depth, contact height, toss path
      and contact in front are soft on a third to over half of takes under
      the fitted error, for the feet lost: a hedge the S0 table could not
      see. Contact in front is soft on every take from the back fence at
      30 fps.
    - The rear corners' toss path reads 1.16 at 30 fps: it fails there and
      nowhere else, and the app files those corners `angled`. Left for the
      corners' own item.
  - **The rig checks, re-sized to what the app can see.** Each says why.
    - The usual's tests move a row past the new reach; the in-target check
      is on the toss arm hold, which the camera holds.
    - The best's tests are on the toss arm hold, for the same reason.
    - The serve links' knee dial is 12 per spread, from 9.
    - The player whose serve really moves wanders 16 degrees on the knee, from
      7, past the 13.9 the camera moves it.
    - The demo's newest serve bends its knees to 125, from 128: a move past
      the camera's reach on the knee.
    - Contact in front at 30 fps against 50 read exactly 1.00 of its noise
      and is retired, with the reason.
  - **The mocap bench** (`npm run bench:mocap -- --quick`): the 40 serves
    score 84 to 87, median 86, from 83 to 86, median 85; great 35 and good 5,
    from 24 and 16. No fault named and nothing told to fix first on any.
    Arm extension against the capture: median 2.0, worst 4.3, the same.
    `LAB_SERVES` is 83, 86 and 87, so the report says "about 86".
  - **The pipeline bench,** replayed in Node on the drawn serves' MediaPipe
    samples saved at S3.2 (`pipeline-replay.mjs`: the guide's spot, no
    refine), 26 measured either way:
    - shoulder tilt is graded on none, from 26 at 25.7 rms; arm extension on
      none, from 26 at 16.1; the elbow at the drop on 2, from 7 at 59.8;
    - knee bend on 17, from 26, at 49.4 rms from 45.3. These are the drawn
      figure's 3D knees, read 44 degrees straighter than the capture's, so
      they land past the line: "Your knees barely bend" is the fix on 15
      serves, from 17. That is the 3D knee from the guide's spot, which S3.1
      measured and left;
    - the score sits 13.0 under the truth's, from 10.9. Rows read inside
      their targets lose half their vote, and the knee keeps its whole one.
      The truth names no fix on 25 of 26 either way.
  - **The real clips** (the tuning set), one read each on the new code: the
    same frame times and the same body points as at S3.2, so only the grade
    moves.
    - Saque_con_pelota scores 83, from 84, and 0SAQUE 82, from 83, each with
      "Your arm stays straight in the racket drop": the elbow there sits far
      enough outside its target to stay graded.
    - Blaz_Rola is refused as too blurry, as before (S3.5's), at 72 with the
      same fix. Sharapova is refused at the first search, before any of this.
  - **The landing's serve, read again:** 83 and the same fix at the racket
    drop, so `LANDING_PEEK` says 83 and the four files are this read's.
    Looked at, with no console errors.
  - **The accuracy page** says so under each hedged row: "My camera can move
    this one across its whole target, so I show it loosely unless it sits
    far outside." `AccuracyRow.hedged` is the band rule, so the page and the
    grade cannot disagree (`accuracy.test.ts`).
  - **SCORING_VERSION stays 8,** a measurement, as S3.2 set it: a saved
    report keeps the grades it was given, and a new read hedges the four
    rows. It lands at the same break as the rest of the wave, and the
    version's note says so.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 379.24 kB (379.24), 129.16 kB gzip
    (129.16). The split stylesheets are 19.54 kB gzip together, unchanged at
    that rounding, InfoPage's 0.95 with the hedged line.
- [x] **S3.4 The ball rows' noise.** Adopted: the three ball rows are in the
  noise table, measured on the pipeline bench with a ball painted on a known
  arc, so they are compared like every other row and the accuracy page says
  how far they move.
  - **The bench.** `pipelineBall.ts` paints a ball on each of the 42 drawn
    serves. It sits in the tossing hand (between the index and pinky) until
    the capture's own release, flies a parabola under gravity to the racket
    head at the capture's contact, and leaves the racket at 40 m/s. On the
    six fixture serves its apex is 3.1 to 3.5 m and it falls 0.50 to 0.95 m
    to contact, as the published serves do. It is drawn through the same lens
    as the figure (`phoneProjection`, which `filmMocap` now shares, its
    output unchanged: `kneeView` still reads worst 3.1).
  - **Two reads of every serve.** The app reads the clip as shipped, its own
    ball pass included (`--ball`). The truth is the same engine on the
    capture's exact body, given the ball's exact centre in each frame through
    the app's own tracker: the same window, the same line above the
    shoulders, the same gravity off the player's height and the same floor on
    the fit's confidence, levelled with the frames. Each serve was read
    twice, the second time half a frame later in the motion (`--lead
    1.0167`), so the two runs are two takes of one serve
    (`docs/summit/bench/ball.json`, `ball-later.json`, and the figures).
  - **Found.** Both reads followed the ball on every serve both measured (34
    and 35), and the truth's contact came off the ball on all of them. The
    app's error against the truth, and its spread between the two takes:

    | Reading | Bias | Spread, run 1 | Spread, run 2 | Take to take | Band rule |
    |---|---|---|---|---|---|
    | Toss peak height | +0.087, +0.085 | 0.0103 | 0.0118 | 0.0094 | 0.07 |
    | Fall to contact (m) | +0.001, +0.019 | 0.088 | 0.090 | 0.086 | 0.35 |
    | Ball contact height | +0.066, +0.053 | 0.045 | 0.042 | 0.044 | 0.48 |

    The take-to-take spread is near the error's, so the error is mostly the
    take: where the frames fall on the toss and the hit. The truth's own read
    of the exact ball moves 0.0029, 0.045 m and 0.025 between the takes for
    the same reason.
  - **The change.** `CARD_NOISE_SD` gains each row at the larger of its
    error's spread and its take-to-take spread: toss peak height 0.012, the
    fall to contact 0.09 m, the ball's contact height 0.045. All three pass
    the band rule by more than half, so none is hedged. Every graded row now
    has a measured noise.
    - The usual, the bests, the serve links, the baskets and a session's
      spread now compare the ball rows, and take the camera's part out of
      them, which before took nothing out.
    - The accuracy page lists them with the rest (1.2% of your height, 9.0 cm
      and 4.5%, each keeping its grade 99 times in 100). The "Graded, but not
      yet tested for accuracy" section is gone, and "How I know" says how the
      ball was checked.
  - **What it does not cover.**
    - A painted ball is sharper than a real one and flies over a plain
      court, so these figures are a floor, as the rest are.
    - The app reads the toss's peak 0.085 of a body height above the truth on
      both runs, the ball at contact 0.05 to 0.07 above, and the release 0.044
      above. A bias the same on every serve moves a grade, not a comparison,
      and is not chased here.
    - One placement, the guide's, at 30 fps.
  - **Found on the way: the drawn figure moves some body rows further than
    the table.** Between the two takes, contact ahead moves 10.9 (the table
    says 4.43, band rule 1.34) and arm extension 12.0 (1.35), on 26 and 31
    serves; drop depth 0.048 against 0.0174 on the 11 serves that showed it.
    The table models MediaPipe's error on the capture; a drawn figure read
    off pixels is a harder read for it. Measured, not acted on here.
  - **Tests.** `bandNoise.test.ts` re-derives the three figures from the two
    saved runs and holds the table between them and 15% over; every graded
    row has a noise. `accuracy.test.ts` shows the ball rows measured and
    nothing saying they weren't. The usual's "no noise, no usual" check uses a
    row the table does not name, since no graded row is left without one.
  - **SCORING_VERSION stays 8.** No single serve's grade moves; what moves is
    what a basket, a usual or a best calls a change. It lands at the same
    break as the rest of the wave.
  - **Looked at:** the accuracy page lists 17 rows with the ball's three
    among them, and no console errors on the load.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 379.31 kB (379.24), 129.17 kB gzip
    (129.16). The split stylesheets are 19.54 kB gzip together, unchanged,
    InfoPage's 0.95 with its new line. App.tsx is 1198 lines.
- [x] **S3.5 Three known faults closed.** The brief's three are closed, and
  S0.3's two more turned out to be the picture, measured and left (below):
  - the blur gate flips between recordings on a re-encoded copy;
  - the Rola serve is refused for a still wrist (blur 1).
  - **H46, the load timed two ways.** Adopted: every comparison of serves
    compares load ratio only between serves timed alike.
    - **Measured first.** On the rig with no drop, legs bent to 150 to 165
      degrees, 240 takes a cell at 30 and 60 fps, load ratio reads 38.6 to
      41.1 timed from the hips' lowest or the knees' deepest, and 24.5 to 26.7
      timed from the arms' trophy. The hips and knees are one moment, the
      bottom of the bend, within 2.5 points. So there are two clocks, the legs
      and the arms (`LoadClock`), and the row carries its own.
    - **The baskets** (`consistency.ts`) leave the row out of a basket timed
      two ways. On 100 still baskets of six a cell, before, the row showed
      moved on 9 and 13 mixed baskets at 155 degrees (30 and 60 fps) and 13
      and 21 at 160. Now 7 to 27 of 40 baskets are timed two ways and none is
      told the time from trophy to contact moves. The KNOWN check that held
      the rate at 8 is now the proof: no basket compares across clocks.
    - **The usual** was the same fault, unseen. 2,000 histories of 24 serves
      over 6 trips a cell, each with one serve read against it, drawn from
      those takes. Serves told something false, of 2,000, with load ratio's
      share:

      | Knees | fps | Before | After |
      |---|---|---|---|
      | 150 | 30 | 70 (19) | 70 (19) |
      | 150 | 60 | 110 (53) | 104 (46) |
      | 155 | 30 | 107 (51) | 75 (19) |
      | 155 | 60 | 107 (65) | 77 (35) |
      | 160 | 30 | 57 (8) | 60 (11) |
      | 160 | 60 | 28 (11) | 23 (6) |
      | 165 | 30 | 31 (8) | 23 (0) |
      | 165 | 60 | 9 (7) | 2 (0) |

      The stated rate is 100 of 2,000. Three cells were over it and now one
      is, at 104: at 150 degrees, where one take of 211 is timed from the
      arms. What is left there is the legs' own moment on a shallow bend: a
      long tail, the 95th percentile at 46 to 48 against a median of 39 and
      the 99th at 50 to 53. That is not the clock. Measured and left.
    - **One rule everywhere** (`oneClock`, `cardNoise.ts`): a set of serves
      keeps the commoner clock, the newest winning a tie. The usual is built
      on it and a serve on the other clock is not read against it; a best is
      set only against a serve on its clock; the bests, the serve links and
      the drill check (which says it could not read the row) take the same
      rule. `baseline.test.ts`, `bests.test.ts` and `consistency.test.ts` each
      fail without it.
  - **The speed pass off the wall clock.** Adopted: it is bounded by its
    frames, a quarter of a second of the file's own, and only cancelling
    stops it. Before, it gave up after five seconds of wall clock and said
    nothing, so one serve could get a speed on a quiet phone and none on a
    busy one, the fault M6.1 took out of the refine.
    - `speedPass.test.ts`: with every timer firing at once, the old pass said
      nothing; the new one reads the speed a quiet phone reads.
    - **Read-repeat under load** (`LOAD=1`), three runs each, the old pass
      (the side worktree) and the new: Saque_con_pelota and 0SAQUE read the
      same both ways, 83 and 82, the same fix, the same frame times, and the
      body points in the same order run for run. The speed pass answers "no
      toss" on every run: on these clips it stops before reading a frame, so
      they never reach a clock. `read-repeat.mjs` now prints the pass's own
      answer beside the speed, and holds both. No real clip in the set
      reaches the frames, so the test above is the proof.
  - **The right refusal for a slow file.** Adopted: a file under 26.8 frames
    a second (`SLOWEST_BRIDGED_FPS`), the rate below which two missed samples
    cannot be filled in, is refused for its frame rate.
    - **Measured first,** 120 takes a rate of the six Bath serves on the app's
      read, clean and with the two samples at contact lost:

      | File | Clean | Two lost at contact |
      |---|---|---|
      | 12 fps | 58 read, 42 too blurry, 20 clip ends | 56 read, 30 clip ends, 30 too blurry, 4 too short |
      | 15 fps | 69 read, 42 too blurry, 7 clip ends, 2 too short | 76 read, 28 too blurry, 12 clip ends, 4 too short |
      | 24 fps | 120 read | 71 read, 38 clip ends, 11 too short |
      | 25 fps | 120 read | 87 read, 25 clip ends, 8 too short |
      | 30 fps | 120 read | 120 read |

      None of those refusals was the reason, and none of their fixes (more
      light, a longer clip, filming on) is the one that works.
    - **The change.** A new refusal, `frame_rate`: "Your video has too few
      frames a second", with "The swing lasts about a fifth of a second. At 25
      frames a second or fewer, I miss too much of it to follow." and "Set the
      camera to 30 frames a second or more, or film in slow motion." It shows
      the few-frames picture. On a file that slow, too few swing samples or
      too much blur is filed as the frame rate (`rejectionFor`), and so is a
      lost swing on a clip that runs on at least 0.7 s past the toss, which a
      real serve's contact always does (`lostToTheRate`). A file whose rate
      is not known is never called slow. A report refused for its rate keeps
      that reason when it is graded again.
    - **After,** 60 takes a rate: every refusal at 12, 15, 24 and 25 fps,
      clean or with two samples lost, names the frame rate (`frameRate.test.ts`).
      A 24 fps clip cut half a second before contact still says the clip ends
      before the racket reaches the ball. A 30 fps take with two samples lost
      still reads.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 380.22 kB (379.31), 129.54 kB gzip
    (129.17): the new refusal's words and the clock rule. The split
    stylesheets are 19.54 kB gzip together, unchanged.
  - **S0.3's two, measured and not changed.** Both turned out to be the
    picture, not the read.
    - **The Rola serve is refused rightly.** It is no longer refused for a
      still wrist. Since S3.2 kept the racket hand at contact, the wrist
      travels 0.32 of a body height from the drop to contact, four times the
      0.08 the still-wrist rule asks for. It is refused at blur 0.83, over the
      0.75 line. The read finds the left hand on its own, and Rola serves
      left-handed.
      - Looked at, frame by frame, from 125.85 to 126.45 s: the camera is
        across the net, and through the drop the racket arm is behind the
        head and a smear.
      - MediaPipe puts both wrists on the tossing arm for two frames (125.93
        and 125.96 s), then jumps a tenth of the frame's width a frame to
        catch the racket arm on its way up. The drop the read finds, 125.82
        s, is still the trophy.
      - Grading it would grade a drop nobody saw, so the refusal stands.
    - **The blur gate does not flip on one file.** Each file read twice, on
      a fresh page each time, gave the same blur both times, the same
      contact and the same count of swing samples. That held for the two
      originals (Saque 0.18, 0SAQUE 0.50) and for the nine re-encoded copies
      saved from the bench's runs (0.13 to 0.61).
      - What flipped at S0.3 were two recordings. The bench re-encodes each
        copy in real time, so every run's "control" is a new file.
      - Between the six copies of one serve, the blur reading moves 0.13.
        Darker, further, smaller and later are different pictures.
      - On the rig, under MediaPipe's fitted error, the six Bath serves read
        0.19 to 0.23 typically and 0.41 at worst over 1,440 takes (guide and
        back fence, 30 and 60 fps), moving 0.05 to 0.08 between takes. The
        line sits more than five of those above any clean take.
      - The two that crossed it were copies of 320 by 240 clips. On the
        bench's second run, 0SAQUE's copies read 0.41 to 0.72, close under
        the line, and Saque's late copy, 0.97 on the first, read 0.53. The
        line is not moved, because lowering it would grade swings nobody can
        see.
    - `triage.test.ts` now holds the rig's worst clean take under 0.5 over
      72 takes (0.31 on this read), so a change that lets the camera's noise
      reach the line fails.
    - **The gate** passed whole again. The entry chunk is unchanged at
      380.22 kB, 129.54 kB gzip: only a test and the ledger moved.
- [x] **S3.6 The filming guide and the framing check agree.** Adopted: the
  check's floor moves from 0.30 of the picture to 0.22, just under where the
  guide puts the player, so nobody who stands where the guide says is told
  to move closer.
  - **Measured first.** The six Bath serves filmed by the virtual phone
    (`filmMocap`, 30 fps), nose to ankle at the middle frame:

    | Distance | From the side | From behind | Frames with the whole body in |
    |---|---|---|---|
    | 3.5 m | 0.33 | 0.34 | 93.9% |
    | 4 m | 0.29 | 0.29 to 0.30 | 97.2% |
    | 4.5 m | 0.26 | 0.26 to 0.27 | 98.5% |
    | 5 m | 0.23 | 0.24 | 100% |
    | 5.5 m | 0.21 | 0.21 to 0.22 | 100% |
    | 6 m | 0.19 | 0.20 | 100% |

    At 0.30 the check told every player at the guide's four to five metres
    to move closer.
  - **Which number moved.** The guide's distance stays, because it is what
    keeps the whole serve in the picture, the racket hand at contact
    included: closer, frames with a point out of the picture rise from 1.5%
    at 4.5 m to 6.1% at 3.5 m. So the check moved, to 0.22: a player past
    about five and a third metres is told, and one where the guide put them
    is not.
  - **The floor was never measured.** `framingIssues.ts` says so of both its
    lines. The height share is now the exception, set by the guide.
  - **Tests.**
    - `guideFraming.test.ts`, new: no serve of the six is told to move closer
      from the side or from behind at 4, 4.5 or 5 m; all six are at 6 and 7
      m.
    - `axes.test.ts`: the loosest framing argument now reads the upright
      frame the guide films, 4.6 m wide at the floor, inside the singles
      court.
    - `ball.test.ts`: the farthest legal player is 0.23 of the picture, from
      0.32.
  - **Found on the way: the ball's shortest track at the far end.** A track
    of five samples was held to 80% kept at 1 px of noise and 50% at 2 px,
    on a player 0.32 of the picture, closer than the guide puts anyone.
    Measured where players really stand:

    | Player's share of the picture | Kept at 1 px | Kept at 2 px | Error of the kept |
    |---|---|---|---|
    | 0.32, just inside the old floor | 87% | 54% | 0.6 and 1.2 cm |
    | 0.26, the guide's 4.5 m | 80% | 43% | 0.8 and 1.5 cm |
    | 0.23, just inside the new floor | 73% | 35% | 0.9 and 1.7 cm |

    The floor reads nothing, so no serve is read differently. What changed is
    which player the test holds: a dropped track leaves the toss unread for
    that serve, never read wrong. The lines are now 70% and 30%, at the far
    end, with the history in the test. Measured, not acted on here.
  - **SCORING_VERSION stays 8.** No reading moves. Fewer clips are told to
    move closer.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 380.22 kB, 129.54 kB gzip, and the split stylesheets 19.54 kB gzip together, all unchanged.
- [x] **S3.7 The order the body fires in.** Adopted: from the side, the
  report shows the legs and the arm on one line to contact, which went first,
  and the gap between them in tenths of a second. Nothing grades it.
  - **What a player saw before.** At an ordinary clip's rate, a sentence
    with no gap: "Your legs pushed up first and your arm followed". Only at
    60 fps and above, a timeline of four marks, the trunk among them drawn
    faint and said to be unchecked, and the hand. No player filming at 30
    fps saw an order with a gap.
  - **Measured first: the step the gap can be said in.** The six Bath serves
    from the guide's side, 60 takes each under MediaPipe's fitted noise,
    against the capture's own gap (`chainTruth`, 67 to 119 ms):

    | Read | Twentieths: the truth's | Twentieths: two takes alike | Tenths: the truth's | Tenths: two takes alike |
    |---|---|---|---|---|
    | 30 fps, its frames | 67% | 63% | 99% | 97% |
    | 60 fps, its frames | 68% | 71% | 100% | 100% |
    | 30 fps, even grid | 67% | 62% | 96% | 92% |

    In twentieths a second read of the same serve says another figure one
    time in three, so the gap is said in tenths and never finer
    (`GAP_STEP_MS`): less than a tenth, about a tenth, about two tenths, or more
    than a quarter of a second.
  - **The change.**
    - One section, "The order your body moved in", wherever the legs and
      the arm are read: from the side, from 20 fps, with the hips risen
      enough to time (`legLead`, as before). It replaces both the sentence
      and the 60 fps timeline.
    - Two marks, Legs and Arm, against contact. A bracket over the gap says
      "about 0.1 s"; a tie inside the call's own slack has no bracket.
    - The line says the gap in words: "Your legs pushed up first and your
      arm followed about a tenth of a second later, so your legs added speed
      to the racket." An arm first says by how far, then the one move. A tie
      says the camera cannot tell, with no gap.
    - Neither mark is coloured and no number on it is graded: a gap scales
      with tempo (92 ms on the rig's serve, 161 on a slow one) and no study
      gives a club player's target.
  - **What stays unshown, and why.**
    - The trunk's order: its peak is read from guessed depth, drifts tens of
      milliseconds between takes, and lands with or after the elbow's on the
      rig and the real serves alike. Shown, it would accuse good servers of
      the fault it names.
    - The shoulder to the elbow, for the same reason: the shoulder end is
      the trunk's.
    - The hand after the elbow: nothing can pose a hand that leads the elbow,
      on the rig or on real motion, so that half of the check has never been
      shown to catch anything.
    - `firingOrder` is still read and saved, data only.
  - **The glossary's** "Firing order" no longer names the hips and shoulders:
    "Whether your legs push up before your racket arm swings."
  - **Tests.** `legLead.test.ts` holds tenths at 93% of the truth and 88% of
    take pairs or better, and fails if twentieths ever hold 80% between
    takes (then tenths would be coarser than they need be). Each order's
    line carries its gap in words. `firingOrder.test.ts` draws the legs and
    the arm, the bracket, and no trunk, elbow or hand, at 30 and 60 fps.
    `wordsInChrome.test.ts` looked for the order’s term on the example at 60
    fps, whose stiff legs are never timed now, so it looks on a serve whose
    legs drive.
  - **Looked at:** the three orders on the demo report, at phone size and at laptop:
    `?demo=legsfirst`, `latelegs` and `legstie`, new dials in
    `sampleAnalysis.ts` whose hips rise enough to time (legs first by
    104 ms, arm first by 40, a tie at 7). Three faults found there and fixed:
    - "contact" was drawn black on the dark ground, because `.chart-axis`
      lives in Progress’s sheet and the report never loads it.
    - The whole figure borrowed the `.chart` family the same way, so it took
      a crosshair and a muted caption only after a visit to Progress. It now
      owns its rules in `depth.css`, and reads the same on a cold load and
      after Progress.
    - Two marks close together set their labels side by side, and a tie
      shares one, "Legs and arm", so no label says an order the call won’t.
    - The console is clean on a fresh load.
    - Found and left: `TossMap` on the report borrows `chart-svg` and
      `chart-readout` the same way. It is outside this item.
  - **SCORING_VERSION stays 8.** Nothing graded moves.
  - **The gate** passed whole.
  - **Budgets:** the entry chunk is 380.94 kB (380.22), 129.84 kB gzip
    (129.54), for the gap in words and the timeline’s labels. The split
    stylesheets are 19.58 kB gzip together (19.54), the figure’s own rules.
- **Wave 3 closed (2026-12-08).** The benches re-run on the wave's last
  commit, the tour re-shot for the screens it touched, and the release.
  - **The mocap bench, whole** (`npm run bench:mocap`): every moment and
    every reading prints as it did after S3.1. Only the score moves, up 1 to
    2 points at every placement and rate, from S3.3's rows that lose half
    their vote inside their targets:

    | Placement, 30 fps | After S3.1 | Close |
    |---|---|---|
    | The guide | 85, great on 24 of 40 | 86, great on 35 |
    | The far side | 85, great on 27 | 87, great on 40 |
    | Back fence | 83, great on 2 | 84, great on 10 |
    | Rear oblique left | 83, great on 0 | 84, great on 8 |
    | Rear oblique right | 83, great on 1 | 85, great on 22 |

    60 and 120 fps move the same way.
  - **The pipeline bench** from the guide's spot (`--fast`, the 42 drawn
    serves, `docs/summit/bench/pipeline-w3.json`):

    | | Start of the wave | After S3.2 | Close |
    |---|---|---|---|
    | Measured | 3 | 37 | 37 |
    | Contact's moment, error median and p90 | 50 and 77 ms | 9 and 26 ms | 11 and 26 ms |
    | Score under the truth's, mean | 8 | 10.6 | 12.3 (12.9 rms) |

    - The same five miss: 53 and 56 are refused as ending before the racket
      reaches the ball, 94 as too blurry, and 86 and 95, whose capture stops,
      aren't read as a swing.
    - The score's wider gap is S3.3's, which recorded it on the replay (13.0
      from 10.9): the 3D knee keeps its whole vote, 44 degrees straighter
      than the capture's (45.3 rms), and lands past its line.
    - The trophy still lands 166 ms late at the median, on the same 3D knee
      from the guide's spot, which S3.1 measured and left.
    - The racket wrist near contact is 0.125 of a body height on the app's
      frames (MediaPipe's 0.636), and the joints after the refine are as at
      S3.2.
  - **The real clips** (the tuning set), two reads each in one browser:
    Saque_con_pelota 83 and 0SAQUE 82, each with "Your arm stays
    straight in the racket drop" on both reads, 25 and 24 frames refined, and
    the same frame times every read. Blaz_Rola is refused as too blurry on
    both, as S3.5 measured and left, its speed missed for its frame rate.
    Each first read's body points match S3.3's exactly. A page's second
    read moves a moment by 3 ms at most, and its points are S3.5's second
    read's exactly (`a7d17f26`, `381d7e5b`): the same sequence in every
    fresh browser, as before this wave. No real clip reads worse.
  - **The tour,** set `s3`: `02-sample-report`, `06-report-fresh`, `07-report-reopened`,
    `07b-report-real`, `09-report-after-drill` and `32b-accuracy`, at both
    sizes, with no console errors.
    - Every phone report still holds its six first-screen parts, in 2.1 to
      2.4 screens, as at `s2`.
    - The accuracy page is 1,411 words, from 1,237, for S3.3's and S3.4's
      rows: 8.6 phone screens from 7.8. Its "Graded, but not yet tested"
      part is gone, because the three ball rows it listed are measured now.
  - **The release stopped once, at the first-time walk, and the walk was
    wrong.**
    - The walk reads the landing serve before the sharper tracker is on the
      phone: a first read. Since S3.3 that read names no fix: 79, "Keep serving
      like this", with "Check it again in full". The full read names the drop
      (83), and Today, which sets no goal for a serve with nothing to fix, said
      "Film again" where the walk looked for a step on court. Wave 2's copy of
      the clip reads the same, so the code moved it, not the re-encode.
    - **Measured first:** whether a first read is quieter than the full one,
      as the suite's old column suggested (the elbow at the drop 5.81 against
      22.6). It isn't. On the same eight cells, 120 takes each, with the hedge
      off so every take counts, MediaPipe alone through the app's read moves
      these rows as far as the full read does (the band rule, each row's
      worst cell):

      | Row | Full read, the control | First read |
      |---|---|---|
      | Arm extension | 2.90 | 2.86 |
      | Elbow at the drop | 2.17 | 2.22 |
      | Shoulder tilt | 1.59 | 1.60 |
      | Knee bend, 3D knees | 1.21 | 1.21 |

      The control reproduces S3.3's figures. The hedge is right on a first
      read, so it stays: measured, not adopted.
    - **The walk** now holds Today to the step the report earned: after a fix,
      the step on court, as before; after nothing to fix, "Film again", the
      step T1.8 chose and `firstFixToday.test.ts` holds.
    - **What it costs.** A first-time player's first read hedges as a full
      one does, so it names fewer fixes until the full read. The report says
      it was a quick check and offers the full one.
  - **The release:** `npm run release` passed every gate: the suite and its budgets,
    the manifest, the worker, offline, and the first-time walk's five screens.

## Wave 4: analytics that make a player want to improve

- [x] **S4.1 "Faster since you started."** Adopted: Progress sets the latest
  session against the first, by the `apart` rule the speed goal uses, and says
  it when the two ranges are clear of each other. A gate test now holds every
  speed on every screen that shows one to "about".
  - **What a player saw before.** The speed block compared only the latest
    session with the one before. On a gentle climb the two always overlap, so
    it said nothing. On the seeded season (six sessions, 75 to 85 mph) the
    block had no line on the climb at all; only the milestone stop said
    "Clearly faster than when you started, on Dec 5". The head "Since you
    started" carried the last-time line, which compares something else.
  - **Measured first,** on four simulated histories of five sessions, ±5%:

    | History | Last time vs the one before | First vs latest |
    |---|---|---|
    | Climbing, 1.5 m/s a session | silent | faster |
    | Flat, within 0.6 m/s | silent | silent |
    | Up, then back down | slower | silent |
    | Falling, 1.5 m/s a session | silent | slower |

    The climb and the fall were both silent on Progress. The milestone's
    waiting line said "Your speed still sits inside the range of your first
    session" on the fall, which was false.
  - **The change.**
    - `speedSinceStart` in `speedTrend.ts`: the first session with readings
      against the latest, said only when apart.
    - `sinceStartLine`: "Faster since you started: about 85 mph, likely 80
      to 91, up from about 75 mph, likely 70 to 80." A fall is said plainly,
      "Slower than when you started", as the last-time line says slower.
    - On Progress's speed block it sits under the fastest serve. The
      last-time line stays only when it compares another pair: with two
      sessions the two lines would be one claim twice.
    - Under "Since you started" the speed line is now the since-start one.
    - The milestone's waiting line, on a latest session clear below the
      first: "Not clearly faster than your first session yet."
  - **Tests.** `bareSpeed.test.ts` renders Today on a climbing history, the
    report live and the example, the court screen, Progress climbing and
    flat, and a finished practice set. It applies the tour's bare-speed rule
    to the words and to every aria-label: 7 screens, 17 speeds, 0 bare. With
    "about" taken off Today's fastest serve it fails ("typical score best
    136 km/h"), so it bites. The same file holds the climb (said, and no
    last-time claim between overlapping neighbours), the flat run (silent on
    the block and under the two bodies), two sessions (said once) and every
    speed line. `milestones.test.ts` holds the fall's waiting line.
  - **Looked at:** Progress on `?demo=history` at phone size and at laptop.
    The block reads fastest, since you started, then first against second.
    Nothing runs past the edge at 375 px, and the console is clean. The new
    line is a `progress-foot` like its neighbours: no control, no new style.
  - **SCORING_VERSION stays 8.** Nothing graded moves.
  - **Found, for S4.2.** The comparison runs over every serve type at once. A
    player steady at about 85 mph flat and about 69 mph kick gets a chart of
    85, 86, 69, 78 and 70, and the new line says "Slower than when you
    started", which is false. Each type alone is silent. S4.2 splits it by
    type before the wave ships.
  - **The gate** passed whole. `speedRow.test.ts` now expects two sessions'
    rise said once, as since you started, and `screenFlow.test.ts` lists
    `speedSinceStart` among the history readers R55 must cover.
  - **Budgets:** the entry chunk is 381.36 kB (380.94), 129.90 kB gzip
    (129.84), for the new comparison Today's module graph carries. The split
    stylesheets are unchanged at 19.58 kB gzip.
- [x] **S4.2 Each serve's type, told once and changed in one tap.** Adopted:
  every speed comparison now stays inside one serve type, Progress draws a
  speed chart for each type and sets the types side by side, and the court
  screen changes a fresh serve's type in one tap, as the report does.
  - **What was already true.** Each saved serve carries its own type, from
    the player's usual (`prefs.serveType`) unless changed. The fresh report's
    "Judged as" chips change it in one tap and remember it. Nothing infers
    it. Scores were already one type at a time (`buildProgress`), and the
    in-rate by type existed, folded under "More detail".
  - **Measured first,** on a flat server who takes up the kick (five
    sessions, about 85 mph flat and about 69 mph kick, each steady on its
    own):

    | | Before | After |
    |---|---|---|
    | The speed chart | one chart: 85, 86, 69, 78, 70 | flat 85, 86, 86; kick 69, 70, 70 |
    | Since you started (S4.1) | "Slower than when you started" | silent |
    | Kick first, then flat: the milestone | "Clearly faster" reached | not reached |

    Both claims were false: neither type moved. The speed goal's trips mixed
    types the same way.
  - **The change.**
    - `speedByTrip` takes a type. `speedTrend` and `speedSinceStart` follow
      the type with the most first-serve readings (`speedType`), the newest
      serve's on a tie. `speedByType` gives each type its bars and what
      moved, each said once.
    - The milestone counts a trip that clears its own type's first. The
      speed goal follows the type read most.
    - Progress's speed block: a chart per type with its since-start and
      last-time lines, headed "Flat serves" and "Kick serves" when both have
      two sessions. The caption says "by type"; each chart's label names its
      type for a screen reader.
    - "By serve type" on Progress, with two types or more: a table of each
      type's typical score (its latest session, on its own type's bands),
      how often it went in from the player's taps, and its typical speed
      with "about". One line under it says a kick's score is set against
      other kicks. The folded in-rate lines step aside when the table shows.
    - The court screen: "Judged as" with Flat, Kick and Slice, in the tag
      fold beside where it landed, the same words as the report. One tap
      re-scores the fresh serve in place and remembers the type. A reopened
      report has no frames to re-score, so it gets no row. The handler is
      the report's, moved out of the JSX into one function, so App.tsx went
      from 1198 lines to 1192.
  - **Checked and left: a type tap on the dev rig moves the score a point or
    two even when the type stays the same** (0 of 9 rig dials unchanged). The
    readings and keyframes are identical. The rig scores its first read with
    no confidence inputs, so its rows are never hedged, while the re-score
    passes them as a real read does. A real read and its re-score take the
    same inputs. Fixing the rig would move every sample report.
  - **Tests.** `serveTypes.test.ts`, on a mixed basket: a chart per type,
    named; no speed change said; the table's scores are each type's own,
    with in-rates and speeds with "about"; one type gets no table; kick then
    flat is no milestone; the court screen's row has the serve's type
    pressed beside the other two, and no row without frames.
    `speedTrend.test.ts` adds four checks on the split.
    `screenFlow.test.ts` lists `speedByType` and `typeSplit`.
  - **Looked at:** `?demo=types`, a new seed in which the last seven weeks
    alternate flat and kick, the kicks about a fifth slower. Progress at
    phone size and laptop, and the court screen's row, where one tap on
    Kick re-scored the serve (76 to 75), kept the court screen and stored
    kick for the next serve. Nothing runs past 375 px. The tour shoots both
    as `12c-progress-types` and `14c-glance-type` in set s4: 0 console
    errors. The court shot counts four labels under 27 px; they are the
    open fold's question labels, the new "Judged as" among them, as the fold
    had before.
  - **SCORING_VERSION stays 8.** Nothing graded moves.
  - **The gate** passed whole, after two catches by the copy lint: the
    line under the table first read "Each type is scored its own way, …
    not your flat serves" (passive, and a "not X" turn). It is now "I score
    each type its own way, so set a kick’s score against your other
    kicks." A title helper in Progress read as screen text to the scanner,
    so it lives in `typeSplit.ts`.
  - **Budgets:** the entry chunk is 382.14 kB (381.36), 130.28 kB gzip
    (129.90): the split by type rides in with `fastestServe`, which Today
    loads. The split stylesheets are unchanged at 19.58 kB gzip: the table
    borrows Progress's `.dtable`, the chips the court screen's own.
- [x] **S4.3 The milestone track.** Adopted: a phone's Today now carries the
  track in one line beside its stops, "Milestones: 2 of 4 reached; next:
  Typical serve 85", and both full tracks call the closest stop "Next".
  - **What was already true.** S1.3 built the track. Its stops are tests the
    app already runs: a fault's ladder passed, the 70 and 85 bands, second
    serves clearly more often in, clearly faster than the first session (by
    `apart`, inside one type since S4.2), and the steadiest session. It had
    its count and the closest stop's own line, and `milestones.test.ts`
    holds it on simulated histories. Progress drew it, and so did a laptop's
    Today, under the score ribbon in the right pane.
  - **Measured first.** A phone's Today had no track. The one line under the
    numbers names a milestone only when one moved: on the seeded season it
    says "Clearly faster than when you started", and nothing says the other
    three stops or which comes next. The full track is 140 px tall at 375 px
    on Progress, a sixth of the screen, and on Today it would push last
    week's recap and the serves down.
  - **The change.**
    - `trackSummary`: the count and the closest stop's name, "2 of 4
      reached; next: Typical serve 85"; the count alone once all are
      reached.
    - `MilestoneTrackView compact`, on Today at phone width only: the stops
      as 12 px dots, filled when reached and ringed in lime for the next,
      beside "Milestones:" and that line. The dots are hidden from a screen
      reader, which hears the line. A laptop keeps the full track in its
      right pane.
    - The full track's label under the stops is now "Next:" (it was
      "Closest:"), the word the phone's line uses.
  - **Numbers.** The compact track adds 66 px to a phone's Today, 0.08 of a
    screen, against 140 px for the full one: the page is 1,437 px with it
    and 1,371 px without at 375 × 812. The tour reads phone Today at 1.7
    screens and 104 words on the first screen, one lime action; the laptop's
    Today is unchanged at 1.4 screens.
  - **Tests.** `milestones.test.ts` adds the one-line summary, with and
    without a next stop (15 checks). `milestoneTrack.test.ts` (new) renders
    a phone's Today on a season of stored rig serves, five sessions climbing
    clear of the first. It says "Milestones: 1 of 3 reached; next: A fault
    fixed", draws one dot a stop, fills the reached ones and rings exactly
    one. Progress keeps every stop by name and says "Next:" with the closest
    stop's line. The laptop's right pane needs a screen width this renderer
    lacks, so the tour holds it. `sampleHistory()` draws its stills on a
    canvas, which the test runner lacks, so the test builds its own season.
  - **Looked at:** `?demo=history` at 375 × 812 and at 1280 × 800. The phone's
    dots read empty, next, reached, reached: the laptop's named stops in the
    same order (A fault fixed, Typical serve 85, Clearly faster, Steadiest
    session). The line wraps to two lines between 20 and 355 px, and nothing
    runs past the edge. The console is clean. Tour set s4 shoots `10-today`
    and `12-progress` at both sizes: 0 console errors.
  - **SCORING_VERSION stays 8.** Nothing graded moves.
  - **The gate** passed whole. The first run of the new render test counted
    the dots' list as a dot ("4 dots for 3 stops"); it now counts the list's
    items.
  - **Budgets:** the entry chunk is 382.69 kB (382.14), 130.21 kB gzip
    (130.14) by the budget test, for the one-line summary and the compact
    view Today loads. The dots' rules sit in `today.css`, inside the entry
    stylesheet; the split stylesheets are unchanged at 19.58 kB gzip.
- [x] **S4.4 First against second, out of the fold.** Adopted: Progress sets
  first serves against second in a table above "More detail", with each one's
  typical score, how often it went in from the player's taps, and its speed.
  Under it the gap is said as a fraction beside a pro's, as a fact.
  - **What a player saw before.** On the seeded season, where every fifth
    serve is tagged second, the speed block said "First serves about 82 mph,
    likely 76 to 87; second serves about 80 mph, likely 75 to 86." Each one's
    score and in-rate sat in the closed "More detail" fold, 3.4 screens down
    at 375 px, beside the second-serve tempo line. Nothing set the gap against
    a pro's.
  - **Measured first,** on three simulated baskets of six sessions, a flat
    first serve at about 85 mph in each:

    | Second serve | Before | After |
    |---|---|---|
    | Kick, a fifth slower | both speeds, no gap said | "about a fifth slower than your first", beside a pro's "about a sixth" |
    | Flat, as fast | both speeds | "Your two speeds overlap, so the gap between them is still unclear.", beside a pro's |
    | Flat, clearly faster | "Your second serve is the quicker one." | the same, beside a pro's |

  - **A pro's gap.** Tennis Abstract's top-10 averages put the ATP at about
    117 mph first against 96 second (18% slower) and the WTA at about 102
    against 84 (17%). The 2018 Australian Open's last eight give the same:
    men 115 against 94, women 98 against 81. So 17%, said "about a sixth":
    the copy lint keeps a percentage off the screen, so the player's own gap
    is said the same way, with the fractions the score breakdown already uses
    (`shareInWords`).
  - **The change.**
    - `firstSecond` (new, `firstSecond.ts`), shaped like `typeSplit`. For
      each number: its count, its usual type, the latest session's typical
      score on that type's bands, its in-rate from taps once there are five,
      and its speed over every session. The gap only when the two ranges are
      apart.
    - Progress: "First and second serves", after "By serve type", when both
      numbers are tagged. The columns are Typical score, In from your taps,
      and Speed, all sessions; each row names its type when the two differ.
      The tempo line (L5.8) moved with it.
    - The speed block's two-speed line is gone, so the speeds are said once.
      `speedByServeNumber` and `serveNumberSpeedLine` had no other reader, so
      they went with their checks; `firstSecond` keeps their rule.
    - The fold keeps what is left. With one number tagged, the per-number
      lines stay as before; with both, the type in-rates and the misses sit
      under "Where your serves land".
    - The type table's speed column now says "First-serve speed". Beside the
      new table, a kick hit only as a second serve read "Not read" there and
      "about 64 mph" here, with nothing to say why.
  - **Caught by looking.** The first draft scored each number by its average
    over the rubric era (`byServeNumber`), while the type table above it
    shows the latest session's typical score: flat 79 there, first serve 77
    here. Both now use the latest session's. The speeds keep different
    windows on purpose, and each header names its own. A session in the seed
    holds about one second serve, so the latest session would rarely have the
    two readings a speed needs.
  - **Tests.** `firstSecond.test.ts` (new, 7 checks), on stored rig serves:
    the kick basket's types, counts, scores (75 and 67, each the latest
    session's), in-rates (3 of 6 and 5 of 6) and a gap of a fifth, worded
    with no grade; overlap and a clearly faster second serve; no pair without
    second serves or taps, or with them refused; no in-rate from three taps;
    no gap line with no readings; 17% reads as a sixth; every line keeps the
    copy rules. Progress rendered with the kick basket puts the block above
    "More detail", with every speed beside "about" and the two speeds said
    once. The copy check caught the first wording ("about 20% slower …
    about 17% slower": a raw measurement on screen).
    `screenFlow.test.ts` lists `firstSecond` in place of
    `speedByServeNumber`.
  - **Looked at:** `?demo=seconds`, a new seed in which the season's tagged
    second serves are kicks, a fifth slower and mostly in, at 375 and 1280
    px. It reads first serve, 22 serves, flat, 79, 15 of 22, about 82 mph;
    second serve, 5 serves, kick, 77, 4 of 5, about 64 mph; "about a fifth
    slower". Nothing runs past 375 px, and the console is clean. Tour set s4
    adds `12d-progress-seconds` and re-shoots `12-progress` and
    `12c-progress-types`: 0 console errors. Phone Progress on the seeded
    season is 3.9 screens (3.6), the new table's 300 px less the fold's
    per-number lines.
  - **SCORING_VERSION stays 8.** Nothing graded moves.
  - **The gate** ran every test file, and only `render.test.ts` failed, on
    two checks written for the fold: "First serves: 4 marked" and the
    in-rate bars. They now find the table's rows and the first serve's
    in-rate cell ("4 of 6"). The rest of that check stands, including at most
    seven open sections. Re-run alone it passes 57 of 57; typecheck and lint
    are clean. The in-rate bars step aside when the table shows: the table
    carries both rates as text.
  - **Budgets:** the entry chunk is 382.30 kB (382.69), 130.13 kB gzip
    (130.21) by the budget test: the two retired helpers rode in it, and
    `firstSecond` loads with Progress. The split stylesheets are unchanged
    at 19.58 kB gzip; the table borrows `.dtable`.
- [x] **S4.5 Where the points go, over a session.** Adopted: "More on your
  typical serve" on Progress now splits the gap between the typical score and
  100 across the areas, over the latest session's serves, as bars that add
  up to it, then says what the plan's two fixes are worth across that session.
  - **What a player saw before.** The report's "What does 82 mean?" names
    the two areas missing the most points, and Progress's fold said "Fixing
    the first thing on your latest report would be worth about N points".
    Both read one serve. On a rig season whose newest serve held the toss up
    once, after four that dropped it, that serve alone named legs and swing.
    The toss, which cost the other four, went unnamed, and the toss fix was
    worth 0 on it, 3 or 4 on each of the others.
  - **The arithmetic.** On one serve the shares are exact: the overall is a
    weighted mean of the measured areas (`overallOf`), so each area's points
    lost (`pointsLost`) add up to 100 less it. Over a session, each area's
    points are the mean over its serves, so they add up to 100 less the
    session's mean. The typical score is the session's median, so the shares
    are scaled to its gap and rounded by largest remainder: the split is the
    session's, and the whole points add up to the number on the screen.
  - **The change.**
    - `sessionPoints` (new, `sessionPoints.ts`): the latest session of the
      shown type in the current rubric era, three serves or more. Each area's
      whole points, largest first; then the plan's first two fixes
      (`weekPlan`), each `scoreIfFixed` on every serve, averaged, and kept
      when worth a point or more. `wholeShares` does the rounding.
    - Progress's fold: "Where your 21 missing points go, over the 4 serves
      of your latest session." Grey bars, one an area, each against the
      whole gap, then "Across that session, fixing your tossing arm would be
      worth about 3 points." The one-serve line stays only where there is no
      session to split.
    - `PointsBars` borrows the in-rate bars' layout, with one new rule for
      its grey fill: points to win back, never a verdict, so not lime.
  - **Numbers.** On the rig season above: the session reads Legs 9, Toss 6,
    Swing 3, Contact 3, Timing 2, 23 points for a typical 77, and the
    tossing arm fix about 3, the leg push about 1. On the seeded season:
    Legs 7, Toss 7, Swing 3, Contact 2, Timing 2, the 21 points under a
    typical 79, and the tossing arm about 3.
  - **Tests.** `sessionPoints.test.ts` (new, 7 checks):
    - the shares add up to the gap, to the point, on three rig seasons;
    - on each serve the areas' points add up to 100 less its overall;
    - 500 random splits round to whole points that add up to the total,
      each within a point of its share;
    - the session keeps the toss the newest serve alone dropped, with the
      fix worth 2 points or more, and at most the plan's two fixes;
    - no split from two serves, and no fixes with no plan;
    - every line keeps the copy rules;
    - Progress shows both lines, each bar with its text version, and the
      one-serve line no longer said beside them.
  - **Looked at:** `?demo=history` with the fold open at 375 and 1280 px:
    the five bars and both lines, nothing past the edge, the console clean.
    Each count sits inside its row. Tour set s4 adds `12e-progress-points`,
    the fold opened, and re-shoots `12-progress`: 0 console errors, phone
    Progress still 3.9 screens with the fold shut.
  - **SCORING_VERSION stays 8.** Nothing graded moves: the split reads the
    scores the engine gave.
  - **The gate** ran every test file, and one check failed:
    `screenFlow.test.ts` found `sessionPoints(sessions…)` reading a whole
    history off R55's list. It is listed now; refused reports drop at its
    first filter. Re-run alone it passes 12 of 12.
  - **Budgets:** the entry chunk is 382.31 kB (382.30), 130.11 kB gzip
    (130.13) by the budget test; `sessionPoints` loads with Progress. The
    split stylesheets are unchanged at 19.58 kB gzip: the grey fill is one
    rule in `blocks.css`.
- [x] **S4.6 Placement from your taps.** Adopted: a serve tapped in can now
  say where in the box it went, wide, at the body or down the T, on the court
  screen and on the report. Progress draws those taps in a service box for
  each serve number and type, and says once that they are taps.
  - **What a player saw before.** "Where did it land?" took In, Long, Net
    and Wide, and nothing said where in the box a good serve went. A player
    working on hitting the T had no count of it anywhere, and Progress had
    no picture of where serves land.
  - **What the app can't see.** The camera films the server, not the
    bounce, so nothing here is read from the clip. Every count is a tap, the
    box's caption says "taps", and the block's foot line says it once: "The
    camera can’t see the bounce, so these are the spots you tapped."
  - **The change.**
    - `ServeTag.placement` (`db.ts`): wide, body or t, kept only beside an
      outcome of in. `withServeTag` drops it when the outcome changes to
      anything else, and `normaliseServeTag` drops a bad or stray one from a
      backup without losing the rest of the row.
    - The court screen and the report ask "Where in the box?" only once the
      serve is tapped in. Three chips, each pressed when chosen and taken
      back on a second tap, in the same style as the rows above them.
    - `landingSplit` (new, `landing.ts`): the tapped places by serve number
      and type. A refused report's tap counts nowhere, as its outcome
      doesn't. A group is drawn from five taps, the floor every in-rate
      keeps.
    - `ServiceBox` (`ProgressCharts.tsx`): the box from the server's end,
      three lanes with the T against the heavier centre line, each lane's
      count in figures and a grey wash that deepens with the count against
      the busiest lane. A text version names every count.
  - **Numbers.** The seeded season's first flat serves: 4 wide, 4 at the
    body, 7 down the T, over 15 taps. The first try washed each lane by its
    share of the whole, and 4 against 7 read as nearly the same grey;
    against the busiest lane the T stands out.
  - **Tests.** `landing.test.ts` (new, 6 checks):
    - the place is kept only beside in: a tap of long clears it, and taking
      in back takes it too;
    - a backup's door keeps a good tap and drops a bad one, without losing
      the rest of the row;
    - the split by serve number and type, each from its own taps, none from
      four taps, a refused serve, or a place beside a miss;
    - Progress draws a box for each, with a text version, and says once
      that they are taps;
    - the court screen asks where in the box only once the serve is tapped
      in, with the tapped place pressed;
    - every line keeps the copy rules.
  - **Looked at:** the court screen and a report at 375 px, tapping In and
    then a place: the row appears only after In, and the console is clean.
    Progress at 375 and 1280 px with the seeded taps: the box's three
    counts, nothing past the edge. Tour set s4 adds `14d-glance-box` (1.5
    screens on a phone, 0 console errors) and re-shoots `12-progress` and
    `12d-progress-seconds`: phone Progress is 4.2 screens (3.9) with the new
    block. On court, the new question is one more small overline like the
    three above it (5 under 27 px, 4 before).
  - **SCORING_VERSION stays 8.** Nothing graded moves.
  - **The gate** ran every test file and passed.
  - **Budgets:** the entry chunk is 382.68 kB (382.31), 130.25 kB gzip
    (130.11) by the budget test: the place on a tag and its row on the court
    screen load with it. The split stylesheets are 19.72 kB gzip (19.58), the
    box's rules in Progress's sheet, 0.28 kB under the 20 kB cap. App.tsx
    is 1196 lines.
- [x] **S4.7 Film for speed.** Adopted: set to Speed, the court screen's
  framing check now moves the player to the speed placement. It says to move
  the phone further back from the guide's distance, and to turn it towards
  the net when the player stands in the middle of the picture or on the
  net's side. It asks the camera for slow motion and says whether it came.
  The diagram on the first-time card and in the filming guide draws the
  speed placement.
  - **What a player saw before.** The Speed switch (C4) turned off "move
    closer" and asked for the phone on its side, and one line under the
    picture gave the placement in words. A player who stood where the guide
    puts the phone, four to five metres away and centred, was told "Film
    from here". The camera was asked for 60 frames a second either way.
  - **Measured first**, on the simulated serves (`serveSpeed.test.ts`'s
    phones, landscape, 60 fps): the guide's spot reads a speed on 0.22 of
    serves; six to seven metres with the phone aimed at the player, 0.42;
    the same distance looking a metre and a half past the player towards
    the net, 0.73; and looking the other way, with the player on the net's
    side, 0.07. So distance and side both matter, and the wrong side is
    worse than the middle. At 120 fps every spot from five and a half
    metres reads about four in five.
  - **Which way is the net.** Nothing in the picture is known but the
    player. Standing ready, the Bath players face the sideline, so the face
    and feet named the net's side on 8 and 22 of 60 shots. The shoulders and
    hips of a side-on server point at the net, the front one away from the
    racket: with the racket hand known, that named it on all 168 virtual
    shots from 45 to 135 degrees round either side. Without a stored racket
    hand, or filmed nearly front-on, the side goes unjudged.
  - **The change.**
    - `placement.ts` holds the speed placement in numbers (`SPEED_SPOT`, six
      to seven metres, looking a metre and a half past) and its two limits,
      each set where the virtual phone puts the six Bath serves:
      `SPEED_MAX_HEIGHT_SHARE` 0.42 (at most 0.416 from the speed spot, at
      least 0.453 from four to four and a half metres), and
      `SPEED_MIN_SIDE_SHARE` 0.12 of the picture's width off centre (0.13 to
      0.22 from the speed spot, under 0.02 aimed at the player).
    - The judge (`framing/judge.ts`) reads how tall the player stands
      (`frameHeightShare`, now shared with "move closer") and where across
      the picture, and ranks two new calls after "turn the phone on its
      side": `speed-near`, "**Move the phone further back**, six to seven
      metres from you. From nearer, the ball is out of the picture too soon
      to time.", then `speed-side`, "**Turn the phone towards the net**, so
      you stand in the half of the picture away from it. The ball flies
      through the other half." Both only when filming for a speed.
    - The camera (`framing/camera.ts`) is asked for 120 frames a second
      when filming for a speed, as an ideal, and the open track is asked
      again when the switch changes. The line under the picture reads what
      the camera gave: "Your camera is filming in slow motion." from 100
      up, otherwise "For slow motion, film in your camera app and upload
      the clip."
    - `PlacementDiagram` draws the speed placement when set to Speed: the
      phone on its side, six to seven metres, aimed past the player, with
      the ball's half of the view marked. The first-time card and the
      filming guide pass the switch through.
    - The virtual phone (`mocapServe.ts`) gained `aim`, metres past the
      server towards the net, 0 by default, so the judge is tested where
      the ball is timed.
  - **Numbers.** Each of 1890 virtual shots, four to eight metres, aimed a
    metre behind the player to two and a half past, round 60 to 120
    degrees, is filmed twice by one phone: the body for the check, the
    ball for the speed. At 60 fps the guide's spot reads 13%; where the
    speed check says film, 74% (654 shots); at 120 fps, 83%. The check
    says film from none of the guide's shots and none with the player on
    the net's side, and neither new call moves a shot already at the speed
    placement.
  - **Tests.**
    - `serveSpeed.test.ts`: the check above, new; the speed placement's
      own check now films from `SPEED_SPOT` rather than its own numbers.
    - `judge.test.ts`, 4 new checks: too near only when filming for a
      speed; the middle or the net's side told to turn, and no side said
      without a way to know it; upright, then distance, then side; the side
      read off the shoulders and hips, flipped for a left-hander, and
      nothing read off shoulders pointing into the lens.
    - `camera.test.ts`, 2 new checks: slow motion asked as an ideal only
      for a speed; the lines by what the camera gave, through the editor.
  - **Looked at:** Chrome's fake camera at 375 and 1280 px, set to Speed:
    the first-time card draws the speed placement, the two lines sit under
    the picture (the fake camera gives 20 frames a second, so the line
    sends the player to the camera app), and switching to Swing takes them
    away. Every label in the diagram clear of the others after moving the
    distance; the console clean. Tour set s4 adds
    `04b-filming-guide-speed`: 2.1 screens on a phone, 0 console errors.
  - **What the rig can't prove.** The pose model's own left and right in a
    side view: on real footage it can swap them, and then the side call
    would point the wrong way. The live check's body is the virtual phone's,
    and the ball is handed over as a centre, as in every speed check here.
  - **SCORING_VERSION stays 8.** Nothing graded moves.
  - **The gate** ran every test file twice. The first run failed one
    check: `pictures.test.ts` pinned the diagram drawn bare on the
    first-time card and in the guide. It now pins the switch passed
    through, the speed drawing's spoken label and its "6 to 7 m". The
    second run passed, 2778 checks.
  - **Budgets:** the entry chunk is 382.74 kB (382.68), 130.29 kB gzip
    (130.25) by the budget test: the two lines under the picture and the
    framing judge's new rows load with it. The split stylesheets are
    unchanged at 19.72 kB gzip: the speed drawing reuses the guide's
    classes. App.tsx is 1196 lines.
- [x] **S4.8 How the ball leaves the racket.** Adopted: a serve with a speed
  now says how the ball left the racket. The report draws the angle under
  everything measured, says it as one of four plain bands with its range,
  and says once why it stays out of the score. Progress says "Your kicks
  leave the racket higher than your flats" under the types table, only when
  the two types' ranges sit apart.
  - **What a player saw before.** A speed with its range, and nothing about
    the angle. The speed fit already held the ball's motion across the
    picture, down it and towards the lens; only the speed was read off it.
  - **Measured first**, on the simulated serves (`serveSpeed.test.ts`'s
    phones, from the speed placement, 60, 120 and 240 fps, the phone turned
    off level from minus eight to eight degrees and leaning eight towards or
    away from the court, launches from twelve degrees down to three up).
    Read straight off the fit against the picture's own down, a turned phone
    puts its whole turn into the angle. Down read from the toss's fall
    instead: the range held the true angle on 95.6%, and the misses were the
    leaning phones. A phone leaning towards the court tips every upright
    line away from the picture's middle, the toss's fall with it, so the
    toss's down was off by a median 3.6 of its own standard errors. Solving
    down at the toss's own place for each lean (`downAt`) took it to 99.0%,
    and flooring how far the toss's down is trusted at half a degree to
    99.8%.
  - **The change.**
    - `serveSpeed.ts`: the toss fit gains its fall across the picture
      (`TossPath.fall`, a curve in x of its own, so a turned phone shows as
      a tipped fall), and a reading gains `launch`: degrees above level and
      the range it sits in. The range is taken as the speed's is, across the
      fit's two-sigma ellipsoid and the three focal lengths, and also across
      the fall's two standard errors (`FALL_FLOOR` 0.5°) and a lean of
      `PITCH_ALLOWANCE` ten degrees either way, which the picture can't
      see. Wider than `MAX_LAUNCH_SPREAD` eight degrees either side, no
      angle is said.
    - `launch.ts` says it in words, with no figure: "rising", "about
      level", "below level", "well below level", as "It left the racket
      below level. Likely between well below level and about level." and
      "A flat serve leaves lower than a kick, so I leave this out of your
      score." `launchByType` sets each type's median angle and range side by
      side and returns a pair only when `apart` says so, the rule every speed
      comparison keeps, with `MIN_SPEED_SERVES` readings each.
    - `LaunchPicture` draws it: from the contact point, a dashed level line,
      the range as a shaded wedge and the best figure as a line, at their
      true angles. Muted inks, no lime: a reading, not a grade.
    - The report's full read gains "Off the racket" after the speed; Progress
      gains the line under the types table.
    - The door (`db.ts`) drops a damaged angle, out of order, not a number or
      wider than ninety degrees, and keeps the speed and its path.
    - The demo seasons carry a flat's launch and a kick's, apart (`DEMO_LAUNCH`);
      the types and seconds demos give their kicks the kick's.
  - **Numbers** (`serveSpeed.test.ts`, the done-when): 593 speeds from the
    turned and leaning phones, 560 carry an angle; the range holds the true
    angle on 99.8%; the best figure is off by a median 0.8°, 95th 4.0°, and
    0.2° from a level phone; the typical range is ±4.4°. From one phone
    turned three degrees and leaning five, kicks launched at four degrees up
    read 0.6° to 7.5° (17 serves) and flats at six down −8.7° to −1.8° (14):
    apart. On phones upright to the court, the toss reads a turn to a
    median 0.12°, 95th 0.87°, on 90 of 90 tosses.
  - **Tests.**
    - `serveSpeed.test.ts`, 3 new checks: the coverage above across turns
      and leans; a kick and a flat from one propped phone read apart; the
      toss reads the turn.
    - `launch.test.ts`, 5 new checks: four bands, no figure and no grade,
      every line through the editor; types compared only when apart, a
      refused report counted nowhere; the door; the report's block and its
      spoken picture with no status colour; Progress's line, and none when
      the ranges overlap.
    - `screenFlow.test.ts`: `launchByType` reads a whole history, so it is
      on R55's list.
  - **Looked at:** the report's fold opened at 375 and 1280 px, the block
    first as `speed-why` with its lines run together, then as `block` with
    the report's 14 px between them; Progress with flats and kicks. Console
    clean, nothing past the edge. Tour set s4 adds `07c-report-launch` and
    re-shoots `12-progress`, `12c-progress-types` and
    `12d-progress-seconds`: 0 console errors.
  - **What the rig can't prove.** A real ball's spin bends its flight a
    little across a short track, and a real toss drifts in the wind; the
    simulated ones carry drag but no spin. The landing serve has no speed (no
    toss found), so the sample report shows no angle.
  - **SCORING_VERSION stays 8.** Nothing graded moves.
  - **The gate** ran every test file, and one check failed: the toss
    reading the turn, whose bounds were written before it was measured. It
    asked for 80 tosses and a median of half a degree, and read 72 at 0.65°,
    because it mixed in leaning phones, whose fall tips away from the
    picture's middle by design (`downAt` solves for it). Measured on
    upright phones, 90 of 90 at a median of 0.12°, 95th 0.87°, worst 1.55°,
    and bounded at 95% of tosses, 0.25° and 1.5°. Re-run alone,
    `serveSpeed.test.ts` passes 13 of 13. The other 2785 checks passed.
  - **Budgets:** the entry chunk is 383.05 kB (382.74), 130.36 kB gzip
    (130.29) by the budget test: the door's check on a stored angle loads
    with it. The split stylesheets are unchanged at 19.72 kB gzip: the block
    is the report's own `block` and the picture draws in tokens. App.tsx is
    1196 lines.

- **Wave 4 closed (2026-12-08).** The benches re-run on the wave's last
  commit (`16f7417b`), the tour re-shot for the screens it touched, and the
  release.
  - **The mocap bench, whole** (`npm run bench:mocap`) prints line for line
    as at Wave 3's close, all 226 lines. The wave graded nothing new, and the
    virtual phone's `aim` (S4.7) is zero unless a check sets it.
  - **The pipeline bench** from the guide's spot (`--fast`, the 42 drawn
    serves, `docs/summit/bench/pipeline-w4.json`):

    | | Wave 3's close | Wave 4's close |
    |---|---|---|
    | Measured | 37 | 37 |
    | Contact's moment, error median and p90 | 9 and 26 ms | 9 and 26 ms |
    | The trophy's moment, error median and p90 | 166 and 200 ms | 166 and 200 ms |
    | Score under the truth's, mean | 12.3 | 12.2 |

    - Both closes' files are counted here the same way, each measured serve's
      moment against the truth's. Wave 3's close said 11 ms for contact,
      counted another way.
    - The same five miss: 53 and 56 end before the racket reaches the ball,
      94 is too blurry, and 86 and 95 aren't read as a swing.
    - Set against Wave 3's file, serve by serve (`--summarise --against`),
      the readings move by take-to-take noise. The largest moves are the
      drop's depth (0.0088 against a stated noise of 0.0174, on 23 serves)
      and the hand under the elbow (0.67 against 5.87); the band rule's
      column is 0.09 at most.
  - **The real clips,** two reads each in one browser: Saque_con_pelota 83
    and 0SAQUE 82, each with "Your arm stays straight in the racket drop".
    Blaz_Rola is refused as too blurry. All twelve fingerprints, the frame
    times and the body points of both reads of each clip, are Wave 3's
    close's exactly. None of the three reads a speed (no toss found twice,
    the frame rate once), so none carries a launch angle.
  - **The tour,** set `s4`, re-shot on the last commit at both sizes with no
    console errors: `04b-filming-guide-speed`, `07-report-reopened`,
    `07c-report-launch`, `10-today`, `12-progress`, `12c-progress-types`,
    `12d-progress-seconds`, `12e-progress-points`, `14-glance`,
    `14c-glance-type` and `14d-glance-box`.
    - At most one lime action on any screen.
    - The reopened report holds its six first-screen parts in 2.1 phone
      screens, as at `s3`.
    - `07c` is scrolled to the launch block, as `09b` is to the six moments,
      so its first screen holds only that.
    - The court screen has no line under 27 px. With its tag fold open
      (`14c`, `14d`), the fold's question labels count 4 and 5 under 27
      px, as at S4.2 and S4.6.
  - **The release:** `npm run release` passed every gate: the suite and its
    budgets (2786 checks), the manifest, the worker, offline, and the
    first-time walk's five screens.

## Wave 5: what sits underneath

- [x] **S5.1 A quicker read after hands-free filming.** Measured, not
  adopted: the scan still reads the whole clip. Any shorter scan moves the
  swing's read, because the pose engine carries what it saw during the scan
  into the swing.
  - **The idea.** Hands-free filming already sees each serve while it
    records: a hand goes up, then both come down. Handing those times on
    with the clip would let the scan look only near them.
  - **Measured first:** the whole clip, three runs, the median, with
    `read-repeat.mjs`'s new stage times.

    | Clip | Length | Whole read | Scan | The read |
    |---|---|---|---|---|
    | Saque_con_pelota | 18 s | 54.7 s | 22.9 s | 83, "Your arm stays straight in the racket drop" |
    | 0SAQUE | 48 s | 51.7 s | 32.9 s | 82 |
    | Blaz_Rola | 140 s | 190.5 s | 148.0 s | refused as too blurry, 72 under it, 8 serves |

    On Saque, tracking took 11.2 s and measuring 17.4 s.
  - **What the viewfinder counts.** Replayed the way it reads while
    recording, one pose every 350 ms over the whole frame:
    - Saque counted serves at 2.10, 5.95, 10.85 and 16.10 s, where the scan
      finds 2.08, 6.08, 11.00 and 16.25;
    - 0SAQUE counted seven, and Blaz_Rola 17.
  - **Offline, on the scan's saved readings:**
    - The windows around the counted serves hold 65 of the 72 first-pass
      readings on Saque, 103 of 193 on 0SAQUE and 78 of 420 on Blaz_Rola.
    - 0SAQUE's slow-motion serve at 9.58 s is lost near the serves. It
      clears the whole clip's bar by 0.001, and a two-second hold with the
      hand up lifts the resting height the bar is set from.
    - A guard that reads the whole clip whenever the near search finds a
      serve the counted times don't pair with: 89 one-serve searches stood
      and 6 fell back.
  - **In the browser, near against whole, one session:**
    - Saque: scan 16.4 s against 17.5 s, the same read point for point.
    - 0SAQUE: 80 near against 82 whole, 5 serves found against 6, from the
      same frame times.
    - Blaz_Rola: near read another serve, 74 against 72, with a scan of
      77.8 s against 153.7 s.
    - 0SAQUE as a basket of four counted serves (32.2, 36.4, 40.95 and
      46.2 s), with the guard passing all four: scan 12.5 s against 37.7 s,
      but 80 against 82 on all three runs of each. Contact sat at 46.354 s
      against 46.329 s.
  - **Why the read moves.** In video mode the engine keeps where it last
    found the body and smooths across frames, so the swing's points depend
    on what the scan read before it. Three different scans before the same
    swing gave three different first frames.
  - **Tried and not adopted: a fresh start before the swing.** Rebuilding
    the engine's graph (`setOptions({})`, 23 to 45 ms) before the fine
    pass made the swing's first frames the same whatever came before. It
    moved Saque from 83 to 79 and left 0SAQUE flipping between 80 and 81,
    where it held 82. That fails the read's bar.
  - **What stays.** `read-repeat.mjs` now prints each run's serve as "X of
    Y", its scan, tracking and measuring times, and the runs' medians, and
    says whether the serve was the same in every run. The near search is
    left out of the tree; nothing in the app changes, and SCORING_VERSION
    stays 8.
  - **What it found.** The same serve can read a point or two apart
    depending on what the engine read before it. A read that doesn't hang on
    its history, without moving the benches, is its own piece of work.
- [x] **S5.2 The court path, end to end, on a fake camera.** Adopted, with a
  fix it found. The court path holds on a fake camera, from the framing check
  to the set's count. On the way the walk found the app leaving itself during
  the second hands-free serve, and `backStack.ts` no longer does that.
  - **The camera** (`scripts/fake-camera.mjs`).
    - The model serve is drawn in a page by the app's own figure: 640×360 at
      30 frames a second, 3 s standing ready, the serve, then 1.5 s holding
      the finish.
    - That is 179 frames, a 6.0 s loop and a 62 MB `.y4m`, written from Node
      and played by Chrome as its camera (`--use-file-for-fake-video-capture`).
    - Each frame carries its number in eight squares in the corner. The walk
      reads where the loop is, and presses "Start hands-free" so the countdown
      runs out with the player standing ready 2 s before the serve, as a
      player would.
  - **The walk** (`node scripts/fake-camera.mjs court`, about 100 s on the dev
    server) behaves as a phone on a fence would:
    1. The framing check calls the drawn serve clear: "Film from here. I can
       see all of you, from a good angle."
    2. Hands-free counts down and records, and the serve stops it.
    3. The court screen scores it.
    4. A set of first serves starts from the court screen's fold.
    5. The camera starts itself for the next serve once the figure stands
       ready, and the court screen scores that one.
    6. Tapped In, the set says "1 in of 1".

    Nothing reaches the console.
  - **What it found: the app left itself.** The walk's first runs all stopped
    on the same thing. The set's serve recorded, and as the serve stopped the
    recording, the page went to `about:blank`, the entry before the app's
    first. Logging every history call showed why:
    - "Film another serve" closes the court screen's layer and opens the
      camera's in one tap. The close calls `history.back()`, and the open
      pushes an entry before that back lands.
    - Chrome aims a back when it is called, so it stepped over the new entry
      to the app's first. The stack ignored that `popstate` as its own, and
      counted one entry more than the browser held.
    - The next layer the app closed itself was the camera, when the serve
      stopped the recording. Its back left the app.
    - "Film it again" on a refused read does the same. The first serve
      escaped only because a third of a second passed between its close and
      the next push.
    - Opening the camera from Today by hand, the set ran through. With
      `--memory-pressure-off` the page still left, so Chrome discarding the
      tab wasn't the cause.
    - On a phone, in a tab opened from a link or a search, the second
      hands-free serve would have taken the player back to that page.
  - **The fix.**
    - The stack now moves the browser one step at a time. While one of its own
      backs is landing, what a layer owes waits; a close and an open cancel
      out, and the rest goes once the back lands.
    - `backStack.test.ts` adds a second fake history, one that lands a back
      later, aimed when it was called, as Chrome does. Its four checks are the
      court path's close-and-open, three rounds of glance, camera and read,
      two closes in one tick, and a layer opened and closed before its push.
      The old stack fails all four; the five checks on the synchronous fake
      still pass.
    - Walked again with the fix: the set's serve read 69, and the set counted
      it.
  - **Measured: the drawn serve reads about two times in three, live.**
    - Of the eleven first recordings timed to stand ready, the read took
      seven, and it took both set serves the walk reached.
    - The refusals: "That doesn't look like a serve" twice, "The clip ends
      before the racket reaches the ball" once, and "That clip is too short
      to read" once.
    - One recording, kept (`KEEP_CLIPS=1`), is a 5.4 s MP4. It holds the loop
      from frame 30 round to frame 11, the whole serve, with about one frame
      in five missing: the encoder and the pose model share a busy machine.
    - The app scored that file 70. `read-repeat` read the same file as "I
      couldn't see your racket hand". The drawn figure, compressed and
      thinned, sits at the edge of what the engine reads.
    - So the walk films again when a read refuses, as a player would, up to
      four recordings, and says how many each read took.
    - The landing's real serve as the camera (`CAMERA=landing`) read 73. The
      framing check calls its stance leaning ("Straighten up, and check the
      phone is level") and never clear, so the next serve never starts itself.
      The drawn serve stays the camera.
  - **The soak** (`node scripts/fake-camera.mjs soak`) films a whole practice
    for 30 minutes of wall clock.
    - The app stopped it by itself at 20 minutes (`MAX_PRACTICE_SECONDS`) and
      opened the practice's own screen.
    - Chrome recorded MP4, so the file is `practice/recording` as written:
      `patchDuration` rewrites only WebM. It is 54 MB, and it shows 20.00
      minutes for 20.00 filmed, the same length as playing it to the end.
    - Checked every minute after the stop, it was still on the device 656 s
      later.
    - The heap, collected and read once a minute while recording, went from
      11.2 MB to at most 12.1 MB over 19 minutes: flat.
    - The first 30-minute run found no file when it first looked, ten minutes
      after the stop. Watched minute by minute, the second run kept it, as a
      3-minute run did. Not reproduced. This disk has 3% free, where Chrome
      evicts what a site hasn't been granted to keep; that is a guess, unproven.
  - **What it can't prove.**
    - A drawn figure isn't a player, and Chrome on a desk isn't a phone. The
      phone's hardware encoder, its camera's own frame timing, its voice and
      its wake lock aren't here.
    - Only Chrome's back was watched. A browser whose back lands at once is
      the first fake's case, and the stack still passes it.
    - The walk isn't in the release. It needs the dev server, since the model
      serve is drawn from the app's source, and it runs for minutes. It is a
      script to run, like the benches.
- [x] **S5.3 Code that can carry the next round.** Adopted: the report's
  props have a host of their own, App.tsx is capped by a test, the four
  untested parts render in one, and what nothing used is gone.
  - **What it was.**
    - `App.tsx` was 1196 lines, 140 of them passing 51 props to `Report`,
      beside two memos and a kept-clip effect only the report read.
    - `FramingCheck`, `PosePlayer`, `TrackPlayer` and `StoragePanel` were
      imported by no test.
    - The brief counted nine exports used nowhere.
  - **ReportHost** (`screens/ReportHost.tsx`) takes what App holds, grouped
    as App holds it: the report on screen, the live one, the history, the
    lookups, the reading, the saving, and the player's moves. Seven props.
    It works out the rest: the serve before and the best, the self-read, the
    moment, the tags, the toss map, the coach page, the live-only moves, the
    kept clips (`useKeptClips`, the effect that was App's) and the fixture
    flag.
    - The example report comes from the same chunk, so `run`'s early fetch
      still fetches the report.
    - App.tsx is 1002 lines. The rest of the way under 1000 is the error
      screen, which several tests read where it is; it stays.
  - **The cap.** `analysisRun.test.ts` holds App under 1050 lines. It also
    holds the report's call to at most eight props, and checks that nothing
    the report alone reads is worked out in App again. `screenFlow.test.ts`
    reads ReportHost with App, so the views it sets are moves on the graph.
    The history it reads stays on R55's list.
  - **The parts, rendered** (`parts.test.ts`, seven checks):
    - `FramingCheck`: each of the six blocks says its reason and offers the
      camera app only where it helps. The first screen says nothing records
      yet, with "Start hands-free" on a phone and "Record the serve" at a
      desk. No recorder means no record button. The rules show on a first
      visit, and a drill being checked is named.
    - The blocked screen is `BlockedFilm`, a part of its own. The record
      button's words and the line under it are `recordLabel` and `filmFoot`
      (`lib/framing/filmLines.ts`), read in all seven states.
    - `PosePlayer` and `TrackPlayer` draw the clip or the body, the scrubber,
      play and every moment. The studio's tools show only when asked for.
    - `StoragePanel` says the export for none, one and 23 serves. What the
      file holds is said before the button.
  - **What nothing used, deleted.**
    - Six functions nothing called: `withDuration`, `refineEnginePaths`,
      `objectEnginePaths`, `clearPracticeLogs`, `deletePracticeSession` and
      `clearServeTags`.
    - Four re-exports nothing imported: `spatialVisibility` from triage,
      `readingPlan` from extract, `renderReportCard` from reportCard, and
      `MIN_SERVE_GAP` from the session plan.
    - Looking for those turned up three whole components nothing imported,
      each left behind when a redesign took its place away:
      - `ModelExposure`, an empty Progress's picture, replaced by its chart
        in S1.7;
      - `BodyBest`, a footnote Today dropped on 2026-11-06;
      - `PoseStill`, the report's old filmstrip.

      They went too, with `AthleteCanvas`'s `exposure` mode, which only
      `ModelExposure` used, and `.strip-placeholder`, which only `PoseStill`
      drew.
    - `deadExports.test.ts` keeps it so. Every exported declaration under
      `src` must be named somewhere besides its declaration (2183 read across
      684 files). Every file outside `src/dev` must be reached by its path
      from another; a file made to stand alone fails it.
  - **Looked at.** The report live (`?demo=live`), reopened (`?demo=report`)
    and the sample (`/sample`) render as before, with clean consoles. The
    viewfinder's markup is unchanged. It is driven live on a fake camera in
    S5.2.
  - **Budgets.** The entry chunk fell from 383.05 kB to 366.44 kB raw and
    from 130.36 kB to 124.70 kB gzip, by the budget test. The report's
    history helpers (`selfRead`, `momentOn`, `tossMapFor`, `bestPriorTo`,
    `guessServeNumber`) left it with ReportHost. The split stylesheets are
    19.71 kB gzip; the report's is now named for its host.
- [x] **S5.4 Sharing that says how it went.** Adopted: a share, save or
  export that throws or rejects now ends on the one failure line, "That
  didn’t work. Try again", on the button that tried it. The button is free to
  try again.
  - **What a player saw before.** A share that came back as failed already
    said so (S1.7). One that threw left the cycle on "working": the button
    stayed disabled on "Preparing…" until the screen closed, and nothing was
    said. The picture cards draw on a canvas, and the coach page loads its
    own chunk; either can throw before a share sheet opens. Every card's
    share went through that gap: the report's picture, its slow clip and its
    coach page, the basket card, and Progress's four.
  - **The change.** `useShareState.ts`: the cycle's run is `runShare`, which
    sets "working", awaits the share inside a `try`, and reads a throw or a
    rejection as `'failed'`. The hook keeps its 2.5 s "Saved" window around
    it. `ShareOutcome` names the four outcomes once.
  - **Tests.** `shareState.test.ts`, six checks:
    - a share that rejects, one that throws before it returns a promise, and
      one that rejects late each go "working", then "failed";
    - each of the four outcomes ends somewhere other than "working";
    - every share button runs through the cycle, and the only held one is the
      one mid-share;
    - the failure is one line on the button that tried, said to a screen
      reader, and the button no longer reads "Preparing".
  - **What it can't prove.** A share sheet that stays open forever leaves the
    button on "Preparing…" for as long as it stays open. That is the player
    choosing where to send it, so no clock cuts it short.

- **Wave 5 closed (2026-12-09).** The benches re-run on the wave's last
  commit (`5a95d1b2`), the tour re-shot for the screens it touched, and the
  release.
  - **The mocap bench, whole** (`npm run bench:mocap`) prints line for line
    as at Wave 4's close. The wave graded nothing new.
  - **The pipeline bench** from the guide's spot (`--fast`, the 42 drawn
    serves, `docs/summit/bench/pipeline-w5.json`):

    | | Wave 4's close | Wave 5's close |
    |---|---|---|
    | Measured | 37 | 36 |
    | Contact's moment, error median and p90 | 9 and 26 ms | 10 and 26 ms |
    | The trophy's moment, error median and p90 | 166 and 200 ms | 166 and 200 ms |
    | Score under the truth's, mean | 12.2 | 12.2 |

    - The one more miss is 52, refused in this run as ending before the
      racket reaches the ball. Read again five times since, alone three times
      and in its batch of six twice, it was measured every time at 70, its
      score at Wave 4. That is the run-to-run wobble S5.1 found: the engine
      carries what it read before into the next read. Nothing in Wave 5
      changed the read's path; S5.3 only took unused exports out of the
      engine's files.
    - Contact's median moves by a millisecond because 52 left the count.
    - The other five miss as at Wave 4: 53 and 56 end before the racket
      reaches the ball, 94 is too blurry, and 86 and 95 aren't read as a
      swing.
    - Every serve read at both closes scores the same, all 37 of them.
      Set against Wave 4's file, serve by serve (`--summarise --against`),
      every reading moves by 0.00 apart from the arm at the hit
      (`armExtension`) at 0.0024, and
      the band rule's column is 0.00.
  - **The real clips,** two reads each in one browser (`read-repeat.mjs`):
    - Saque_con_pelota 83 and 0SAQUE 82, each with "Your arm stays straight
      in the racket drop";
    - Blaz_Rola refused as too blurry, 72 under it.

    Each run's serve, frame times and body points match the same run in
    S5.1's measure on Wave 4's code, all twelve fingerprints. The whole
    reads ran slower on a busier machine (Saque's median 71.5 s against
    54.7 s), and the read doesn't depend on the clock.
  - **The tour,** set `s5`, re-shot on the last commit at both sizes, 36
    shots with no console errors. It covers the screens the wave's code
    sits under:
    - the report (`02-sample-report`, `06-report-fresh`, `07-report-reopened`,
      `07b-report-real`, `07c-report-launch`, `09-report-after-drill`,
      `09b-six-moments`), now drawn by `ReportHost`;
    - the camera (`03-camera-first-time`, `05-checking`), its lines now in
      `filmLines.ts`;
    - the sheets the back stack opens and closes (`08-lesson-sheet`,
      `11-session-sheet`, `11b-session-sheet-first`, `13-settings`,
      `13b-settings-new`) and `12b-progress-six`;
    - the share choice and what it makes (`24-share-choice`, `25-poster`,
      `26-coach-page`), whose buttons run S5.4's cycle.

    Every screen measured:
    - At most one lime action on any screen, and no text under the 14 px
      floor.
    - Every screen's first-screen controls match the last set to shoot it
      (`s2`, `s3` or `s4`), and so do its words, apart from two shots that
      caught something moving at another moment:
      - the camera on a phone caught the framing check in its first moments,
        "Stand where you will serve and hold still while I look." (62 words),
        where `s2` caught "Step into the shot…" (63);
      - the lesson sheet on a laptop caught its model serve at another moment
        (96 words against 101).

      Wave 5 changed no line a player reads: `docs/voice/COPY.md` only moved
      the viewfinder's lines to `filmLines.ts`.
    - Three screens run longer than at `s2`, all for Wave 4. The session
      sheet and Settings open over Today, which is 1.7 phone screens and 185
      words, as at `s4`. Progress grew with S4.4 to S4.6.
  - **The release:** `npm run release` passed every gate: the suite and its
    budgets (2805 checks), the manifest, the worker, offline, and the
    first-time walk's five screens.
  - **Budgets at the close:**
    - the entry chunk is 366.51 kB raw and 124.75 kB gzip, from 383.05 and
      130.36 at Wave 4's close;
    - the 13 split stylesheets are 19.71 kB gzip together;
    - App.tsx is 1002 lines.

## Wave 6: the close

- [x] **S6.1 The close.**

  Every bench re-run on Wave 5's last commit (`717a24e3`). Wave 6 changes
  no code a player runs, so these are Summit's end numbers.
  - **The mocap bench, whole** (`npm run bench:mocap`), prints line for line
    as at Wave 5's close, apart from its clock. Its knee table
    (`npm run bench:mocap -- --knee`): the nearer leg off the picture
    against the capture's, by the engine's own angle to the court:

    | Engine's angle to the court | Serves | Picture against the leg, median | p90 |
    |---|---|---|---|
    | 0–10° | 153 | 1.2° | 3.8° |
    | 10–20° | 160 | 2.6° | 5.2° |
    | 20–30° | 160 | 4.0° | 11.5° |
    | 80–90° | 167 | 60.5° | 69.6° |

    That is why S3.1 reads the knee off the picture only where the phone
    looks along the court (`front-back`, under 28.5°), and keeps the 3D knee
    from the guide's spot.
  - **The pipeline bench** from the guide's spot (`--fast`, the 42 drawn
    serves, `docs/summit/bench/pipeline-w6.json`):

    | | Wave 5's close | Summit's close |
    |---|---|---|
    | Measured | 36 | 37 |
    | Contact's moment, error median and p90 | 10 and 26 ms | 9 and 26 ms |
    | The trophy's moment, error median and p90 | 166 and 200 ms | 166 and 200 ms |
    | Score under the truth's, mean | 12.2 | 12.3 |
    | Racket wrist near contact, the app's frames | 0.123 | 0.128 |

    - 40 of the 42 serves read as at Wave 5, serve by serve.
    - 52 is measured at 70 again, as in all five reads since Wave 5's
      close.
    - 51 read 69, where every bench since Wave 3 read 72, with the same
      fix. Read again alone and in its batch of six, it is 72 both times,
      and the other five in the batch score as in this run. That is S5.1's
      run-to-run wobble, as 52 was at Wave 5.
    - The five misses are Wave 5's: 53 and 56 end before the racket
      reaches the ball, 94 is too blurry, and 86 and 95 aren't read as a
      swing.
    - From the guide's spot, at the load, MediaPipe's 3D knee reads 55.1
      degrees straighter than the truth and the picture's nearer leg 58.2:
      the knee bends towards the lens there.
  - **The real clips,** three reads each in one browser (`read-repeat.mjs`):
    - Saque_con_pelota 83 and 0SAQUE 82, each with "Your arm stays straight
      in the racket drop";
    - Blaz_Rola refused as too blurry, 72 under it.

    Saque and 0SAQUE match S5.1's measure on Wave 4's code run for run:
    the same serve, frame times and body points, in all six runs. So do
    Rola's first two reads.
    - Rola's third read went another way, once: its scan found 6 serves, not
      8, and read the last of them, still refused as too blurry, at 76 with
      "Your arm stays straight in the racket drop".
    - Read alone three times more, all three match S5.1's, run for run.
    - The odd read's scan was the slowest of Rola's six, 317 s against 197
      to 276. A frame the browser is slow to show is waited for 25 ms
      (`seekTo` in `extract.ts`), so a slow scan may read a frame
      before the one it asked for. That would fit, and wasn't proved.
  - **The tour,** set `s6`, every screen at both sizes on `717a24e3`: 111
    shots, 56 screens (55 on a phone; the studio is the laptop's), none
    failed.
    - Console errors on two screens only, both on purpose:
      - `29-crash` throws to show the crash screen. Its message is S0.1's,
        "Cannot read properties of undefined (reading 'filter')", now named
        in `<ReportHost>`, where S5.3 moved the report's render;
      - `31b-offline-screen` cuts the signal, so the lazy Progress screen
        can't load. That is the screen the shot is for.
    - At most one lime action on any screen, and no text under the 14 px
      floor.
    - No speed anywhere without "about": 0, from 10 at S0.1, five on Today
      at each size.
    - Every report holds its six parts on the first screen, at both sizes:
      `02`, `06`, `07`, `07b`, `09` and `22`.
  - **The ten questions,** every screen in `s6`, scored as S0.2 scored `s0`:
    from the shots and each shot's words in `log.json`, the phone first and
    the laptop pulling a score down only where it is clearly worse. An old
    screen keeps S0.2's score unless its shot changed, and a moved number
    shows S0.2's first. The 15 screens new since `s0` are marked.

    | Screen | Purpose | Action | Mine | Width | Words | Visuals | Taps | Act on it | Sounds like a coach | Looks finished |
    |---|---|---|---|---|---|---|---|---|---|---|
    | 01 Landing | 9 | 8 | 5 | 7 | 8 | 5 → **7** | 9 | 8 | 8 | 7 → **8** |
    | 02 Sample report | 9 | 7 → **8** | 6 | 8 | 8 | 8 | 9 | 9 | 8 | 7 → **8** |
    | 03 Camera’s first-time card | 9 | 8 | – | 6 | 9 | 7 | 9 | 8 | 8 | 7 |
    | 04 Filming guide | 9 | 8 | – | 8 | 8 | 8 | 7 | 8 | 8 | 7 |
    | 04b Filming guide, serve speed (new) | 9 | 8 | – | 8 | 8 | 8 | 7 | 8 | 8 | 7 |
    | 05 Checking a clip | 9 | 9 | 8 | 6 | 7 | 7 | 10 | – | 7 | 6 |
    | 06 Fresh report | 9 | 8 | 8 | 9 | 8 → **9** | 8 | 9 | 9 | 8 | 6 → **8** |
    | 07 Report, reopened | 9 | 8 | 8 | 9 | 8 → **9** | 8 | 9 | 9 | 8 | 6 → **8** |
    | 07b Report on real footage | 9 | 8 | 9 | 9 | 8 → **9** | 9 | 9 | 9 | 8 | 7 → **8** |
    | 07c Report, off the racket (new) | 8 | 8 | 8 | 5 | 8 | 7 | 9 | 6 | 8 | 6 |
    | 08 Lesson sheet | 8 | 7 | 6 | 5 → **8** | 9 | 4 → **9** | 8 | 9 | 8 | 4 → **8** |
    | 09 Report after a drill | 9 | 7 | 7 | 9 | 8 → **9** | 7 → **8** | 9 | 9 | 8 | 6 → **8** |
    | 09b Six moments (new) | 8 | 7 | 8 | 8 | 8 | 9 | 9 | 7 | 8 | 8 |
    | 10 Today | 8 | 9 | 7 → **8** | 7 → **8** | 8 | 6 → **7** | 9 | 8 | 7 → **8** | 7 → **8** |
    | 10b Today, after a first serve | 8 | 9 | 7 | 7 | 9 | 6 | 9 | 8 | 8 | 6 → **7** |
    | 10c Today, first serve filmed (new) | 9 | 8 | 8 | 8 | 8 | 7 | 9 | 9 | 8 | 7 |
    | 11 Today’s session sheet | 8 | 8 | 6 | 8 | 7 | 7 → **9** | 9 | 7 → **8** | 8 | 6 → **8** |
    | 11b Session sheet, first session (new) | 8 | 8 | 6 | 8 | 7 | 9 | 9 | 8 | 8 | 8 |
    | 12 Progress | 8 | 8 | 8 | 8 | 9 | 7 → **8** | 9 | 8 | 8 | 6 → **8** |
    | 12b Progress, six moments (new) | 8 | 7 | 8 | 9 | 8 | 9 | 9 | 7 | 8 | 8 |
    | 12c Progress, one serve in (new) | 8 | 8 | 7 | 6 | 8 | 6 | 9 | 8 | 8 | 6 |
    | 12c Progress, serve types (new) | 9 | 8 | 8 | 7 | 8 | 8 | 9 | 8 | 8 | 7 |
    | 12d Progress, second serves (new) | 8 | 8 | 8 | 8 | 9 | 8 | 9 | 8 | 8 | 8 |
    | 12e Progress, where the points go (new) | 8 | 7 | 8 | 9 | 8 | 8 | 9 | 8 | 8 | 8 |
    | 13 Settings | 8 | 9 | – | 8 | 8 | – | 9 | – | 8 | 8 |
    | 13b Settings, never chosen | 8 | 9 | – | 8 | 8 | – | 9 | – | 8 | 8 |
    | 14 Court screen | 8 | 8 | 6 | 8 | 7 → **8** | 5 | 10 | 7 → **8** | 8 | 7 → **8** |
    | 14b Court screen on real footage | 8 | 8 | 8 | 7 → **8** | 7 → **8** | 6 | 10 | 7 → **8** | 8 | 7 → **8** |
    | 14c Court, serve type fold (new) | 8 | 8 | 6 | 7 | 7 | 5 | 9 | 7 | 8 | 7 |
    | 14d Court, box fold (new) | 8 | 8 | 6 | 7 | 7 | 5 | 9 | 7 | 8 | 7 |
    | 15 Court, refused | 9 | 9 | – | 5 → **8** | 8 | 4 → **8** | 10 | 8 | 8 | 5 → **8** |
    | 15b Court, refused: not all in the picture | 9 | 9 | – | 8 | 8 | 7 | 10 | 9 | 8 | 6 → **7** |
    | 16 Court, strain | 8 | 8 | 6 | 8 | 8 | 5 | 10 | 7 → **8** | 8 | 6 → **7** |
    | 17 Court, a fault moving | 8 | 8 | 7 | 8 | 8 | 5 | 10 | 7 → **8** | 8 | 7 → **8** |
    | 18 Guided set | 8 | 8 | 6 | 8 | 8 | 5 → **8** | 10 | 8 → **9** | 8 | 7 → **8** |
    | 18b Guided set, a miss (new) | 8 | 8 | 6 | 8 | 8 | 8 | 10 | 9 | 8 | 8 |
    | 19 Guided set, passed | 7 | 8 | 6 | 8 | 7 | 5 → **7** | 9 | 8 | 8 | 6 → **7** |
    | 20 Practice video, checked | 7 | 8 | 5 | 6 | 7 | 6 | 7 | 5 | 7 | 5 |
    | 21 Practice video, before | 9 | 8 | – | 6 | 7 | 7 | 9 | 7 | 7 | 6 |
    | 22 Basket | 7 | 8 | 7 | 8 | 8 → **9** | 8 | 9 | 9 | 8 | 6 → **8** |
    | 23 Studio, reopened serve (laptop) | 9 | 8 | 9 | 9 | 8 → **9** | 8 | 9 | 9 | 8 | 6 → **8** |
    | 24 Share choice | 9 | 8 | – | 6 | 8 | 4 | 9 | – | 7 | 7 |
    | 25 Shared poster | 9 | – | 8 | – | 7 | 9 | – | – | 7 | 8 |
    | 26 Coach’s page | 6 → **8** | – | 6 → **7** | 5 | 5 → **7** | 6 | – | 3 → **7** | 4 → **7** | 3 → **6** |
    | 27 Upload refused | 9 | 9 | 6 | 8 | 8 | 4 → **8** | 9 | 8 | 8 | 6 → **8** |
    | 27b Upload refused, too short (new) | 9 | 9 | 6 | 8 | 8 | 8 | 9 | 8 | 8 | 8 |
    | 28 Clip on its side | 9 | 9 | – | 6 | 9 | 2 | 9 | 9 | 8 | 5 |
    | 29 Crash screen | 9 | 8 | – | 6 | 9 | – | 9 | 8 | 8 | 6 |
    | 30 Progress, nothing filmed | 9 | 9 | – | 8 | 8 | 3 → **7** | 9 | 8 | 8 | 6 → **7** |
    | 31 First download, offline | 8 → **7** | 8 | 5 | 7 | 7 | 5 → **7** | 9 | 5 → **7** | 7 → **8** | 7 |
    | 31b A part that needs a signal (new) | 9 | 9 | – | 6 | 8 | – | 9 | 8 | 8 | 6 |
    | 32a Plans | 9 | 7 | – | 7 | 8 | – | 9 | – | 8 | 7 |
    | 32b How sure I am | 7 | 9 | – | 7 | 4 | 3 | 9 | – | 5 | 5 |
    | 32c Privacy | 9 | 9 | – | 6 | 9 | – | 9 | – | 9 | 6 |
    | 32d Terms | 9 | 8 | – | 6 | 8 | – | 9 | – | 8 | 7 |
    | 32e Credits | 9 | 9 | – | 6 | 7 | – | 9 | – | 7 | 7 |
    | **Mean, the 41 screens of S0.2** | **8.4 → 8.4** | **8.2 → 8.3** | **6.8 → 6.9** | **7.2 → 7.4** | **7.8 → 8.0** | **6.0 → 6.9** | **9.1 → 9.1** | **7.8 → 8.2** | **7.7 → 7.8** | **6.3 → 7.2** |
    | **Mean, the 15 new screens** | **8.3** | **7.9** | **7.2** | **7.5** | **7.9** | **7.5** | **8.9** | **7.7** | **8.0** | **7.3** |
    | **Mean, all 56** | **8.4** | **8.2** | **7.0** | **7.4** | **8.0** | **7.1** | **9.0** | **8.0** | **7.8** | **7.3** |

    - **On S0.2's 41 screens, nine of the ten means rose and one held.**
      Taps held at 9.1: no screen got further away or closer.
      To two places:
      - Purpose 8.41 → 8.44, Action 8.23 → 8.26, Mine 6.80 → 6.88,
        Width 7.22 → 7.42, Words 7.76 → 8.00;
      - Visuals 6.00 → 6.91, Act on it 7.77 → 8.16, Sounds like a coach
        7.66 → 7.78, Looks finished 6.29 → 7.24.
    - **What moved most.**
      - **Visuals,** where a screen drew what it had only said: the lesson
        sheet's fault and fix on the model and each step's setup (08, 4 → 9),
        the session sheet's setups (11), the refusals' pictures (15, 27),
        the court screen's target and model cue (18, 19), the example season
        on an empty Progress (30), and the fix drawn on the landing serve
        (01).
      - **Looks finished,** where the report's first screen tightened to six
        parts (06, 07, 07b, 09, 22, 23 to 8), the lesson sheet filled the
        laptop (08, 4 → 8), and the court screen's type grew (14 to 19).
      - **26 Coach's page:** it names the player's fix, step and drill now,
        where S0.2 scored the page that said "Nothing stood out on this
        serve". Purpose 6 → 8, Act on it 3 → 7, Looks finished 3 → 6.
      - **31 First download, offline:** Purpose 8 → 7. The line that says
        there is no signal sits below the phone's first screen, where S0.1's
        "The download didn't finish" sat on it. The line itself is better:
        it says when the download can start (Act on it 5 → 7).
    - **The lowest on "Looks finished".**
      1. **28 Clip on its side (5):** no picture, and two-thirds of the
         phone empty.
      2. **20 Practice video, checked (5):** the cramped stack beside the
         score, and half the laptop empty.
      3. **32b How sure I am (5):** one card repeated over 8.6 phone
         screens, 1,385 words.
      4. Six screens at 6: 05 Checking, 07c on a laptop (the left column
         empty once the clip scrolls away), 12c after one serve (a lone dot
         and seven rows of "Not seen yet"), 21 Practice video before, 26 the
         coach's page (still the browser's own font), 29 and 31b (no
         picture, and half the laptop empty).

      Of S0.2's six lowest, the three an item reached rose: 26 (3 → 6), 08
      (4 → 8) and 15 (5 → 8). The other three, 28, 20 and 32b, had no item
      of their own and stay at 5.
  - **The measures,** filled in `PROMPT.md`'s "End" column:

    | Measure | Start | Aim | End |
    |---|---|---|---|
    | Mean of the ten questions, every screen | S0.2 | up on each | up on nine, Taps held at 9.1 |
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

    - **Drill steps.** The ladders hold 62 steps: S2.8 gave posture's three
      eyes steps to shoulder tilt's own, and the toss gained two first
      steps. Every one has a setup and its drawing. 31 are played on the
      model (11 of the toss, 7 from the racket drop, 10 at half pace, 3 with
      no stop). The other 31 are drawn only, each with its reason in
      `stepMotion.ts`:
      - 19 are whole serves the fault's own demo already plays: one thing to
        watch (10), aimed at a place on court (6), or points (3);
      - 12 aren't a serve the model can make: a throw (6), a ball on the
        racket (2), a sock (2), a bench (1) and a hop (1).
    - **Demos.** The 25 fixes are the 11 faults and the 14 misses with
      ladders of their own. 10 faults and 5 misses play a demo. Early
      shoulder rotation has none and says why (`NO_DEMO`), and so do the
      other 9 misses (`NO_MISS_DEMO`), each found by sweeping every dial of
      the model:
      - no dial reads it (3);
      - the dials that read it pose something else (2);
      - its band runs to the top of what can be measured (2);
      - the two bodies look alike from every camera the model has (2).
    - **The knee.** The brief's "side-on" is the player's: the phone behind
      or in front of a server, looking along the court, which the app files
      `front-back`. There S3.1 reads the knee off the picture. On the three
      drawn serves filed that way from behind, the error went from -22.2,
      -20.6 and -19.3 degrees to -8.1, -8.4 and -4.4: down, though not under
      5. From the guide's spot the picture's knee was measured and not
      adopted: better on one bench and worse on two. Neither knee is good
      there, as the pipeline bench above shows.
    - **The arm at contact.** S3.2's wrist guard and swing box keep the
      hand in view at contact. The racket wrist's worst error near contact
      is 0.128 of a body height on the app's frames, against MediaPipe's
      0.634, and the app measures 37 of 42 drawn serves, from 3 at Summit's
      start. The arm at the hit is still hedged on all 37 (S3.3), so it is
      never scored from these reads.
    - **Court lines under 27 px.** The court screen opens with none (14 to
      19). The fold under "Tell me how this serve went" holds 4 or 5 when
      open (14c, 14d): its chip labels and questions, which a player reads
      standing still.
    - **What the aims cost.**
      - **`App.tsx` is 1,002 lines, 3 over the aim.** S5.3 took it from
        1,198 by moving whole jobs out (the report's host, the viewfinder,
        the players and the storage panel) and stopped where the next move
        would split one job across two files. A test caps it at 1,050. It
        was not cut further to make the number.
      - **Taps held.** No item made a screen nearer or further, so its mean
        sits where S0.2 left it.
      - **The knee from the guide's spot was measured and not adopted,** and
        along the court it came down to -8 to -4 degrees, not under 5.
  - **The words.** `docs/voice/COPY.md` regenerated by the gate.
    `node scripts/copy-before-after.mjs 35bd4023 docs/summit/BEFORE-AFTER.md`
    wrote every line a player reads that changed since Summit's first
    commit: 137 lines went and 404 came, in 62 files. The script now takes
    the file to write, and leaves out the 236 lines that only moved to
    another file word for word, so the tables hold only words a player
    reads differently.
  - **For the owner,** in `docs/next/OWNER-STEPS.md`'s new Summit section,
    unranked: the court path on a phone; a practice and a look the next day;
    serves filmed from behind; a serve filmed from the side for speed; a
    coach's look at the setups and the played-or-drawn choices; and
    `BEFORE-AFTER.md`. "Where the score's bands start" now says 84 to 87,
    median 86, as S3.3 left `LAB_SERVES`.
  - **The release:** `npm run release` passed every gate: the suite and its
    budgets (2805 checks), the manifest, the worker, offline, and the
    first-time walk's five screens.
  - **Budgets at the close:**
    - the entry chunk is 366.51 kB raw and 124.75 kB gzip, 18.49 kB under
      the 385 kB budget (5.03 at Summit's start);
    - the 13 split stylesheets are 19.71 kB gzip together, of 20;
    - App.tsx is 1002 lines.
  - **Summit is closed.** Waves 0 to 6 are done.
