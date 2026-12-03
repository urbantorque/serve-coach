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
- [ ] **S0.2 A tenth question: "Looks finished".**
- [ ] **S0.3 The read's honest baseline.**
- [ ] **S0.4 Room to build.**

## Wave 1: a cleaner, clearer journey

- [ ] **S1.1 The report's first phone screen does its job.**
- [ ] **S1.2 One fix, laid out.**
- [ ] **S1.3 Progress starts with the ribbon.**
- [ ] **S1.4 Today says what moved.**
- [ ] **S1.5 The landing demonstrates.**
- [ ] **S1.6 The studio for every serve.**
- [ ] **S1.7 Every state designed.**
- [ ] **S1.8 Readable by everyone.**
- [ ] **S1.9 On court at 27 px.**

## Wave 2: coaching a player can see

- [ ] **S2.1 A setup for every drill step.**
- [ ] **S2.2 The ladder strip.**
- [ ] **S2.3 Drills shown moving.**
- [ ] **S2.4 Demos for the miss ladders.**
- [ ] **S2.5 The court check counts only what it can see.**
- [ ] **S2.6 Your serve in six moments.**
- [ ] **S2.7 Every fix gets a road.**
- [ ] **S2.8 Fewer words, one voice.**

## Wave 3: a more accurate, robust and reliable read

- [ ] **S3.1 The knee and the trophy off the picture, side-on.**
- [ ] **S3.2 The hand stays in the crop at contact.**
- [ ] **S3.3 The noise table on the read the app makes.**
- [ ] **S3.4 The ball rows' noise.**
- [ ] **S3.5 Three known faults closed.**
- [ ] **S3.6 The filming guide and the framing check agree.**
- [ ] **S3.7 The order the body fires in.**

## Wave 4: analytics that make a player want to improve

- [ ] **S4.1 "Faster since you started."**
- [ ] **S4.2 Each serve's type, told once and changed in one tap.**
- [ ] **S4.3 The milestone track.**
- [ ] **S4.4 First against second, out of the fold.**
- [ ] **S4.5 Where the points go, over a session.**
- [ ] **S4.6 Placement from your taps.**
- [ ] **S4.7 Film for speed.**
- [ ] **S4.8 How the ball leaves the racket.**

## Wave 5: what sits underneath

- [ ] **S5.1 A quicker read after hands-free filming.**
- [ ] **S5.2 The court path, end to end, on a fake camera.**
- [ ] **S5.3 Code that can carry the next round.**
- [ ] **S5.4 Sharing that says how it went.**

## Wave 6: the close

- [ ] **S6.1 The close.**
