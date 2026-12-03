# Ready: a phone, real footage and a short wait, proved by machine

Written 2026-12-04 at 46f18c5a, after Voice closed. Item ids start with R.

**To start it:** read this file and `STATUS.md`, write `LEDGER.md` beside
this file from Part 3, and begin with Wave 0. Work through the items one by
one: one gated commit each, ticked in the ledger with what it turned out to
be and how it was proved.

---

## Part 1. What the owner asked

After Voice, the owner asked for the top five ways to improve the app. The
first answer mixed in their own steps: a real phone, their own serves, a
coach's read, the score's bands, switching on payments. They said:

> make the roadmap and opportunities purely autonomous actions you can build
> and own

So every item here is one I can build, measure and prove on this machine,
with what the repo already has. Nothing waits on the owner, and nothing
needs a person to test it.

The five areas, in order:
1. **The app on a phone,** tested here by a slowed-down stand-in, because
   nothing has run on a real one.
2. **A faster first read.** It's 45 s on a laptop, and a phone will be
   slower.
3. **Footage a real player films:** darker, further away, shakier and
   cropped, at odd frame rates. The engine has seen four clean clips.
4. **Safari and other browsers,** tested without Safari, by taking away each
   feature Safari lacks and proving the app still works.
5. **A report you can read on court.** It's 3 phone screens long since Voice.

---

## Part 2. What is true in the code today

Start here, so the work begins from facts rather than from a fresh search.

### 2a. Nothing has been timed as a phone would run it

- The first read was timed in Chrome on this laptop (Apex W6.9), on the
  dev server at 390 by 844, with `Saque_con_pelota` (18 s, two serves
  found). The report came up at **45 to 46 s**.
- Stage by stage it took:
  - the framing check, 6 to 8 s;
  - finding the serve, **21 to 24 s**;
  - tracking the body, 6 s;
  - the key positions, 3 s;
  - sharpening the swing, 3 s;
  - the ball and the racket, 4 s.
- W6.14 since made the first look for the serve 23 to 37% sparser. It
  hasn't been timed on a quiet machine.
- The landing was measured with the processor slowed four times and slow 4G
  (W6.10): LCP 1.7 to 1.9 s. No script does that for the read. The W6.10
  run was done by hand.
- The models are 35 MB (`public/models`), with 11 MB of ONNX runtime
  (`public/ort`) and 19 MB of wasm (`public/wasm`), behind "one stated
  download". Nobody has timed the download on a slow line, or the first
  read after it.

### 2b. Half the wait is seeking

- Each reading is taken by seeking a `<video>` and waiting for its frame
  (`src/lib/pose/extract.ts:261-322`). A seek restarts the decoder from the
  last keyframe. On the 18 s clip, 216 seeks cost 16 s of seeking and 13 s
  of reading (W6.9).
- **Tried and not kept** (W6.9): playing the clip through instead. At four
  times speed the scan took 4.6 s. But which frames a fast playback shows
  changes from run to run, and four runs found two, three or four serves.
  At normal speed it was no faster.
- **Not tried:** decoding the file in order with WebCodecs
  (`VideoDecoder`). It gives every frame, in order, the same every run, with
  no seeks. The app uses it nowhere (`grep VideoDecoder src` finds
  nothing). It needs the file's samples read out of its container. Players'
  files are MP4 or MOV, and the bench clips are WebM (`bench-data/clips/`).
- The scan finds 12 of the 13 serves marked by eye in the bench clips
  (W6.11), and calls 2 rally shots serves (W6.12).

### 2c. The swing refine runs on one thread on the test site

- `src/lib/pose/refineEngine.ts:50` gives ONNX runtime up to four threads
  only when the page is cross-origin isolated. Otherwise it gets one.
- The headers that isolate the page are written and switched off
  (`public/_headers:37-45`, M1.1): "on a loaded machine every isolated whole
  read abandoned the refine". Threads made each refine 1.7 times faster.
- GitHub Pages, where the test site lives, sends no custom headers at all.
  The app already has a service worker (`vite-plugin-pwa`,
  `vite.config.ts:274`). A service worker can add those two headers to the
  responses it serves, which isolates the page with no help from the host.

### 2d. The engine has read four real clips

- `bench-data/clips/` holds four licensed tennis clips, every one 640 by 480
  or smaller. Three are read, and the Sharapova clip is refused as not a
  serve (Apex A1.1).
- `scripts/real-probe.mjs` reads them with the app's own `analyzeServe`.
  `scripts/read-repeat.mjs` checks a clip reads the same twice (M6.1).
- Nothing tests what a club player's phone gives: a darker court, a player
  further off, a hand-held shake, feet or racket out of the picture, 25, 60
  or 240 fps, a clip turned on its side, heavy compression.
- The engine already degrades rather than refuses in places
  (`metricConfidence`, `DEPTH_COLLAPSED`, `SOFT_MEASUREMENT`,
  `scaleFromTorso`, and "Show me the numbers anyway" on the blur refusal).
  Nobody has measured which refusals a real phone's footage would hit.
- **Open from Apex:** side-on, one 3D knee reads 13 to 19 degrees
  straighter than the picture shows. The trophy and the knee bend stand on
  the 3D knee. Apex said settling it needs "the mocap bench and the retest
  bench run both ways". Both run here. The sharper footage it also asked
  for is the owner's, and this programme does without it.

### 2e. Safari has never opened the app

- Nothing has decoded in Safari's engine or in Firefox. WebKit for
  Playwright is a 200 MB download, and that's the owner's call.
- The app leans on browser features that differ across browsers. Counted in
  `src/` outside `dev/` and tests:
  - `MediaRecorder` (5 files);
  - `wakeLock` (3);
  - the private file system's `getDirectory` and `createWritable` (3);
  - `requestVideoFrameCallback` (2);
  - `OffscreenCanvas`, `speechSynthesis`, `vibrate`, `createImageBitmap`
    and `SharedArrayBuffer` (1 each).
- Some of these are guarded already. For example, `record.ts:93` says "A
  silent decoder is not a refusal", and `runDecisions.ts:65` handles a file
  that isn't a video before the decoder is asked. Nobody has listed which
  are guarded and which aren't, or run the app with each one missing.
- iPhone Safari clears a site's storage after seven days without a visit,
  unless the app is on the home screen. The manifest knows this
  (`vite.config.ts`, the `start_url` comment), and `src/lib/storage/protect.ts`
  asks for persistent storage. Nobody has checked what a Safari player is
  told before their history is at risk.

### 2f. The report is three phone screens

From tour set `v3` (`docs/elevate/gallery/v3/log.json`), at 390 by 844:

| Screen | Screens | Words | First-screen words |
|---|---|---|---|
| 02 Sample report | 2.7 | 314 | 141 |
| 06 Fresh report | 3.1 | 361 | 148 |
| 07 Report, reopened | 3.1 | 351 | 145 |
| 07b Report on real footage | 3.0 | 348 | 136 |
| 09 Report after a drill | 3.3 | 385 | 148 |
| 12 Progress | 3.0 | 333 | 106 |

Voice's six answers and the score's fold made the coaching usable, and
added 0.2 to 0.4 of a screen. On court a player reads the first screen and
puts the phone down.

### 2g. The entry chunk has 5 kB left

379.97 of 385 kB raw (`bundle.test.ts`). Anything Waves 1 to 3 add to the
first screen has to be paid for first.

---

## Part 3. The work

### The bar for proof

- **A stand-in is named as one,** in every ledger line, test name and
  STATUS sentence: "on the phone lane", never "on a phone"; "with
  `VideoDecoder` taken away", never "in Safari".
- **Faster means the same read.** A speed change is adopted only if
  `read-repeat` gives the same serves, the same moments and the same scores
  as before on every bench clip, or every difference is measured, explained
  and smaller than the clip's own retest noise.
- **More forgiving means honest.** A refusal becomes a read only where the
  footage bench shows that read holds. A read that doesn't hold stays
  refused, with the right reason.
- **Three runs, median,** for any time. This machine is loaded by other
  apps, so say when a run was noisy, and never adopt on one run.
- **A measured "not adopted" is a result,** as it has been since the lift.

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
- **Voice's copy rules** (`cueIssues`, `machineIssues`, the copy inventory
  in the gate), and Voice's six answers and five score answers. Wave 4
  moves them, and deletes none.
- **No new download and no new dependency.** No npm package, no browser
  download, no fetched footage. Everything runs on what the repo and this
  machine already have. If an item can't be done without one, it stops,
  says so in the ledger, and the item goes to `docs/next/OWNER-STEPS.md`.
- **Licensed clips stay out of the repo.** Variants the footage bench makes
  live in `bench-data/`, never in git.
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
- **Never run prettier.**

### What this programme leaves out

These stay in `docs/next/OWNER-STEPS.md`, and no item waits on them:
- a real phone;
- Safari's and Firefox's own engines (the 200 MB download);
- the owner's serves, or more licensed footage;
- a coach's read of the coaching;
- where the score's bands start;
- payments, a domain and hosting.

### The measures

Wave 0 fills the "Start" column, and Wave 5 fills the "End" column.

| Measure | Start | Aim |
|---|---|---|
| First report on the phone lane, 4 times slower (s) | R0.1 | half of Start |
| Finding the serve on the phone lane (s) | R0.1 | a quarter of Start |
| First report on this laptop (s) | 45 to 46 (W6.9) | under 25 |
| Serves found against marked times | 12 of 13 (W6.11) | 13 of 13, with no more rally shots |
| Footage bench: variants read | R0.2 | up, every one honest |
| Footage bench: refusals with the right reason | R0.2 | all |
| Footage bench: same first fix as the clean clip | R0.2 | up |
| Feature-missing runs that read, or say why not | R0.3 | all |
| Phone report screens (06, 07, 07b, 09) | 3.0 to 3.3 | 2.5 or fewer |
| Report's fix, feel, first step and action on the first phone screen | R0.5 | all four, on every report |
| Entry chunk headroom (kB raw) | 5.03 | 10 or more |

### Wave 0: measure, and make room

- **R0.1 The phone lane.** A script, `scripts/phone-lane.mjs`, runs the
  built app in Playwright's Chromium:
  - at 390 by 844, with touch;
  - with the processor slowed 4 and 6 times (`Emulation.setCPUThrottlingRate`);
  - on W6.10's slow 4G.

  It times the first-time path:
  - the landing (LCP);
  - the stated download;
  - picking the 18 s clip;
  - every stage of the read;
  - the report coming up;
  - the basket sweep finishing.

  It takes three runs and writes the median to `docs/ready/bench/`.
  *Done when* it runs from one command, and its first table is in the
  ledger.
- **R0.2 The footage bench.** A script, `scripts/footage-bench.mjs`, makes
  variants of each licensed clip in the browser, by drawing each frame to a
  canvas and recording it with `MediaRecorder`. No download is needed. The
  variants:
  - smaller in the picture, as if filmed from further off;
  - darker, and backlit;
  - grainy, and heavily compressed;
  - hand-held shake;
  - turned 90 degrees;
  - feet cut off, and the racket out of the top at contact;
  - 24, 25 and 60 fps;
  - slowed eight times, as a phone's slow motion plays back;
  - cut to 4 s, and run on to 2 minutes.

  For each variant it reads the clip with the app's own `analyzeServe` and
  records:
  - whether it read or was refused, and the reason;
  - how far the score moved from the clean clip's;
  - whether the first fix is the same;
  - how long it took.

  *Done when* the baseline is in the ledger, and the variants sit in
  `bench-data/variants/`, outside git.
- **R0.3 The browser list.** List every browser feature the read, the
  camera, the court screen and storage use. For each one, record what
  Safari and Firefox support, from MDN's compatibility tables, and whether
  the code checks for it first. Then a script, `scripts/without.mjs`, runs
  the first-time path and the court screen in Chromium once per feature,
  with that feature deleted before the page loads. *Done when* the list is
  in `docs/ready/BROWSERS.md`, with a pass or fail for each run.
- **R0.4 Room in the entry chunk.** Move what the first screen doesn't draw
  into the chunks that do (M0.4 did this before). *Done when*
  `bundle.test.ts` shows 10 kB or more of headroom.
- **R0.5 Score the start.** Fill the measures table's "Start" column. Also
  check H46's known engine items in `ROADMAP.md`: say which are still open,
  and add any that are to Wave 2.

### Wave 1: a faster first read

- **R1.1 Decode the file once, in order.** Use a small container reader of
  our own, for MP4, MOV and WebM, to give `VideoDecoder` the file's samples.
  Each reading then takes the decoded frame nearest its time. It's loaded
  only when a read starts. The seek path stays for browsers without
  `VideoDecoder` and for any file the reader can't parse. *Done when*:
  - `read-repeat` gives the same read on every bench clip and the landing
    serve, as the bar for proof says;
  - finding the serve is faster on the phone lane;
  - the seek path still passes its tests.
- **R1.2 The scan, on decoded frames.** With frames cheap, look at the clip
  more densely where it helps. *Done when* the scan finds at least W6.11's
  12 of 13 marked serves, calls no more rally shots than W6.12, and the
  time is recorded.
- **R1.3 Threads on the test site.** First find out why isolated reads
  abandoned the refine (M1.1), on the phone lane and on this laptop, and fix
  the cause. Then have the service worker add the two isolation headers to
  what it serves. *Done when* ten isolated reads on the phone lane finish
  every refine, faster than one thread. Otherwise it's left switched off,
  and the ledger says why.
- **R1.4 The first read's budget.** Set the phone lane's budget from Wave 1's
  result, and hold it with a slow-lane test, as `bundle.test.ts` holds the
  chunk.

### Wave 2: footage a real player films

- **R2.1 Refusals that should be reads.** For each variant R0.2 refuses:
  - if a softer read holds on the bench (score within the clip's retest
    noise, same first fix), read it with lower confidence, and say what to
    change next time;
  - if it doesn't hold, keep the refusal, and check that its reason names
    what is actually wrong.
- **R2.2 Every frame rate on its own clock.** The 24, 25 and 60 fps
  variants give the same moments and times as the clean clip, within a
  frame. This includes the "even grid" on clips of unknown rate. The slowed
  variant is either read as slow motion or refused with a reason. It is
  never timed as if it were real speed.
- **R2.3 Turned and cropped.** The turned, feet-cut and racket-cut variants
  read, or are refused for the right reason, with `scaleFromTorso` used
  wherever it applies.
- **R2.4 The side-on knee.** Run the mocap bench and the retest bench both
  ways: the knee from the picture when the camera is side-on, and from 3D.
  Adopt the picture only if both benches say it's better. Otherwise the
  ledger records it as measured and not adopted.
- **R2.5 What R0.5 found open,** one item each.

### Wave 3: Safari and other browsers, without them

- **R3.1 Every missing feature has a way round.** For each R0.3 run that
  failed, add a fallback, or a plain line saying what doesn't work on this
  browser and what still does. *Done when* every run in `without.mjs`
  reads the serve, or says why not in words a player understands, with no
  blank screen and no console error.
- **R3.2 What the camera records reads back.** For each format
  `MediaRecorder` gives (MP4 with H.264, and WebM), a file recorded in the
  app reads through the same path as a picked clip, on the phone lane.
- **R3.3 A Safari player's history.** Prove, with the clock moved in a test,
  what a player who hasn't installed the app is told, and when, before
  Safari's seven days could clear their serves. The backup is one tap from
  that line. *Done when* a test drives it and the tour shoots it.

### Wave 4: a report you can read on court

- **R4.1 The first phone screen does the job.** On every report, at 390 by
  844, the first screen shows:
  - the fix, by its miss;
  - the picture of it on the player's serve;
  - the feel;
  - the first step;
  - the one lime action.
- **R4.2 The rest, one tap away.** Voice's six answers and the score's five
  answers stay, folded under the step they belong to. The rendering tests
  still find every one. *Done when* phone reports are 2.5 screens or fewer
  in the tour.
- **R4.3 Progress and Today, the same check:** what to do next, on the first
  screen.

### Wave 5: the close

- **R5.1** Re-run the phone lane, the footage bench and `without.mjs`, and
  fill the "End" column. Re-shoot the tour as set `r5` and rescore every
  screen on the nine questions. Run `npm run release`, push, check the live
  site, and update `STATUS.md` and memory. Add anything only the owner can
  do to `OWNER-STEPS.md`.

### How to run it

- One item at a time, one gated commit each, ticked in `LEDGER.md` with what
  it turned out to be and the proof.
- Measure before changing. Every Wave 1 and 2 item starts from its R0 number
  and ends with a new one.
- When an aim and a rule in "What doesn't change" pull against each other,
  keep the rule, and say in the ledger what the aim cost.
- A wave closes with its benches re-run, the tour re-shot for the screens it
  touched, `npm run release`, a push, and a live check through Today.
