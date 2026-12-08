# Every line a player can read

Written by `node scripts/copy-inventory.mjs` (Voice V0.1); the gate fails
when it is out of date. Lines are listed per file in source order, once
each. `{…}` is a value filled in when the line is shown.

2963 lines in 184 files.

| Where | Files | Lines |
|---|---|---|
| The report | 7 | 200 |
| Today | 1 | 38 |
| Progress | 1 | 82 |
| The court screen | 1 | 31 |
| Checking a serve | 1 | 25 |
| A practice video | 1 | 44 |
| Information pages | 1 | 126 |
| Shared components and sheets | 69 | 543 |
| Coaching and grading tables | 27 | 1124 |
| Other words from src/lib | 75 | 750 |

## The report

### src/screens/Report.tsx

- Your best
- Your last, {…}
- A month before, {…}
- A good score. Fix the warnings first.
- Watch your serve
- Your
- , set beside a model serve’s at the same moment.
- Your best so far scored
- How to read this:
- On the left, your serve to play, then it next to a good serve, paused where the problem shows. On the right, what to work on and how.
- On the left, your serve to play. On the right, what to work on and how.
- Got it
- Your serve at {…}{…}.
- , with the problem area marked
- {…} out of 100
- Serve speed
- about
- Likely
- to
- {…} out of 100.
- What does
- mean?
- A good serve scores about
- here, so
- is
- {…} points short of it
- 1 point short of it
- right on it
- past it
- Why not 100? That would mean every part of your serve at the exact middle of its range, which no real serve does.
- Most of the points you’re missing are in your
- and your
- Fix the first thing on this report and this serve would score about
- That’s {…}.
- The next step up is {…}: {…}.
- This is the top band. The work now is serving like this every time.
- Sample report
- Example report
- Share this serve
- Why it matters
- After this fix
- Then work on
- Your best serve so far is drawn in dashes, lined up at the moment you hit the ball.
- Your last serve is drawn in dashes, lined up at the moment you hit the ball.
- This video came with the app. It isn’t from your {…}.
- This video is saved on this {…}. It’s deleted with this report, or sooner if space runs short.
- An outline of the serve, moving as it was filmed.
- An outline of a simulated serve. Nobody filmed it.
- This video wasn’t saved on your {…}, so this is an outline of your body, moving as you filmed it.
- Your video never left your {…} and wasn’t saved, so this is an outline of your body, moving as you filmed it.
- Injury risk
- If it hurts, stop and see someone qualified.
- Skip the replay
- Play it again
- After {…}
- About the same as your last serve
- I changed how I score serves since your last one, so I can’t compare the two.
- Work on this next
- The feel
- Rough result: I only saw part of this serve. Film it again from the side to be sure.
- Everything here comes from that video, so treat it as a rough guess.
- A quick check.
- I checked your swing before the more accurate tracker finished downloading.
- Check it again in full
- What to do now
- , step {…} of {…}
- This is a sample.
- I read a real serve filmed by
- ), to show what you get back.
- This is an example.
- It comes from a simulated serve, so you can see what you get back.
- How you’ll know
- Your level
- I’ve put the fixes in order for a club player
- . Not you?
- A model serve to watch
- Showing serve
- of
- in this video.
- Stopping. I’ll compare the serves already scored.
- I’m scoring each serve in this clip to compare them, {…} of {…} done.
- Stop scoring the serves
- Stop
- More on this serve
- Compared with your usual serve
- . Usually:
- Watch your whole serve
- What you said about this serve
- How this serve went
- Which serve
- Where it landed
- Where in the box
- Everything I measured
- Off the racket
- Score your last {…} serves
- Score all {…} serves in this clip
- Your tosses, front to back
- Your tosses, side to side
- What I saw in this video
- {…}. Tap if I got your hand wrong
- Side view
- Front / back view
- Angled view
- Pinpoint stance
- Platform stance
- Judged as
- The video for this report wasn’t saved, so I can’t score it again. Your new level applies from your next video.
- At a glance
- Every area I scored
- The order your body moved in
- more
- after this one, worst first.
- Save as a test fixture
- Six clips clear the gate. Film them in this order; the first one matters most.
- Save as test fixture
- Saved
- Nothing left to fill in.
- {…} things left before it counts as ground truth.
- I read this from an openly licensed video of someone else’s serve. Nothing on this page is about yours.
- Built from a simulated serve. Nothing on this page was measured from a video.
- Measured on this {…}. Nothing was uploaded.
- I couldn’t keep this video on the {…}, so it won’t play here later.
- Measured on this {…}. Nothing was uploaded, and the video stays on this {…}.
- Measured on this {…}. Nothing was uploaded, and this video wasn’t kept.
- Measured on this {…}. Nothing was uploaded, and the video was never saved.
- Film your serve
- Start the drill
- Film another serve

### src/screens/report/DrillCard.tsx

- Now on step {…} of {…}: {…}.
- Step
- of
- Go back a step
- Feel:
- You’ll know it’s working:
- I can do this, move up a step
- Film serves to check it
- Why it matters
- When it’s right
- Every step to the goal
- Too hard?
- Watch for:
- For a step you film, you move up when
- serves show none of this fault.

### src/screens/report/DrilledLine.tsx

- {…}: now on step {…} of {…}, {…}.
- {…}, which you were drilling: {…}

### src/screens/report/Refused.tsx

- No score for this clip
- I measured this video, but the footage was too hard to see for me to trust the numbers.
- Show me the numbers anyway
- Film it again

### src/screens/report/ShareChoice.tsx

- A picture of this serve
- To send to a friend.
- Making your clip…
- A slow-motion clip
- It records as it plays, about ten seconds.
- An animated drawing of your swing, so your video stays private.
- Ready to send
- A page for my coach
- Part of Plus: every measurement, the plan, and what to look at.
- Every measurement, the plan, and what to look at.
- Nothing leaves your
- until you choose where it goes.

### src/screens/report/SideBySide.tsx

- Racket drop
- Done right
- You on {…}, without this fault
- when you had it right
- A good serve
- a good serve
- Your best
- Your best, {…}
- your best serve
- Your last
- Your last, {…}
- your last serve
- Your
- next to
- Look at
- Yours:
- . A good serve:
- Your {…}, from your own video
- Your {…}, as the tracked body
- The sample serve
- You, traced from your video
- {…}, at the {…}
- The other serve
- {…}: you {…}, {…} {…}
- Pause both serves
- Play both serves in real time
- Play both serves together
- Moment to compare
- Compare it with:
- Compare your serve with
- On target:
- Off target:

### src/screens/report/heldMoment.tsx

- Your serve, paused
- at the
- trophy
- racket drop
- Paused at contact
- Paused at the ready position
- Paused at the {…}

## Today

### src/screens/Home.tsx

- I couldn’t restore your serves from the copy on this {…}. Restore a backup file in Settings, or start fresh.
- Restore my serves
- Start fresh
- The backup didn’t save, and your serves are still here. Try again.
- Restore a backup
- Save a backup now
- Not now
- A real serve I checked
- On this serve
- Work on this next
- Film one serve. See what to fix first.
- I check your toss, legs, swing and contact on this
- , then show the fix drawn on your own serve.
- Film my serve
- Upload a video
- See a sample report
- Your video never leaves this
- Today
- Upload
- Settings and backups
- Your goal:
- , in
- steps.
- Your goal
- {…} of {…}
- Next on court
- , step {…} of {…}
- Start today’s session
- This drill isn’t working yet. What now?
- How long this takes
- about
- fastest
- Your typical score over time
- Your last serves
- Check a whole practice.
- Turn on Whole practice when you film, or upload a video. I find every serve in it.
- Got it
- Today’s session

## Progress

### src/screens/Progress.tsx

- Which serves
- All serves
- older
- , still on this device.
- Progress
- Film one more serve
- Film two serves
- and this shows whether your changes are working.
- Your first serve. The next one starts the line.
- An example of a season, not yours.
- Your usual score each time you play, as a range across your serves.
- The faults you have fixed, and any that keep coming back.
- Your serve then and now, set at the same moment.
- Film a serve
- Your typical serve over time
- Typical
- serve
- Only your {…} serves are shown. Your {…} other {…} scored a different way.
- serve is
- serves are
- More on your typical serve
- The next step up is {…}: {…}, {…} {…} above your typical serve.
- Your typical serve is in the top band. The work now is serving like this every time.
- Fixing the first thing on your latest report would be worth about
- since last time
- about
- fastest
- best session
- serves recorded
- After a dozen serves over three sessions, I can compare each new serve with your usual one.
- Faults, serve by serve
- with a speed to compare.
- Serve speed
- serves
- Your typical first
- serve speed each session
- , in
- , with each bar showing its likely range. Not checked against a radar.
- By serve type
- Each serve type’s typical score, how often it went in from your taps, and its typical first-serve speed
- Type
- Typical score
- In, from your taps
- First-serve speed
- Not yet
- {…} of {…}
- Not read
- I score each type its own way, so set a kick’s score against your other kicks.
- First and second serves
- Your first and second serves’ typical score, how often each went in from your taps, and typical speed over all your sessions
- Serve
- Speed, all sessions
- Where in the box, from your taps
- The camera can’t see the bounce, so these are the spots you tapped.
- What I’ve noticed
- Faults you fixed recently
- Injury warnings that keep coming back
- Injury warnings that have stopped
- What your best serves have in common
- Found in your own serves, more often than chance would give. It shows what tends to go together; it can’t say what causes what.
- More detail
- Where your serves land
- s:
- marked, average score
- , in on {…} of the {…} you said where they landed.
- serves: in on
- of the
- you marked.
- Serves per week
- How each part of your serve is going
- All your records
- Your weakest part lately
- How you served,
- Change since your last serve
- How consistent, over time
- has been your least consistent part in
- of these. That’s the one to practise most.
- See the numbers as a table
- Every serve
- Serve deleted.
- Undo
- Reports stay on this device only.

## The court screen

### src/screens/Glance.tsx

- good on this serve
- not yet
- gone on this serve
- I couldn’t judge this one
- the model
- Nothing stood out on that one. Hit another.
- Back to the camera in
- s
- Stay here
- I’ll stay on this screen
- Read aloud
- about
- off the racket
- Score {…} out of 100
- score
- Nothing stood out. Hit another.
- Film another serve
- Drill:
- That step, then and now
- serves in that clip. This is number
- Judged as
- Which serve was it?
- Where did it land?
- Where in the box?
- Count how many of your next 10 go in
- First serves
- Second serves
- · best
- of 10
- Stop this set
- Open the full report

## Checking a serve

### src/screens/Analyzing.tsx

- The trophy
- I check how far your knees bend and whether your tossing arm stays up.
- The racket drop
- I see how low the racket falls behind you. That’s where the speed starts.
- The ball
- I measure how high you reach and how straight your arm is when you meet it.
- The legs
- I time your legs against your arm. The push from the ground should come first.
- Camera shake
- No camera is perfectly steady, so I only count a change that is bigger than the shake.
- A real serve, at {…}.
- Your whole swing
- This is you, as I track you
- Your video
- Comparing your serves
- Checking your serve
- Comparison progress
- Analysis progress
- Found
- serves · comparing serves
- to
- Serve
- too unclear to score
- What I look for
- Stop and compare these {…}

## A practice video

### src/screens/Session.tsx

- A sample of {…}
- Five from the start, two from the middle and five from the end.
- Every serve
- About {…} serves, checked one at a time.
- Carry on with this session
- A practice session
- About
- serves in
- of video, each checked and compared with the others.
- Carry on
- The video isn’t saved on your
- . Choose the same video again to carry on.
- Pick the video
- Keep the app open while I check the video. If you leave, I pause and keep my place.
- Not now
- Checking your practice video
- Session progress
- Finding every serve in the video…
- On a long video this is the longest step.
- Each serve is saved as soon as I check it, so stopping loses none of them.
- Stop and keep the serves done so far
- {…} of {…}
- The app went into the background, so I paused.
- Your phone is running hot, so I paused to let it cool.
- You paused the check.
- Paused
- {…} serves checked and saved.
- No serves checked yet.
- Done for now
- Your session
- I couldn’t find a serve in this video.
- Film from
- away with your whole body in the picture, and keep the phone still.
- Back home
- of video, so about
- serves.
- Working out how long this takes on your {…}…
- I couldn’t work out how fast your {…} is, so I can’t say how long this will take.
- I timed these on your {…}, for this video.
- Serve speeds
- With speeds
- Without speeds
- I was still finding the serves when it stopped.
- {…} of {…} serves checked, {…} to go.

## Information pages

### src/screens/InfoPage.tsx

- What stays free, what Plus adds, and what it costs. Your video never leaves your device on either.
- What stays free and what Plus adds. Your video never leaves your device on either.
- What I measure, how reliable each measurement is, how I know, and what I can’t see.
- Your video never leaves your device. Here is everything I keep, and where it lives.
- What Serve Coach is, what it isn’t, and what you agree to by using it.
- The research, models and tools this app is built on.
- (prefers-reduced-motion: reduce)
- About Serve Coach
- On this page
- Everything is open for now
- Every feature on this page is free while Plus isn’t on sale. When it starts, the free column is what stays free.
- Free
- Plus
- Everything in free, and:
- Film my serve
- On either plan
- Your video never leaves your device, and nothing about your serve leaves unless you send it.
- Get Plus
- The first
- days are free, and nothing is charged if you cancel before then.
- Opening the checkout…
- Start the free trial
- Pay by the year:
- Stripe takes the payment on its own page. Cancel any time, and Plus runs to the end of what you paid for.
- Copying was refused here. Open this page on the other device after paying there instead.
- Your Plus
- You have Plus
- . It renews by itself until you cancel.
- Change your card or cancel
- Link copied. Open it on the other device.
- Use Plus on another device
- The number at the top
- I compare each graded measurement of your serve with its target range, then combine the areas into one score out of 100.
- When I check my test serves again, it moves
- points or fewer, nine times in ten.
- On copies of two small, dark real videos, it moved up to
- points. A change of a few points can come from the camera rather than your serve.
- No coach or ranking has checked what a score means for a real player. Compare it with your own serves, not anyone else’s.
- What I grade, and how reliable it is
- For each measurement: how much it changes when I check the same serve again, and how often an unchanged serve keeps its grade.
- Checked again, it changes by about
- An unchanged serve keeps its grade
- times in 100
- On two small, dark public clips
- My camera can move this one across its whole target, so I show it loosely unless it sits far outside.
- Graded against:
- Graded, but not yet tested for accuracy
- My test serves come from a sports lab with no ball, so I haven’t tested how reliable these are.
- Shown, never graded
- Hip and shoulder turn. One camera can’t see them well enough to grade, so I show them and say so.
- Serve speed comes as a likely range, worked out from your racket and body. No radar has checked it.
- How I know
- I checked six serves recorded in a motion capture lab, 240 times each, adding typical phone camera errors every time.
- Each copy goes through the same steps as your video. That shows how much a measurement varies on one serve.
- Besides the lab serves, I use a test serve I built to show each fault on purpose.
- For the ball, I drew the lab serves as videos with a ball on a known path, and read each one twice.
- This doesn’t prove my measurements match the lab. One camera can’t be that accurate, and I don’t claim it is.
- A real camera can be less accurate than my test, so every figure here is the smallest error to expect.
- I also checked two small public videos again, made darker, further away, smaller and a frame later.
- Heights changed most there, because I measure them against your body, which changed too. Those figures need sharper footage to test.
- What I can’t see
- Depth. One camera sees a flat picture, so I measure movement toward or away from it less well.
- Slow motion: my figures come from normal-speed video. Slow motion gives me more frames of the swing, which is why I suggest it.
- A racket drop the camera blurs. I can miss it entirely, and I haven’t fixed that yet.
- Your real height. I measure heights against your own body in the picture, never in metres.
- When a video isn’t clear enough to measure something, I mark it as unsure or leave it out. The
- privacy page
- says where your video goes: nowhere.
- Your video stays here
- I check your serve inside this browser, on this
- . The video never goes to a server, mine or anyone else’s.
- A clip you choose to keep stays in this browser’s own storage, on this
- What I keep, and where
- Your scores, the joint positions I track and your settings live in this browser, on this
- Clearing this site’s data in your browser deletes them. A backup file you export stays yours to keep or delete.
- What leaves, and when
- The body tracking files download from this site the first time you check a serve. After that the app works with no signal.
- Nothing about your serve leaves unless you send it yourself: a picture, a clip or a report for your coach.
- A picture or a clip shows a drawn figure, never a photo of you.
- No tracking
- No analytics, no advertising and no cookies that follow you. I don’t know who you are.
- If you buy Plus
- Stripe takes the payment on its own page and keeps your card and email. I never see either.
- This
- keeps a small file that says when your Plus ends. It holds no name, no email and nothing about a serve.
- When this changed
- Write to
- about anything on this page.
- Last changed
- What this is
- Serve Coach checks a tennis serve from a video and suggests what to work on. It helps you coach yourself; it doesn’t replace a coach.
- runs Serve Coach.
- How far to trust it
- Every number comes with how sure I am, and
- a page of its own
- sets out how I know.
- Treat every number as a guide, not a lab measurement or a radar reading.
- Look after your body
- Stop if anything hurts, and see someone qualified about pain. A drill on this app is no answer to an injury.
- Your videos and results
- Your videos and results stay yours, on your own device. You can delete them from your browser at any time.
- Fair use
- Use the app for your own serve, or for someone else’s with their permission. Don’t try to break, copy or resell it.
- Plus renews each period until you cancel, at the price the plans page shows before you pay.
- Cancel any time from the plans page. Plus then runs to the end of the period you paid for.
- No guarantee
- The app comes as it is, with no promise that it suits your purpose.
- As far as the law allows, liability goes no further than what you paid.
- The app and these terms can change. A change that matters to you shows in the app before it applies.
- with any question about these terms.
- Pose Landmarker
- Google, MediaPipe
- Apache License 2.0
- EfficientDet-Lite0, the racket finder
- RTMPose-s, the more accurate swing tracker
- MediaPipe Tasks
- ONNX Runtime Web
- MIT License
- Meta and contributors
- Workbox, for working offline
- Archivo, the typeface
- The Archivo Project Authors
- SIL Open Font License
- The model serve
- The serve on the first screen
- Models and tools

## Shared components and sheets

### src/components/AppSheets.tsx

- Ready to use with no signal.
- Downloading, {…} of {…}{…}MB
- Downloading, {…}%
- Setting up
- The download stopped. Try again
- Download failed. Try again
- This browser won’t keep the download
- Download to use with no signal, {…}{…}MB
- You’re on
- Data Saver
- , so wait for Wi-Fi if you can.
- How to film your serve
- Sounds
- What this
- can do
- About Serve Coach
- What this {…} can do
- Build a corpus

### src/components/CadencePicker.tsx

- How often do you get to a court?
- I’ve guessed this from your sessions.
- Your streak keeps going as long as you play about this often, with a few days to spare.

### src/components/ConsistencyPanel.tsx

- Every serve:
- · steady, but outside the target
- · outside the target every time
- Your best serve compared with your worst
- Serve
- scored
- . Serve
- As far as I can see, those two serves moved the same way. The difference is in something I don’t measure.
- The same moments, both serves
- How consistent
- Across
- serves
- serve was
- too unclear to compare and
- left out.
- These serves look like they came from people of different heights. If someone else served in this video, the comparison below mixes two players.
- Score for each serve
- The pictures need the video, and videos are never saved. The words above say what they showed.
- A low score means that part of the serve changes every time. Worst first, so the top row is the one to start on.
- Every part stayed steady. The least steady part is at the top.
- Every change here is small enough to be the camera, not you.
- Share these results
- Back to this serve

### src/components/CorpusIngest.tsx

- No video files in that folder.
- Every clip in the folder is analysed here, on this device, exactly as a player’s own would be. What downloads is the tracked landmarks and the measurements — never the video. See CORPUS.md.
- Pick a folder of clips
- of
- Stop and keep what is read
- Downloaded
- read,
- refused

### src/components/CourtCard.tsx

- Drill: {…}
- Read aloud
- Close the drill
- Feel:
- . Tap for each one.
- Start the count again

### src/components/Credits.tsx

- Credits
- Archivo, by the Archivo Project Authors, under the SIL Open Font License.
- Icons from Phosphor, MIT licence.

### src/components/DeltaChip.tsx

- no real change
- Measured differently, so not compared
- measured differently, so not compared

### src/components/DeviceCheck.tsx

- Checking this
- This phone can record a serve and check it.
- This browser only records files it can’t open, so there is no record button. Film with your camera app.
- This browser can’t record here. Film with your camera app, then pick the video.
- Recording in the app
- Will record
- Opening a file you filmed elsewhere
- Camera and storage
- Live preview
- Works with no signal
- Room for reports
- Browser will keep your data
- This phone
- How long a serve takes here
- Checking one serve
- First run
- Nothing here leaves your phone. I get it from your browser, show it to you, and forget it when you close this.
- Copy these details
- Copied to clipboard.
- Couldn’t copy automatically. Select the text above and copy it by hand.
- Select the text above and copy it by hand.

### src/components/DrawnServe.tsx

- A real serve from a motion capture lab, playing slowly.

### src/components/DrillPose.tsx

- The model serve at {…}, the shape this drill builds
- Your last serve at {…}

### src/components/ErrorBoundary.tsx

- Sorry about this
- Something in the app broke
- Your serves are safe on this
- , and nothing was sent anywhere. Reloading usually fixes it.
- Reload the app
- Backup saved
- The backup failed. Try again
- Save a backup first
- Still broken?
- This deletes every saved report on this
- , and any videos kept with them.
- Your backup file can bring them back.
- Save a backup first if you can.
- Delete them and reload
- Keep them
- Clear saved reports and reload
- It didn’t load
- No signal
- This part of the app didn’t load
- This part needs a signal the first time
- A newer version may have replaced it. Your serves are safe on this {…}, and reloading fetches it.
- It isn’t saved on this {…} yet. Your serves are safe, and I’ll carry on when the signal is back.
- Try again
- Back to Today

### src/components/FaultDemoPanel.tsx

- Your serve, {…}, the fault in red
- Yours
- The fix, on a model
- Watch
- Left: your serve, the fault in red. Right: a model serve with it fixed.
- A demo serve, not yours. The left figure shows the fault in red and the fix dashed, and the right one shows it fixed.

### src/components/FilmingGuide.tsx

- Phone side-on, {…} away
- Line the phone up with the baseline, pointing across at you. Only a side view shows how far in front of you the ball is hit.
- Fit the whole body in, feet included
- For the swing, stand the phone upright with space above your racket at full reach. I measure every height against your own body.
- Start filming before the toss
- Hit record a second before the ball leaves your hand. For a whole practice, switch on Whole practice in Options, or use your camera app.
- Use slow motion if your phone has it
- The racket swings up to the ball in about an eighth of a second. Slow motion shows that part more clearly.
- For a serve speed, stand the phone further back
- Unlike step 2, turn the phone on its side, {…} away, {…}. That keeps the ball in the picture long enough for me to time it.
- Other players moving in the background
- Filming into the sun, or heavy shade across the court
- Holding the phone. Prop it on a fence or bag instead
- Try to avoid
- Filming from the front or back still works, but I can’t see how far in front of you the ball is hit.
- Watch a model serve

### src/components/FiringTimeline.tsx

- Legs and arm
- Your legs and your arm, at almost the same moment
- Your legs, then your arm
- Your arm, then your legs
- contact

### src/components/FirstFixCard.tsx

- Your goal
- Next on court
- , step {…} of {…}
- See how to do it

### src/components/FirstRunChrome.tsx

- (prefers-reduced-motion: reduce)
- Serve Coach
- About Serve Coach
- How it works

### src/components/FirstRunMore.tsx

- How it works
- Prop your phone on a bag,
- to your side.
- I track every joint, frame by frame, on this
- You get up to two fixes, drawn on your own serve, each with steps.
- Every number says how sure I am, and your video never leaves this
- Your score and the top fix are free.
- Every serve is checked for free.
- More about accuracy, privacy and plans
- What I grade, and what I only show
- Knee bend, toss, contact height
- Graded against published serves
- Hip and shoulder turn
- Shown, never graded
- Serve speed
- A likely range, never a grade
- Anything the camera can’t see well
- Marked as unsure, or left out
- How accurate each measurement is, and how I know
- Where your video goes
- Nowhere. I check your serve in the browser on this
- , and the video never leaves it, even one you upload.
- Free and Plus
- Your score and the top fix for every serve are free. Plus adds the full results, a step-by-step plan and more.
- Plus is
- Everything is free while Plus isn’t on sale.
- See the plans
- Free
- Plus adds
- About Serve Coach
- Three steps on the serve above: a phone on a bag films it from the side, I track every joint, and the hitting arm is picked out where its fix is.

### src/components/FirstRunStage.tsx

- A real serve, slowed into the racket drop and held there with the hitting arm picked out.
- A real serve, filmed by

### src/components/FixedPair.tsx

- {…}, as the tracked body
- Then, {…}
- Now, {…}

### src/components/FramePair.tsx

- , the better serve
- , the worse serve

### src/components/FramingCheck.tsx

- Checking
- . Film six serves of this drill.
- Close the camera
- Pick a video from this {…}
- Upload
- Before you film
- Get all of you in the picture, feet included.
- Start filming a second before your toss.
- Got it
- Upload a video instead
- {…} of {…} serves
- Filming for
- How to set up the phone
- Walk back to your spot and stand still. I start the countdown once you’re still.
- Downloading the coach,
- %. This happens once.
- Hands-free
- Say tips out loud
- Film a whole practice
- Stop after
- Filming options
- Film with your camera app
- Pick a video from this
- Your video stays on this
- either way.

### src/components/FramingDiagram.tsx

- The phone upright, with all of you in the picture: feet at the bottom, racket at full reach at the top.
- racket in
- feet in
- phone upright

### src/components/FundamentalCard.tsx

- Not measured
- Why this score
- approximate
- Aim for
- Measured, not scored
- There is no published target for these yet, so I don’t score them.
- Watch this moment

### src/components/GlanceFigure.tsx

- Your serve, {…}

### src/components/HandednessPicker.tsx

- Which hand do you serve with?
- This tells me which arm holds the racket. You can change it on any report.
- {…} {…}. Tap the other if that’s wrong.
- From your serves, I’ve guessed
- I’ve guessed

### src/components/HistoryList.tsx

- Delete serve from {…}

### src/components/KeepClipsPanel.tsx

- Your videos
- Save each video on this
- , never uploaded, so old reports can play it. I keep the newest
- and delete videos before reports if space runs low.
- Keeping videos on this {…}
- Keep videos on this {…}
- Delete {…} kept {…} ({…} MB)

### src/components/KeptVideo.tsx

- This serve
- Your serve’s video. Left and right arrows step one frame, space plays, number keys jump to each key position.{…}
- How many serves to show
- Two up
- Four up
- The model serve at {…}.
- Model serve, at
- Position in the serve

### src/components/LadderStrip.tsx

- , the step you’re on
- film it
- check it yourself
- The goal:

### src/components/LaunchPicture.tsx

- level

### src/components/LevelPicker.tsx

- What level do you play at?
- Work it out for me
- I judge it from your serve
- My guess: {…}
- Your score and the faults I look for are the same at every level. This only changes which fix comes first.

### src/components/Locked.tsx

- Part of Plus
- See what Plus adds

### src/components/MilestoneTrack.tsx

- Milestones:
- Milestones
- , the closest
- Next:

### src/components/ModelServe.tsx

- A real serve recorded in a motion-capture lab, with the ball drawn in. Good serves vary, and this is one to learn from.

### src/components/PlacementDiagram.tsx

- Seen from above: the phone stands {…} to your side, {…}, looking across at you.
- baseline
- net this way
- phone
- you
- 4 to 5 m
- Seen from above: the phone stands on its side {…} to your side, looking past you towards the net, {…}.
- ball
- phone, on its side
- 6 to 7 m

### src/components/PlanStrip.tsx

- Your video as about {…} serves in a row: a sample checks {…} of them, from the start, middle and end. Checking every serve reads them all.
- the
- serves a sample checks

### src/components/PlayerControls.tsx

- Very slow
- Normal speed
- Speed: {…}. Change to {…}.
- Back one frame
- Forward one frame
- On target.
- Off target.
- Draw and measure

### src/components/PosePlayer.tsx

- Serve video. Left and right arrows or J and L step one frame, space or K plays, keys 1 to 6 jump to each key position.{…}
- Position in the serve
- Draw the body I tracked over the video
- Body lines
- Your best serve drawn {…}. Change it.
- Change how strongly your best serve is drawn under this one
- Best:
- likely

### src/components/PracticeCard.tsx

- No change
- Getting worse
- Score across the last {…} serves: {…}
- Practise this
- on average, over
- serves
- recently
- Same drill as above:
- Drill ·
- I did this drill
- You’ve marked it done
- over these
- serves.
- Undo the last one

### src/components/ProgrammeSheets.tsx

- Last practice.
- How long you have
- min
- Serve practice
- Add to calendar
- Film a serve to see where you are.
- The small figures show each drill on a model serve
- , with your last serve beside the check
- Show the drill full screen
- Film a serve
- Rather work on something else?

### src/components/ProgressCharts.tsx

- C{…},{…} {…},{…} {…},{…}
- An example, not yours.
- The next step up, {…}, is drawn as a dashed line.
- The gap in the line is where I changed how I score serves.
- New scoring
- : typical
- , one serve
- , {…} serves from {…} to {…}
- Clean serve
- Fault seen
- Your last
- , newest on the right
- of
- clean
- {…}: seen on {…} of {…} serves, oldest first. {…}
- {…}: in on {…} of {…}
- {…}: {…} wide, {…} at the body, {…} down the T, from your taps
- Serves a week, this week {…}{…}. Week by week from {…}: {…}.
- This week
- Week of {…}
- one serve
- A usual week, about

### src/components/ProgressShare.tsx

- Then, and now
- Share your progress
- Then and now, a slow clip
- Your season
- This session

### src/components/ServeCards.tsx

- A whole practice video
- serves checked
- All your serves

### src/components/SessionDashboard.tsx

- This practice
- Typical serve
- Your practice
- serves found,
- checked
- , {…} too unclear to check
- What to work on
- , step {…} of {…}
- Show the drill full screen
- Drill:
- Start and end compared
- Too few serves from one spot to compare the start with the end.
- Your serve stayed the same from start to end.
- Every serve
- Best and worst
- Pick the same video again to watch these serves
- The serve at {…}
- Since last session
- All
- serves
- Contact, serve at {…}
- Watch the serve at {…}
- Most serves: {…}.
- {…} on {…} serves
- Serve {…}
- Toss: left or right of your front foot
- Toss: in front of or behind your front foot
- Above the line is your hitting side.
- Above the line is in front.
- {…}, on {…} serves
- front foot
- Serve at {…}, not checked yet
- Serve at {…}, too unclear to check
- Serve at {…}, {…}

### src/components/SetupCourt.tsx

- you
- net
- box
- deep
- fence
- wide
- middle
- bench
- ball on the racket
- one loop, no stop
- baseline
- Seen from above: {…}, {…}{…}.
- ; the target: {…}

### src/components/SixMoments.tsx

- Your fix is here
- Every
- serve
- goes through these six moments, shown on the model.
- The model serve, {…}
- The order fixes go in

### src/components/SixMomentsFold.tsx

- Your serve in six moments

### src/components/SlowMotionDiagram.tsx

- M{…} {…} A{…} {…} 0 {…} 1 {…} {…}
- The racket’s path through the swing. In dim light each frame smears the racket into a blur; in bright light or slow motion each frame catches it sharp.
- The racket’s path through the swing. A normal clip catches the racket two or three times; slow motion catches it many times over.

### src/components/SpeedTrips.tsx

- Typical first {…}serve speed each time you played, {…} times, from about {…} to about {…} {…}. Each bar is the likely range.

### src/components/SpeedUnitPicker.tsx

- Show speeds in

### src/components/StepMotion.tsx

- A model serve from the top: the racket falls behind the back, then swings up to the ball.
- A model serve’s toss on its own, from the start to the ball at its height.
- A whole model serve at half pace: the same shape, taking twice as long.
- A whole model serve in one movement, with no stop at the top.

### src/components/StepPassed.tsx

- Step passed
- You passed
- . Now on
- , step
- of
- That step, then and now

### src/components/StickyFilmBar.tsx

- Film or upload a serve
- Film my serve
- Upload

### src/components/StoragePanel.tsx

- Saved {…} {…} to a file.
- The export didn’t work. Your reports are still here.
- {…} already up to date
- Nothing new in that file.
- {…} couldn’t be saved, because your phone is out of storage. Free up space and import this file again.
- {…} of your oldest {…} removed to make room. Your progress chart still shows {…}.
- report was
- that visit
- The import didn’t work. Try the file again.
- Keeping your history
- Safari clears saved data after a week away. Add Serve Coach to your home screen: tap Share, then
- Add to Home Screen
- Your browser may clear this data. Export a copy to keep it safe.
- Your phone is holding onto your serves for now. Exporting is still the only way to keep them for good.
- The export is one file with your scores and photos of you serving.
- Nothing to export yet
- Export {…} {…}
- Import from a file
- To move it to a new phone, send the file to yourself by email or AirDrop. Then tap Import from a file there.

### src/components/Studio.tsx

- Measure a line: tap its two ends, or move the point with the arrow keys and press Enter
- Measure an angle: tap one end, the corner, then the other end, or use the arrow keys and Enter
- Zoom in
- Zoom in (+)
- Zoom out
- Zoom out (−)
- Take away the last line or angle you drew
- Undo mark
- Save still
- Save this frame as a picture, with your lines on it
- Save clip
- Save the clip as a video, with your lines on it

### src/components/StudioLayer.tsx

- Drawing {…}, or move the point with the arrow keys and press Enter. {…} placed.
- a line: tap its two ends
- an angle: tap one end, the corner, then the other end

### src/components/TabBar.tsx

- Today
- Film a serve
- Film
- Progress
- Studio: your newest serve with its video, to draw on and step through
- Studio

### src/components/TargetShape.tsx

- {…}. You: {…}. The shape to aim for: {…}.
- You
- Shape to aim for

### src/components/ThenNow.tsx

- Racket drop
- Your serve on {…}{…}
- Since you started
- Since {…}
- , at
- the {…}
- Nothing I grade was read on both of these serves, so I can’t mark a change on them.
- Gone since then: {…}.
- Which moment

### src/components/TossMap.tsx

- In front
- Tossing side
- Hitting side
- Where {…} tosses peaked against your front foot
- front foot
- Serve {…}: {…}
- Serve
- , from where your hand let go
- Touch the strip to see any serve
- In
- Long, net or wide
- Not marked
- Mark a serve as in or out to colour it

### src/components/TrackPlayer.tsx

- Your serve as the tracked body. Left and right arrows step one frame, space plays, number keys jump to each key position.{…}
- Plus and minus zoom.
- Position in the serve

### src/components/Trend.tsx

- A dash means the change is too small to trust: filming the same serve twice could move it that much.
- ≈ marks an area measured differently on the two serves, so its change isn’t counted.
- Typical score for each session, with the lowest and highest
- , with sessions scored the old way marked
- Date
- Typical
- Serves
- · scored the old way
- {…}, {…} to {…}
- I changed how I score serves partway through. Older serves use a different scale, so a jump there is the scoring, not you.
- A longer bar means your serves in that video were more alike. The number is the gap between your best and worst score
- , showing your last {…}

### src/components/WarmupNote.tsx

- The coach is downloaded, so it works with no signal.
- Downloading the coach: {…} of {…}{…}MB.
- Downloading the coach: {…}%.
- Your first serve needs a one-time download of {…}{…}MB, and there’s no signal now. It can start once there is.
- Setting up the coach.
- The download stopped.
- The download didn’t finish.
- Downloaded, but this browser won’t keep it, so it downloads again next visit.
- Your first serve needs a one-time download of {…}{…}MB, best done on Wi-Fi.
- Try again
- Download it now

### src/components/runDecisions.ts

- That video is too large to open here
- For one serve, trim the clip to a few seconds around it.
- For a whole session, trim it into clips of a few minutes, or film at 1080p rather than 4K.
- Most phones let you trim in the photo library before sharing.
- That doesn’t look like a video
- Pick a video clip from your camera roll rather than a photo or a document.
- MP4 and MOV clips from a phone camera work best.
- Something went wrong checking that video
- Try a clip straight from your camera roll, not a shared link.
- MP4 or MOV clips from a phone camera work best.
- The coach isn’t on this {…} yet
- Connect to the internet once, on Wi-Fi if you can, and the coach downloads.
- After that it works with no signal at all.

### src/components/statusLabels.ts

- Nearly there
- Needs work
- Saw it clearly
- Saw most of it
- Saw only part of it
- Could barely see it
- Your hitting arm turned back further at the shoulder on serve {…} than on serve {…}.
- Your arm swung later after your legs pushed on serve {…} than on serve {…}.
- You finished further across your feet on serve {…} than on serve {…}.
- A seriously good serve
- A solid serve to build on
- Good basics, a few things to fix
- Plenty to work on

### src/components/useAnalysisRun.ts

- Getting the coach ready
- Your serve
- Comparing your serves
- Something went wrong checking that video
- Try it again. A long video can stall when the phone is busy.
- If it fails again, trim it into clips of a few minutes and pick one.
- Your session

### src/components/useShareState.ts

- That didn’t work. Try again

### src/components/useStudio.ts

- Plus and minus zoom. With Line or Angle on, the arrow keys move the point and Enter places it.

### src/components/useWakeLock.ts

- Keep the screen on until this finishes. If it locks, the check pauses until you come back.

## Coaching and grading tables

### src/lib/analysis/analyze.ts

- I could check only this serve in the video, so there is nothing to compare it with.
- I checked the other serves, but couldn’t see enough of them to compare, so this report covers this serve alone.
- I checked {…} of the {…} serves, but couldn’t see enough of them to compare, so this report covers this serve alone.
- I couldn’t check the other serves in this video, so this report covers this serve alone.
- Serve {…} of {…} · {…}
- Capturing your key frames
- Finding every serve
- Tracking jumped to another body mid-serve. Film with only the player in frame; this report may mix two people.
- Parts of your body blurred out. Add light or find a plainer background.
- Your racket arm moved faster than the camera could follow, so the swing numbers are rough.
- Your camera caught few frames through the swing. Film in slow motion to sharpen the swing numbers.
- Your feet sat outside the frame, so heights are estimated. Step back until your whole body fits.
- I couldn’t lock which hand holds your racket. Check the badge below and switch it if wrong.
- You set {…}-handed, but this clip looks {…}-handed. Check the badge, or refilm without the mirrored front camera.
- Keep serving like this
- Nothing I can check against a study holds you back. Film again in a few sessions and check it held.
- Nothing here holds you back. Film again in a few sessions and check it held.
- Downloading the coach · {…} of {…}
- Warming up the pose engine
- Loading the pose engine
- Reading your video
- Checking the framing
- Finding the serve
- Tracking your body
- Finding the key positions
- Sharpening the swing
- Checking for slow motion
- Looking for the ball
- This clip looks like slow motion, so I show the timings but don’t score them.
- Long clip, so most of the wait went on finding the serves. Trim the clip to the serves before you pick it.
- Looking for the racket
- Measuring the fundamentals

### src/lib/analysis/anatomy.ts

- Elbow folded
- Elbow soft
- Arm straight
- Let go below the eyes
- Let go at head height
- Let go above the head
- Let go past full stretch
- Arm comes down at once
- Arm comes down early
- Arm stays up until the swing
- Arm stays up through contact
- Perfectly straight toss
- Straight toss
- Toss off line
- Toss well off line
- Peaks below the racket
- Peaks at racket reach
- Peaks well above the racket
- Peaks far above the racket
- Struck at the peak
- Struck as it starts to fall
- Struck as the ball falls
- Struck well past the peak
- Legs straight
- Legs barely bent
- Knees well bent
- Deep squat
- Chest opens ahead of the hips
- Chest leads the hips
- Hips and chest turn together
- Hips a little ahead of the chest
- Hips lead the chest
- Hips far ahead of the chest
- Tossing shoulder under the ball
- Hitting shoulder sits high
- Shoulders level
- Shoulders near level
- Hitting shoulder under the ball
- Hitting shoulder far below
- No push off the court
- Legs straighten up
- Light push
- Strong push up
- Big push up
- Hand stays above the shoulder
- Hand level with the shoulder
- Hand below the shoulder
- Hand far down the back
- Racket jammed on the back
- Arm folded in an L
- Arm swings straight
- Hand never gets under the elbow
- Hand dips under the elbow
- Hand hangs under the elbow
- Fast swing to the ball
- Quick swing to the ball
- Slow swing to the ball
- Steered, slow swing
- Struck at head height
- Struck below full reach
- Struck at full racket reach
- Struck at the top of the reach
- Elbow bent at contact
- Arm almost straight
- Arm straight at contact
- Arm fully straight
- Feet stay on the court
- Up off the court
- Big jump
- Struck behind the head
- Struck over the head
- Struck in front of the body
- Struck far in front
- Quick serve
- Normal pace
- Slow serve
- Long, slow serve
- Rushed after the trophy
- Slow start, fast swing
- Slow after the trophy
- Racket still by the leg
- Arms rise together
- Racket up first

### src/lib/analysis/angleReach.ts

- whether your toss drifts sideways
- whether your toss drifts forward or back
- whether your body folds sideways
- where you hit the ball
- from behind the baseline
- From this angle I couldn’t see {…}. Film {…} to check it.
- From this angle I couldn’t see {…}. Film {…} to check.

### src/lib/analysis/breakdown.ts

- a tenth
- an eighth
- a sixth
- a fifth
- a quarter
- a third
- two fifths
- Counts for about {…} of your overall.
- {…}, at {…}, pulled this area down {…} {…}.
- Not graded on this clip: {…}.
- Approximate on this clip: {…}.

### src/lib/analysis/causes.ts

- Your toss went higher than it needs to, so you waited for it at the top. Fix the toss height first.
- You let the ball fall a long way before hitting it, so the swing slowed to wait for it.
- I measured your body standing still at the top before the swing. I don’t grade that, but it is how a swing slows.
- Your toss was low, so the ball came down before you reached full height. Fix the toss height first.
- Your toss was low, so you bent your arm to meet it. A higher toss gives the arm room to stretch.
- Your toss went behind you, so you arched back to reach it. Get the toss in front first.
- Your racket never fell fully behind you, so the swing from there was short. Let it fall first.

### src/lib/analysis/coaching.ts

- You let go of the ball too low
- You let go of the ball too high
- You let the ball go **below eye level**, so it climbs further and wanders more on the way.
- You let go **at head height or higher**, so the ball has a short, steady climb.
- You release at the **top** of your reach.
- Lift the ball with a straight arm and **let go at head height** or higher. Let it roll off your fingertips.
- Keep **both heels down** until your knees have bent, and let go of the ball from there.
- Your tossing arm **comes down early**, your front shoulder follows it, and you meet the ball lower.
- You **keep the tossing arm up** until the swing starts, so your shoulders stay side-on.
- You hold the tossing arm up **through** the swing.
- **Point at the ball** with your tossing hand until the racket starts up. Then pull that arm into your chest.
- **Pull the tossing arm into your chest** as the racket swings up. Left up, it stops your shoulders turning.
- Your tossing hand goes **perfectly straight** up.
- Your tossing hand goes **straight** up and stays on one line.
- Your tossing hand **moves off a straight line** as it lifts, so the ball goes up somewhere new each serve.
- **Keep your wrist still** and lift with your whole arm. Toss straight up so the ball comes back down into your hand.
- Your toss height is too low
- Your toss height is too high
- Your toss **peaks below** where your racket reaches, so you cut the swing short to meet it.
- The ball **peaks above** where you hit it, so it is moving slowly as you meet it.
- Your toss goes **far above** where you hit it, so the ball falls fast and is hard to time.
- Toss so the ball peaks **about a racket length above** your racket at full stretch.
- **Toss lower**, so it peaks about a racket length above your reach. A ball falling from that high is hard to time.
- The ball falls a long way before you hit it
- You strike the ball at the **top** of its flight, where it barely moves.
- You hit the ball **as it falls** from its peak, the way strong servers time it.
- You let the ball **fall a long way** before you hit it, so you meet it lower than you could have.
- **Start the swing earlier** so you meet the ball soon after it peaks. Check your toss height first.
- Your knees barely bend
- You bend your knees too deep
- Your knees **barely bend** before the swing, so your legs have little to push up with.
- Your knees **bend enough** to push up hard, but not so deep that it slows you.
- You **bend your knees deep** before the swing.
- **Bend your knees** until they sit over your toes, then push straight up.
- **Bend your knees less**. Pushing up fast matters more than bending deep.
- Your shoulders stay level
- Your shoulders tilt too steeply
- Your hitting shoulder sits **level or high**, so the racket comes down across the ball instead of up at it.
- Hitting shoulder **down**, tossing shoulder up. That tilt sends the racket up at the ball.
- Your shoulders **tilt steeply**, so the racket swings sharply upward.
- **Lower the hitting shoulder** under the ball and raise the tossing one. Tilt the shoulders, never spin them.
- **Tilt from the shoulders**, not the lower back. Arching your back moves contact behind your head.
- You never push up out of the knee bend
- You bent your knees but **never pushed up** out of the bend.
- You **push up** out of the knee bend, so your legs help the swing.
- Your legs **push you up hard** into the ball.
- **Push up** off the ground into the ball, so you land inside the baseline: up first, forward second.
- Your racket hand stays too high in the drop
- Your racket hand sinks too low in the drop
- Your racket hand **stays high**, so the racket head never falls behind your back.
- The racket head **falls behind your back** before you swing up, and that is where racket speed comes from.
- Your hand sinks **well below your shoulder**, which can leave the racket by your side instead of behind you.
- **Let the racket head fall** behind you while your elbow stays up at shoulder height. Keep the grip loose.
- **Keep the elbow up** so the racket stays behind your back, not down by your side.
- Your elbow folds too tight in the racket drop
- Your arm stays straight in the racket drop
- Your hitting arm **bends too tightly**, with the racket jammed against your back.
- Your hitting arm bends into an **L**: elbow up, racket head down behind you.
- Your arm stays **straight** through the drop, so the racket circles round your side instead of falling behind your back.
- **Bend the elbow less**, so the racket has room to fall behind your back.
- **Bend the elbow** and lead up with it, racket head down behind your back.
- Your hand **never gets under your elbow**, so the arm pushes the ball instead of throwing it.
- Your hand **gets under your elbow** on the way up, so the racket swings up from below.
- Your hand **hangs under your elbow** for a long stretch of the swing.
- **Let the hand hang under your elbow** as the arm goes up. Keep the grip loose.
- Your swing up from the drop is short
- You swing up slowly from the drop
- Your swing from the racket drop to the ball is **short**. Check the racket falls fully behind you first.
- Your racket **swings up fast** from the drop to the ball, with no pause.
- Your racket **moves slowly** from the drop to the ball, as if you’re steering it.
- **Let the racket fall fully** behind your back first. A fast swing from a shallow drop is still a short one.
- **Stop steering the racket**. Serve at easy pace with a loose grip, and straighten the arm only at the ball.
- You hit below full reach
- You hit too high above your head
- You strike **below full reach**, so the ball has less room to clear the net and still land in.
- You strike at **full stretch**, which gives the ball the most room over the net.
- You strike at the **top of your reach**.
- **Reach up** and hit at the top. Let your legs push you up into the ball.
- **Keep the toss in front** so you never lean back to reach it.
- You meet the ball below full reach
- You meet the ball too high
- You meet the ball **below full reach**, so it has less room to clear the net and still land in.
- You meet the ball at **full stretch**, which gives it the most room over the net.
- You meet the ball at the **top of your reach**.
- Your arm is still bent when you hit
- Your arm locks straight at the hit
- Your hitting arm is still **bent** when you hit, so you lose height and power.
- Your hitting arm is **straight** when you hit the ball.
- Your hitting arm **locks fully straight** at the ball, which can slow the racket head.
- **Reach up** to the ball with a straight arm. Toss higher so you stretch up instead of pulling down.
- **Keep the elbow loose**. A locked arm slows the racket head at the ball.
- You hit the ball over or behind your head
- You strike **over or behind** your head, which sends serves into the net and arches your back.
- You strike **in front** of your body, with your weight moving into the court.
- You strike **far in front** of your body.
- **Toss further in front**, so you move up and forward into the ball. Hit it ahead of your front foot.
- You rush the swing after the trophy
- Your racket pauses at the top of the swing
- You take **most of your time before the trophy**, then rush the swing from there to the ball.
- Your timing is **right**: a slow start up to the trophy, then a fast swing to the ball.
- You **slow down or pause after the trophy**, so the swing to the ball loses speed.
- **Start pushing up with your legs earlier**, and go straight from that push into the swing.
- **Keep the racket speeding up** from the trophy all the way to the ball.
- Tossing arm extension
- Rise off the court
- Time for the whole serve
- Arms in sync
- Your hip and shoulder turn
- Your toss goes **straight up**, with no wander towards the net or back. From the side I can’t see sideways movement.
- Your toss goes **straight up**, barely moving towards the net or back. From the side I can’t see sideways movement.
- Your tossing hand **moves towards the net or back** as it lifts, so the ball goes up nearer or further out each serve.
- **Toss straight up.** Stand a racket length behind the baseline and let the ball fall onto the line.
- Your toss goes **straight up**, with no sideways wander. From here I can’t see movement towards the net or back.
- Your toss goes **straight up**, barely moving sideways. From here I can’t see movement towards the net or back.
- Your tossing hand **moves sideways** as it lifts, so the ball goes up somewhere new each serve.
- **Keep your wrist still** and lift with your whole arm. Stand side-on to a fence and toss so the ball brushes it.
- Judged as a first serve hit through the ball.
- Judged as a kick serve, so contact may sit over your head and the shoulders tilt further.
- You strike **behind your head**, so your back arches and the racket can’t brush up the ball.
- You strike **over or in front of** your head, where a kick can brush up the back of the ball.
- You strike **far in front** of your body, so the racket drives through the ball rather than up its back.
- You strike at **kick height**: high enough to clear the net, low enough to brush up the back of the ball.
- You meet the ball at **kick height**: high enough to clear the net, low enough to brush up its back.
- Toss **over your head**, not behind it, and brush the racket up the back of the ball.
- Toss **back over your head** so the racket brushes up the ball instead of driving through it.
- **Brush up the back of the ball** instead of reaching through it. Meet it below the top of your reach.
- Judged as a slice serve, so contact belongs in front and out to the side.

### src/lib/analysis/coachingCore.ts

- Push up and throw
- Stand side-on with your knees bent. Push up with your legs first, then throw a ball up and forward as high as you can.
- Hips turn first
- Swing without a ball. Turn your hips towards the net first, while your chest still faces the side fence.
- Overhead throws
- Throw an old ball overarm, high and far, well above net height. A throw bends the elbow and leads with it, like a serve.
- Ball in a sock
- Put a ball in a long sock, or hold a towel, and swing it through a whole serve without stopping.
- Swing up from the service line
- Serve from the service line and swing up towards the far fence, not down at the net. Let the racket bring the ball down.
- Your release point
- Fingertip release
- Toss slowly. Let the ball roll off your fingertips only when your tossing arm is fully straight.
- Your tossing arm
- Point and hold
- Toss, then hold a finger pointing at the ball until the racket starts up.
- Your toss path
- Toss and catch
- Toss, keep your feet still, and catch the ball back in the hand that threw it.
- Your toss height
- Toss to a fence rail
- Pick a fence rail about a racket length above your racket at full stretch, and toss to that height.
- Your timing on the toss
- Start the swing at the peak
- Toss and start your swing as the ball reaches the top, so you meet it soon after it starts to fall.
- Your knee bend
- Your shoulder tilt
- Point high and swing
- Without a ball, point your tossing arm high so your hitting shoulder sinks below it. Then swing through without stopping.
- Your leg push
- Push up and land inside
- Serve and push up off the ground into the ball, so you land inside the baseline every time.
- Your racket drop
- Let the racket fall
- Serve at half pace. Let the racket head fall behind your back, elbow up, then swing up.
- Your elbow in the racket drop
- Your hand under the elbow
- Your swing up from the drop
- Loose arm serve
- Serve at easy pace with a light grip. Let your arm straighten only as you reach the ball.
- Your reach at the hit
- Your contact height
- Your arm at the hit
- Your contact point
- Toss into the court
- Toss so the ball would land about a racket length inside the baseline. Move up and forward to hit it.
- Your swing after the trophy
- Speed up after the trophy
- From the trophy on, keep the racket speeding up all the way to the ball.
- Baseline toss
- Stand a racket length behind the baseline. Toss without swinging and let the ball land on the line.
- Fence line toss
- Stand side-on beside a fence and toss so the ball brushes the fence going up.
- Lead with the racket edge
- Serve at half pace leading with the racket edge, so the strings never face the sky.
- Turn the hand over
- Serve at half pace and let the palm turn out through the ball, thumb finishing down.
- Back-leg serves
- Serve with your weight on your back leg, then push up off it into the ball.
- Flat / first serve
- Kick / topspin
- Kick toss above your head
- Toss above your head, not out to the side, and brush the racket up the back of the ball.
- Where the ball goes decides the rest of the serve.
- Fence toss
- Stand side-on, a racket length from a fence. Toss so the ball brushes past the fence and lands on one spot.
- 20 tosses · 15 inside a racket head
- Bending the knees, tilting the shoulders and pushing up with the legs.
- The racket drop and the swing up to the ball.
- Serve at half pace with one thought: let the racket fall down your back before anything else moves.
- 20 serves · then 10 at full pace
- Where you meet the ball, and how much of you is behind it.
- How your serve splits its time between the slow start and the fast swing.
- Count the serve
- Say one as both hands go down, two at the trophy, three as you hit. Keep one and two slow.

### src/lib/analysis/confidence.ts

- This clip looks like your other hand, so this reading may sit backwards. Check the hand badge before you trust it.
- I couldn’t lock which hand holds your racket, so this reading may sit backwards. Set the hand badge yourself.
- Your camera moved during the serve, so heights here are a guess. Stand the phone on something solid.
- Your feet sat outside the frame. Read this one loosely and step back next time.
- Your camera caught few frames through the swing. Film in slow motion to sharpen this.
- Your racket hand and the ball disagree about when you hit it. Read this one loosely.
- Your legs barely load, so the trophy came from your arms. Read this one loosely.
- Your ball blurred into the background. Read this one loosely and film your whole toss against a plainer backdrop.
- Your camera sits in line with your stance, so depth here comes from a guess. Film from a corner instead.
- Your camera sits halfway between side-on and face-on, so I can’t tell which way your toss wandered. Film from further round.
- Your camera can move this reading from one end of its target to the other between serves. Read this one loosely.
- I couldn’t follow your chest turning up to the ball, so this reading may be off. Read this one loosely.
- Parts of your body blurred here. Read this one loosely.

### src/lib/analysis/consistency.ts

- This clip holds {…} serves. I compared {…} of them, serves {…} to {…}.
- I found no racket drop on {…} of them, so I left it out.
- I could compare only a few readings across these serves.{…}
- I could compare only a few of your readings across these serves.
- Almost nothing else moved across {…} serves.{…}
- Almost nothing moved across {…} serves. That repeatability holds up under pressure.
- Your motion repeats well across {…} serves. {…} drifts.
- {…} changes most from serve to serve. Make it steady once your first fix holds.

### src/lib/analysis/faultOrder.ts

- The grip decides what the racket face can do, so every other fix waits on it.
- Everything else has to meet the ball where you put it. A toss in the wrong place causes faults further down.
- The legs lift your body into the ball, so the swing has something under it.
- Your body has to stay tall under the ball while you swing.
- The racket drop gives the swing room to build speed.
- Your body turns in order: hips, then chest, then the arm.
- What happens at the ball comes last. It’s the easiest part to see, and a part above it is often the cause.

### src/lib/analysis/fixPlan.ts

- From the trophy to the hit
- From the racket drop to the hit
- {…}, you took {…}.

### src/lib/analysis/ladderSteps.ts

- Play ten points
- Play ten points, two serves each, and keep the change you have been working on in every serve.
- Swing at every toss
- From the service line at half pace, swing at every toss, even the bad ones. Hit the ball as it starts to come down.
- Seated serves
- Sit side-on on a bench and serve into the fence with the racket already up.
- Move up when twelve of fifteen reach the fence from the bench.
- Tall serves from the service line
- From the service line at half pace, toss in front and swing up with your hips under your shoulders.
- Serve to three lengths
- Serve two into the box, two past the service line and two to the back fence. Repeat three times.

### src/lib/analysis/lessons.ts

- Reid, Elliott and Alderson, 2008
- Reid M, Elliott B, Alderson J. Med Sci Sports Exerc 2008;40:308-315. doi:10.1249/mss.0b013e31815c6d61
- Deghaies and others, 2026
- Deghaies K, Lussiana T, Touzard P, Fourel L, et al. J Hum Kinet 2026. doi:10.5114/jhk/203795
- Girard, Micallef and Millet, 2005
- Girard O, Micallef JP, Millet GP. Med Sci Sports Exerc 2005;37:1021-1029. PMID 15947729
- Martin, 2015
- Martin C. ITF Coach Sport Sci Rev 2015;23(67):22-24. doi:10.52383/itfcoaching.v23i67.154
- Touzard and others, 2019
- Touzard P, Kulpa R, Bideau B, Montalvan B, Martin C. Eur J Sport Sci 2019;19:765-773. doi:10.1080/17461391.2018.1539527
- Elliott, 2006
- Elliott B. Br J Sports Med 2006;40:392-396. doi:10.1136/bjsm.2005.023150
- Newton and others, 2025
- Newton O, Girard O, Chin A, Reid M. Eur J Sport Sci 2025;25:e70022. doi:10.1002/ejsc.70022
- Gao and others, 2026
- Gao B, Hu H, Liu Y, Chen H, et al. Front Sports Act Living 2026;8:1787475. doi:10.3389/fspor.2026.1787475
- Campbell and others, 2013
- Campbell A, Straker L, O’Sullivan P, Elliott B, Reid M. Med Sci Sports Exerc 2013;45:1562-1568. doi:10.1249/MSS.0b013e31828bea5e
- Whiteside and others, 2013
- Whiteside D, Elliott B, Lay B, Reid M. J Appl Biomech 2013;29:573-582. doi:10.1123/jab.29.5.573
- Whiteside and others, 2015
- Whiteside D, Elliott BC, Lay B, Reid M. J Sports Sci 2015;33:675-686. doi:10.1080/02640414.2014.962569
- Mendes and others, 2013
- Mendes PC, et al. J Sports Sci Med 2013;12:309-315
- Vacek and others, 2023
- Vacek J, Vagner M, Cleather DJ, Stastny P. Appl Sci 2023;13:3586. doi:10.3390/app13063586
- Kovacs and Ellenbecker, 2011
- Kovacs M, Ellenbecker T. Sports Health 2011;3:504-513. doi:10.1177/1941738111414175
- Kibler, 1995, as Kovacs reports it
- Kibler WB 1995, reported in Kovacs M, Ellenbecker T. Sports Health 2011;3:504-513. doi:10.1177/1941738111414175
- Tubez and others, 2021
- Tubez F, et al. Evolution of the trophy position along the tennis serve player’s development. Sports Biomech 2021. PMID 30689538
- Clearing the net
- Your body
- When skilled servers changed when their tossing arm came down, they met the ball with a more bent hitting arm.
- The tossing arm stays up, pointing at the ball, until the racket starts up to meet it.
- A ball hit behind your head flies upward off the strings, so it goes long or you pull it into the net.
- On a flat serve, skilled servers meet the ball about a third of their height in front of the front foot.
- Junior players who served palm up put more twist through the shoulder and more strain on the elbow, for no extra speed.
- The forearm turns over as you hit, which swings the strings to the ball.
- Waiting at the top for the toss to come down takes some power out of the arm.
- A low toss makes you bend the arm or rush the swing.
- Skilled servers hit the ball half a metre to a metre below its peak.
- Even skilled servers change how they bend the elbow when the toss moves, so the serve you practised can’t repeat.
- Experienced servers keep the top of the toss within about a hand’s width from one serve to the next.
- Elite young players with low back pain had more sideways force through the lower back while serving.
- Your body stays straight and tilts as one piece, one shoulder above the other, rather than bending at the waist.
- A low elbow swings the forearm on its own, which coaches find slower and harder on the elbow.
- The whole arm throws the racket up at the ball, with the forearm moving last.
- Most of the racket’s speed comes from the upper arm rolling over, as in a throw, and that starts with the racket low behind you.
- The racket head falls behind your back, tip to the ground, before it starts up.
- In a widely used model, the legs, hips and trunk give about half the serve’s energy, more than the arm can easily replace.
- The chest turns late and fast, and faces the net as the racket meets the ball.
- Skilled servers who served with no leg drive swung the racket about a tenth slower.
- Professional servers’ bodies rise about a sixth of their height from the knee bend to the hit.
- Meeting the ball a hand’s width higher lets a serve land about a foot shorter in the box and still clear the net.
- Strong servers meet the ball at about one and a half times their height.
- Coaches teach this; no study has measured it.

### src/lib/analysis/metrics.ts

- Racket never falls
- Not measured in this video, so it doesn’t count towards your score.
- Your {…} {…} good. Leave {…} alone.
- Solid {…}. Next to work on: {…}.
- Decent {…}. {…} is holding it back.

### src/lib/analysis/missCoaching.ts

- Move up when the sock never goes slack at the top of the swing.
- Swing from behind your back
- Start with the racket hanging down your back, tip to the ground, on a loose grip, then swing up.
- Move up when every swing goes from behind your back to full reach without stopping.
- Loose overarm throws
- Throw an old ball overarm, high and far, with a loose wrist. Let your hand turn over after the throw by itself.
- Move up when your hand turns over after every throw without you making it.
- Swish at the ball
- Swing without a ball, holding the racket as lightly as you can without letting go. Listen for the swish.
- Move up when the swish is loudest out in front of you, where the ball would be.
- Half-pace serves
- From the baseline at half pace, use your full serve and swing the racket up and forward at the ball.
- Bend as you toss
- Swing without a ball, slowly. Bend your knees as the tossing arm goes up, then push up and swing in one move.
- Move up when the push and the swing start together, with no wait between them.
- Hop the line
- Stand behind a line and swing without a ball, hopping over it: a quick bend, then a quick push up and over.
- Move up when you land over the line on every swing in one bounce.
- Serve to a count of three
- From the service line, count one as you toss, two as you bend, three as you push and hit. Keep the gaps even.
- Move up when sixteen of twenty tosses peak level with the rail.
- Toss in front
- Toss without swinging and let the ball land about a racket length in front of your front foot.
- Move up when twelve of fifteen land in front of your front foot.
- After your toss, your racket stops behind your head before you swing up. Good servers don’t stop there.
- Keep the racket moving from the toss to the hit, with no stop at the top.
- No stop at the top
- Sock then racket
- Swing a ball in a sock overhead in one loop, then make the same loop with your racket.
- 10 of each
- Move up when neither the sock nor the racket stops at the top on ten swings.
- Start behind your back
- From the service line, start with the racket already hanging behind your back, toss, and swing up as the ball leaves your hand.
- Toss and swing as one
- From the baseline at half pace, start the racket up as you toss, so the toss and the swing make one movement.
- Two words with no gap
- At full pace, say “up” as you toss and “hit” as you swing, with no gap between the two words.
- Start with the racket already behind your back and toss lower, so there is nothing to wait for at the top.
- Holding the trophy pose to get it right. The trophy is a moment you swing through, never a place to wait.
- The swing feels like one movement, and you hit the ball near the top of the toss.
- Film again and I’ll time it: from the trophy to the hit should take about a third of a second.
- Skilled servers take about a third of a second from the trophy to the hit.
- A stopped swing starts again from still and loses the speed your legs gave it.
- The racket is slowest at the top and fastest at the ball.
- You take a long time getting to the top, then rush the swing from there to the ball.
- Let the ball leave your fingers as your knees bend, then push up and swing in one go.
- Bend, then push and swing
- Serve at half pace with your weight on your back leg only, so there is one leg to time instead of two.
- Bending your knees twice: down, partway up, then down again. Bend once, and push up from there.
- Your knees bend as the ball goes up, and the swing starts the moment you push up, with no wait at the bottom.
- Film again and I’ll time your swing from the trophy to the hit: about a third of a second is the aim.
- A long wait at the bottom lets the spring in your legs fade before the swing can use it.
- The legs bend and spring back in one move, so their push carries into the swing.
- You steer the racket up from the drop instead of throwing it, so it reaches the ball slowly.
- Hold the racket lightly and let its head whip up to the ball, faster than your hand.
- Loose grip, let it whip
- Start with the racket already hanging down your back on a loose grip, and swing up from there.
- Squeezing the grip to hit harder. A tight hand slows the racket, and a loose one lets it speed up.
- You hear a louder swish at the hit, and the ball comes off faster for less effort.
- Film again and I’ll time your swing up from the drop: it should be quick and loose.
- A racket steered up to the ball arrives slower than one thrown at it, so the serve loses pace.
- The racket head falls behind you, then whips up to the ball faster than your hand moves.
- In your video the racket swings round your side as it falls, instead of hanging down your back.
- Let your elbow bend as the racket falls, so the racket head hangs down your back before you throw it up.
- Bend, then throw
- Move up when every throw peaks well above net height, your elbow leading.
- Throw it from the service line
- From the service line at easy pace, let the racket fall behind you and throw its head up at the ball.
- Kneel on one knee, start with the racket up behind your head, and serve, so only your arm does the work.
- Hoisting the elbow high and early to look right. Let it bend as the racket falls, and throw from there.
- You feel the racket head hang down your back for a moment before it swings up.
- Film again and I’ll check your elbow in the racket drop: bent into an L, with the racket hanging behind you.
- The racket has a shorter run at the ball, so it meets it slower and the serve loses pace.
- The elbow bends and points up as the racket falls, the way you’d throw a ball.
- In your video the racket ends up jammed against your back as it falls, with no room to swing.
- Keep the arm loose and let the racket fall away from your back, not pulled in against it.
- Loose arm, let it fall
- Pulling the racket down your back to feel a deep drop. A loose arm lets the racket fall by itself.
- The racket falls freely behind you without touching your back, and the swing up feels loose.
- Film again and I’ll check your elbow in the racket drop: bent, with room between the racket and your back.
- The swing up has to start slowly, so the racket meets the ball with less speed.
- The elbow points up, so the racket has room to hang behind you.
- Your hand stays above your elbow as your arm goes up, so you push the racket up rather than throw it.
- Let the racket hang behind you, your hand below your elbow, then throw it up at the ball.
- Hang it, then throw
- Throw an old ball overarm, high and far. A real throw puts your hand under your elbow without you trying.
- Gripping the racket tight to control it. A tight hand holds the racket up, so it never hangs.
- You feel the racket tip point at the court behind you before it swings up.
- Film again and I’ll check where your hand hangs in the racket drop: under your elbow.
- A racket pushed up at the ball travels a shorter way, so it arrives slower than one thrown.
- As the arm goes up, your hand hangs under your elbow and the racket tip points at the court.
- In your video your elbow has no give left at the hit, which slows the racket head as it meets the ball.
- Reach up with a long, loose arm, and let the racket head do the last of the reaching.
- Long and loose
- Hold the racket with three fingers and your thumb, and swing without a ball, letting the racket head lead.
- Locking the elbow to reach the ball. Reach with your legs and body, and keep the arm long but loose.
- Your arm feels long but loose at the hit, and the racket head snaps through the ball.
- Film again and I’ll check your arm at the hit: long, with a slight bend left at the elbow.
- The speed your legs and body built stops at your elbow, so less of it reaches the ball.
- A slight bend stays in the elbow at the hit, so the forearm can turn through the ball.
- In your video your hitting shoulder stays as high as the other, so the racket comes down across the ball.
- Point your tossing arm up at the ball, so your hitting shoulder sinks below it.
- Point up, shoulder down
- Move up when your hitting shoulder sits under your tossing one on every swing.
- Stand side-on and throw an old ball high overhead. A high throw tilts your shoulders for you.
- Bending at the waist to get the shoulder down. Tilt the shoulders as one piece, with your middle straight.
- Your hitting shoulder dips under the tossing one before the swing, and fewer serves find the net.
- Film again from behind and I’ll check your shoulders: the hitting one under the tossing one.
- With level shoulders the racket swings across the ball instead of up at it, so more serves find the net.
- The line through your shoulders tilts up towards the ball, so the racket swings up at it.
- In your video you lean back from the waist, usually to reach a toss that went behind you.
- Stand tall through your middle, and toss in front so you never lean back to reach.
- Tall middle, toss in front
- Toss lower and further in front, so the ball comes to you and you never reach back for it.
- Arching your lower back to reach a toss that drifted behind you. Move the toss in front, and stay tall.
- You stay tall through your middle, and the toss comes down in front of you instead of over your head.
- Film again from behind and I’ll check your shoulders: tilted, with your middle straight.
- Elite young players with low back pain had more sideways force through the lower back while serving.
- Your body stays straight and tilts as one piece, one shoulder above the other, rather than bending at the waist.
- In your video the ball leaves your hand below eye level, so it has further to climb and wanders more.
- Lift the ball with a straight arm and let it roll off your fingertips at head height or above.
- Straight arm, let go high
- Move up when twelve of fifteen leave your fingers at head height or above.
- Toss something heavier, like a small water bottle, to feel a slow lift instead of a flick.
- Flicking the ball from a bent elbow or wrist. Lift with a straight arm and let the ball leave your fingers.
- The ball leaves your fingers above your head and goes straight up without spinning.
- Film again and I’ll check where you let go: between eye level and the top of your head.
- A small error in your arm grows on the way up, so the toss peaks somewhere new each serve.
- Your tossing arm is straight and reaching up as you let go, so the ball starts high.
- You rise onto your toes before the ball leaves your hand, so you let go at the top of your reach.
- Let the ball go as your knees bend, heels down, then push up after it.
- Let go, then push up
- Toss from a bend
- Bend your knees with your heels down, toss from there, and catch the ball without rising.
- Move up when your heels stay down until the ball has left your fingers on twelve of fifteen.
- Toss with your weight on your back leg only, so there is one heel to keep down.
- Rising onto your toes to make the toss go higher. Lift higher with your arm, and let your legs wait their turn.
- Your heels are still down when the ball leaves your fingers, and the push up comes after.
- Film again and I’ll check where you let go: before your knees straighten, heels still down.
- Your legs finish pushing before the swing starts, so their push never reaches the racket.
- The toss finishes before the legs push, so their spring goes into the swing.
- Your tossing arm stays up through the swing, which holds your shoulders back from turning.
- As the racket starts up, pull your tossing hand down into your chest, as if tucking it away.
- Tuck the tossing arm
- Tuck as you swing
- Swing without a ball. As the racket starts up, pull your tossing hand down into your chest.
- Move up when your tossing hand reaches your chest as the racket passes your head, every swing.
- Half pace with a tuck
- From the service line at half pace, pull your tossing hand into your chest as the racket swings up.
- Swing without a racket, throwing an imaginary ball, and let your other hand fold in as the throwing hand goes up.
- Letting the tossing arm fall before the racket starts up. Keep it pointing at the ball until then, then tuck it.
- Your tossing hand reaches your chest as the racket passes your head.
- Film again and I’ll check your tossing arm: up until the racket starts, then tucked in.
- Less of your body’s turn reaches the racket, so your serve comes off slower.
- The tossing arm points at the ball until the racket starts up, then folds into your chest.
- In your video you wait for the ball at the top, so you meet it lower than you could.
- Toss to about a racket length above your reach, and start the swing as the ball peaks.
- Swing as it peaks
- Toss lower to start with, so the ball is still near its peak when the racket gets there.
- Tossing high to buy time. A high toss makes you wait, and waiting breaks the swing’s rhythm.
- You hit the ball soon after it peaks, and you stop waiting for it at the top.
- Film again and I’ll check how far the ball falls before you hit it: half a metre to a metre is the aim.
- Waiting at the top for the toss to come down takes some power out of the arm.
- Skilled servers let the ball fall from its peak before they hit it, about half a metre to a metre.
- You sink deep into your knees and wait at the bottom, so the spring in your legs fades.
- Bend only as far as you can push up from quickly, like a spring, never a squat.
- Quick bend, quick push
- Quick bend and throw
- Stand side-on, dip your knees quickly, and push up straight away into an overhead throw.
- Move up when every throw starts the moment your knees reach the bottom.
- Swing without a ball with your knees softly bent, and feel the push come from there.
- Sinking deep and sitting at the bottom. A deep, slow bend lets the spring fade before you push.
- Your knees bend and push up in one quick move, like a spring, and the swing starts as you rise.
- Film again and I’ll check your knee bend: knees over your toes, then straight up.
- A deep bend takes longer to push up from, so the legs can finish pushing before the swing begins.
- A quick bend, knees over your toes, and a fast push straight up into the ball.

### src/lib/analysis/phases.ts

- Film from the side or from behind, {…} back.
- Keep the whole body in frame from feet to racket.
- Hold the phone steady. Prop it on the fence if you can.
- Stance set, weight balanced, hands together
- Tossing arm at full stretch, ball released
- Deepest leg load, racket up behind you, tossing arm reaching up
- Racket drop
- Racket head falls behind the back
- Full extension, highest point of the swing
- Swing across the body, landing inside the court

### src/lib/analysis/progressions.ts

- In your video your tossing hand is already falling as the racket starts up, and your front shoulder falls with it.
- Keep pointing at the ball with your tossing hand until the racket starts up to it.
- Point at the ball
- Toss and point
- Toss, keep a finger pointing at the ball as it rises and falls, and catch it without swinging.
- Move up when you point all the way to the catch on twelve of fifteen.
- Half pace with the arm up
- From the service line at half pace, keep your tossing arm pointing up until the racket swings up to the ball.
- Hold two balls in your tossing hand. Toss one and keep the hand up, holding the other, until the racket starts up.
- Pulling the tossing arm down to start the swing. Start the swing with the racket, and let the tossing arm come down after.
- You can still see your tossing hand in front of you as the racket starts up.
- Film again and I’ll check your tossing arm: still pointing at the ball as the racket starts up.
- In your video you lean back to reach the ball, and meet it above or behind your head.
- Send the ball up in front of you, so it would land a racket length inside the baseline.
- Toss it out in front
- Toss in front
- Toss without swinging and let the ball land about a racket length in front of your front foot.
- Move up when twelve of fifteen land in front of your front foot.
- Toss onto a racket in front
- Lay your racket a racket length in front of your front foot, and toss so the ball lands on the strings.
- Move up when sixteen of twenty land on the strings.
- Serve and step into the court
- From the baseline, toss far enough in front that you have to step into the court to hit every serve.
- Stand a step inside the baseline and toss so you have to lean forward to reach the ball.
- Leaning back to reach a toss that went behind you. Move the toss, not your body.
- You land inside the baseline after the hit, and a toss you let fall lands in front of your front foot.
- Film again from the side and I’ll check where you hit the ball: in front of your front foot.
- You hold the racket like a frying pan, so the strings face the ball all the way up.
- Lead with the edge of the frame all the way up to the ball.
- Edge first, up to the ball
- Edge bounces
- With a hammer grip, bounce a ball on the racket edge, then alternate edge and strings.
- Move up when you can swap edge and strings twenty times without losing the ball.
- Edge-first swings
- No ball. Swing slowly, keeping the edge of the frame facing forward as the racket goes down behind you and up.
- Move up when the edge leads on every swing. A window or your shadow shows it.
- Service line edge serves
- From the service line, swing edge first and turn the strings to face the ball at the last moment before you hit it.
- Grip check points
- Play ten points and check your hammer grip before every serve, first and second.
- Stand side-on with the racket up behind your head. Bounce a ball up high and tap it over the net, edge of the frame first.
- Going back to holding the racket like a frying pan between serves. Check your grip before every ball and ignore where early serves land.
- At the top your palm faces the side fence, and the strings turn to the ball at the last moment.
- Film again and I’ll check your grip on the way up: the edge of the frame first, the strings last.
- Your toss peaks at a different height each time, so you rush some swings and wait on others.
- Lift the ball straight up and let go with open fingers, so it peaks about a racket length above your reach.
- Toss to one height
- Lift and let go
- Lift with a straight arm and open fingers, let the ball go between eye level and the top of your head, and catch it.
- Move up when the ball leaves your fingers above your head on twelve of fifteen.
- Move up when sixteen of twenty tosses peak level with the rail.
- Same height at full pace
- From the baseline at your normal pace, toss to the same height every time.
- One-serve points
- Play ten points with only one serve each, tossing to the same height every time.
- Toss something heavier, like a small water bottle, to feel a slow lift instead of a flick.
- Flicking the ball from a bent elbow or wrist. Lift with a straight arm and let the ball leave your fingers, not your palm.
- On most tosses you hit the ball soon after it peaks, without rushing or waiting.
- Film again and I’ll check your toss: it should peak about a racket length above your reach.
- In your video you lean or step to reach the ball, so your swing changes from serve to serve.
- Lift the ball up one straight line, so it would land on the same spot in front of your front foot.
- One straight line up
- Move up when you catch sixteen of twenty without moving your feet.
- Toss onto a racket
- Lay your racket on the court in front of your front foot. Toss without swinging and let the ball land on the strings.
- Move up when sixteen of twenty tosses land on the strings.
- One toss for two targets
- From the baseline, alternate serves down the middle and out wide with the same toss for both.
- Start with your tossing arm already raised to shoulder height, then lift it straight up from there and let go.
- Swinging the tossing arm across your body, which sends the ball behind your head. Keep it pointing up at the ball.
- A toss you let fall lands on the same spot in front of your front foot, and your feet stay still.
- Film again and I’ll check where your toss goes: up one line, to the same spot each time.
- You bend sideways at the waist as you hit, instead of tilting your shoulders.
- Reach up to the ball as tall as you can, as if it sits higher than it does.
- Reach tall to the ball
- Move up when the hitting shoulder dips under the tossing arm on every swing, with no bend at the waist.
- Fix the toss first. A toss that wanders makes you lean to reach it, and that bends you at the waist.
- Bending at the waist to get the shoulder down. The tilt comes from the shoulders, with the trunk straight, never from folding over the hips.
- You feel tall at the hit, with your hitting shoulder under the tossing arm and your middle straight.
- Film again from behind and I’ll check your upper body: tilted at the shoulders, straight at the waist.
- Your racket stays up by your head, so it never falls behind your back before you swing up.
- Let the racket tip fall towards the court behind you, then throw it up at the ball.
- Let the racket drop behind you
- Swing from behind your back
- Start with the racket hanging down your back, tip to the ground, on a loose grip, then swing up.
- Move up when every swing goes from behind your back to full reach without stopping.
- Throw from behind your back
- Start with your throwing hand down behind your back, where the racket hangs, then throw an old ball high and far.
- Move up when twelve of fifteen throws fly high and far from that start.
- Swing then serve
- From the baseline, alternate one swing with no ball and one serve. Let the racket fall as far behind you on the serve.
- Throw an old ball overhead, high and far. A good throw lets the racket arm fall behind you on its own.
- Bending the wrist or lowering the elbow to get the racket lower. Keep the grip loose and let the racket fall by itself.
- You feel the racket fall loose behind you and then whip up, instead of pushing up from your shoulder.
- Film again from the side and I’ll check your racket drop: the tip pointing down at the court behind you.
- Your elbow sinks below your shoulder before the swing, so your forearm does the work on its own.
- Throw the racket head up at the ball, as if lobbing it over a high fence.
- Throw the racket head up
- Move up when twelve of fifteen throws peak well above the net.
- Toss one and throw one
- Hold a ball in each hand. Lift one with the tossing hand while the other hand throws its ball into the box.
- Move up when sixteen of twenty throws land in the box.
- Racket-up serves
- From the service line, start with the racket up behind your head, elbow at shoulder height, then toss and serve.
- Move up when sixteen of twenty land in the box with your elbow at shoulder height.
- Half-pace serves
- From the baseline at half pace, use your full serve and swing the racket up and forward at the ball.
- Kneel on one knee, start with the racket up behind your head, and serve, so only your arm does the work.
- Lifting the elbow high too early, to look right. Throw the racket head up at the ball and let the elbow follow.
- The serve feels like a throw, with your elbow up at shoulder height as the racket falls.
- Film again and I’ll check your elbow as the racket falls: at shoulder height or above.
- In your video your chest is already facing the net as the racket starts up, so your arm swings on its own.
- Keep the logo on your shirt facing the side fence until the racket starts up, then turn to the net.
- Logo to the side fence
- Seated serves
- Sit side-on on a bench and serve into the fence with the racket already up.
- Move up when twelve of fifteen reach the fence from the bench.
- Move up when your hips turn before your chest on all ten. A window shows it.
- Stay sideways longer
- From the service line, serve into the box while staying sideways for longer than feels natural.
- Turn your chest late
- From the baseline at half pace, let your chest turn only as the racket comes up to the ball.
- Throw a ball overhead from side-on, letting your chest turn only as your arm comes through.
- Taking "stay sideways" to mean never turn. Your chest still turns to face the net as you hit, only later.
- The side fence stays in front of your chest until the racket starts up, and then you turn.
- Film again and I’ll check when your chest turns: only as the racket comes up to the ball.
- You bend your knees but don’t push up out of the bend, so your arm does all the work.
- Serve deep enough to reach the back fence, pushing up off the court with your legs to do it.
- Send it to the back fence
- Move up when your legs start every throw before your arm does.
- Long serves
- From the service line, serve so the ball travels as far as it can past its first bounce.
- Serve hard into a fence from a few metres away with no target, so a miss stops mattering.
- Hitting hard with only your arm. A tense arm swings slower, so let your legs and hips start the swing.
- Your feet leave the ground as you hit, and you land inside the baseline.
- Film again and I’ll check your legs: a push up off the court that starts before the swing.
- You hit the ball below your full reach, with your arm or your body still bent.
- Hit the ball at the highest point your racket can reach, with your arm fully stretched.
- Hit it at full reach
- Find your highest point
- Hold the racket at full stretch with a ball on the strings, then roll it off upwards to feel your highest point.
- Move up when the ball rolls off at the same top point ten times running.
- Land past the line
- From the baseline at most of your pace, serve and land past a line a step inside the court.
- If your toss is low, fix that first. You can’t reach high for a ball that never got there.
- Ducking your head, or reaching forwards for a toss that went too far in front. Toss up, then hit up.
- You feel the hit at the top of your stretch, and more serves clear the net with room to spare.
- Film again and I’ll check your reach: your arm straight up, and the ball at the top of it.
- in that video
- I could judge only {…} of those serves for this fault. Film a few more to check the step.
- Move up when sixteen of twenty tosses fall onto the line.
- Move up when sixteen of twenty tosses brush the fence going up.
- Film {…} serves on this step. Move up when the fault is gone on {…} of them.
- Play it out
- Play ten points
- Box, line, fence
- Serve to three lengths
- Racket ahead on the court
- Into the court
- Racket on the court
- Eyes up on big points
- Start it hanging
- Double throw
- Sideways longer
- Turn late
- Find your top
- Push throws
- Push up and throw
- Hip lead turn
- Hips turn first
- Hit up and out
- Swing up from the service line
- One line toss
- Toss and catch
- Rail height toss
- Toss to a fence rail
- Swing as it turns
- Start the swing at the peak
- Shoulder over shoulder
- Point high and swing
- Land inside
- Push up and land inside
- Step-in toss
- Toss into the court
- One-beat finish
- Speed up after the trophy
- Edge-first serve
- Lead with the racket edge
- Head up hold
- Half pace, arm up
- One toss, two targets
- Swing, then serve
- Sock, then racket
- Sock then racket
- Service line, one, two, three
- Serve to a count of three
- Two words, no gap
- Two words with no gap
- Half pace, tuck the arm
- Half pace with a tuck
- Same height, full serve
- Toss one, throw one
- Push up, land inside
- Chin up after contact
- Listen for the bounce
- Tall serves from the service line
- Eyes up on first serves

### src/lib/analysis/slowMotion.ts

- Your phone filmed this in slow motion at {…}, so every timing here is real time.
- The ball’s fall shows slow motion at {…}, so every timing here is real time.

### src/lib/analysis/spatial.ts

- Rest it on something steady {…}, {…} to your side.

### src/lib/analysis/stepSetup.ts

- Behind the baseline
- At the service line
- On a bench, side-on
- Beside a fence
- Behind a line on the court
- Anywhere with room to swing
- no ball
- one ball to toss
- old balls to throw
- a basket of balls
- one ball on your racket
- a ball in a sock
- catch it
- onto the strings
- onto the line
- brush the fence
- into the box
- past this line
- runs on
- middle and wide
- high and far
- the fence
- Toss and point
- Your finger points at the ball until you catch it.
- Point and hold
- Your finger still points up as the racket starts.
- Half pace with the arm up
- Your tossing arm is still up as the racket swings up.
- Toss in front
- The ball lands a racket length in front of your foot.
- Toss onto a racket in front
- The ball lands on the strings.
- Toss into the court
- You move up and forward, and land inside the baseline.
- Serve and step into the court
- You step into the court on every serve.
- Edge bounces
- You swap edge and strings without losing the ball.
- Edge-first swings
- The edge of the frame leads every swing.
- Service line edge serves
- The strings turn to the ball only at the hit.
- Lead with the racket edge
- The strings never face the sky on the way up.
- Grip check points
- A hammer grip before every serve, first and second.
- Lift and let go
- The ball leaves your fingers above your head.
- Toss to a fence rail
- The ball peaks level with the rail.
- Swing at every toss
- You swing at every toss, the bad ones too.
- Same height at full pace
- Every toss peaks at the same height.
- One-serve points
- One serve a point, the same toss height each time.
- Toss and catch
- You catch it without moving your feet.
- Toss onto a racket
- One toss for two targets
- The same toss for the middle and out wide.
- Baseline toss
- The ball lands on the baseline.
- Fence line toss
- The ball brushes the fence on its way up.
- Fingertip release
- The ball rolls off your fingertips with your arm straight.
- Toss from a bend
- Your heels stay down until the ball has gone.
- Point high and swing
- Your hitting shoulder dips under the tossing arm.
- Tall serves from the service line
- Your hips stay under your shoulders as you hit.
- Swing from behind your back
- One swing from your back to full reach.
- Throw from behind your back
- The ball flies high and far from that start.
- Let the racket fall
- The racket tip points at the court behind you.
- Swing then serve
- The racket falls as far on the serve as on the swing.
- Overhead throws
- Each throw peaks well above the net.
- Toss one and throw one
- The thrown ball lands in the box.
- Racket-up serves
- In the box, with your elbow at shoulder height.
- Half-pace serves
- The racket swings up and forward at the ball.
- Loose overarm throws
- Your hand turns over after the throw by itself.
- Swish at the ball
- The swish is loudest out in front of you.
- Loose arm serve
- Your arm straightens only as you reach the ball.
- Throw it from the service line
- The racket head is thrown up at the ball.
- Ball in a sock
- The sock never stops on its way round.
- Tuck as you swing
- Your tossing hand reaches your chest as the racket passes your head.
- Half pace with a tuck
- Your tossing hand tucks in as you swing up.
- Seated serves
- The ball reaches the fence from the bench.
- Hips turn first
- Your hips turn before your chest does.
- Stay sideways longer
- You stay sideways longer than feels natural.
- Turn your chest late
- Your chest turns only as the racket comes up.
- Push up and throw
- Your legs start the throw before your arm.
- Back-leg serves
- You push up off your back leg into the ball.
- Long serves
- The ball runs on far past its bounce.
- Bend as you toss
- The push and the swing start together.
- Serve to a count of three
- Even gaps between one, two and three.
- Hop the line
- You land over the line in one bounce.
- Quick bend and throw
- No wait between the dip and the throw.
- Sock then racket
- Neither the sock nor the racket stops at the top.
- Start behind your back
- You swing up as the ball leaves your hand.
- Toss and swing as one
- The toss and the swing are one movement.
- Two words with no gap
- No gap between “up” and “hit”.
- Find your highest point
- The ball rolls off at the same top point.
- Swing up from the service line
- You swing up, and the ball still lands in the box.
- Land past the line
- The ball lands past the line.
- Start the swing at the peak
- You meet the ball as it starts to fall.
- Play ten points
- Every serve keeps the change you’re working on.
- Serve to three lengths
- Two in each length, every round.

### src/lib/analysis/stillEvidence.ts

- How long the arm stays up runs from the toss to the hit, and a still holds one moment of it.
- Which way the net is comes from the whole swing, so one frame can’t say in front from behind.
- A full drop and a shallow one leave the hand at nearly the same height on the drop still; the racket, which tells them apart, isn’t drawn from the clip.
- A rise runs from the knee bend to the hit, and a still holds one of the two moments.
- The tossing hand’s wander is a path, and a still holds one point of it.
- From the side the chest turns towards the lens, which narrows the shoulders by a few pixels and moves nothing a player can see.
- From the side the trunk bends along the line the camera looks down.
- The palm’s direction is read from a few hand landmarks, too small on a still to draw honestly.

### src/lib/analysis/targetShape.ts

- Where the ball leaves your hand, against your own height
- How high the toss climbs, against your own height
- Your leg at the trophy, from the side
- Your shoulders, seen down the line of them
- Your hitting arm at the racket drop, from the side
- Where you meet the ball, against your own height
- Your hitting arm at contact, from the side

### src/lib/analysis/tiers.ts

- Getting it in play
- Reliable first serve
- You can hit spin on demand
- league or open
- The serve wins you points

### src/lib/analysis/timings.ts

- {…} on a cold start, which includes the 57 MB download
- About {…} for {…} serves on this phone
- About {…} on this phone
- {…}, with the first download.
- {…}, plus the first download.
- {…}. After a few serves I’ll know this {…}’s own pace.
- About a minute or two, plus the first download
- About a minute or two

### src/lib/analysis/twoFixes.ts

- This is also why {…}. Fix this first, and that often sorts itself out.
- Fix this first: it often sorts out {…} too.

### src/lib/analysis/verdict.ts

- I couldn’t see enough of you
- Keep your whole body in frame for the entire serve, from your feet to the racket at the top.
- Move the camera back a few steps instead of zooming in.
- That clip is too short to read
- The swing lasts about a fifth of a second, so a normal clip only catches it two or three times.
- Film in slow motion, which catches the swing many times over.
- Your racket arm blurred out
- Film in brighter light. Indoors or at dusk the camera keeps its shutter open longer, which blurs a fast arm.
- Slow motion fixes it too, because each frame gets a shorter exposure.
- I couldn’t work out where the camera was
- Rest the phone on something steady {…}, {…} to your side.
- Keep it still. If the phone moves, every measurement moves with it.
- Your video has too few frames a second
- The swing lasts about a fifth of a second. At 25 frames a second or fewer, I miss too much of it to follow.
- Set the camera to 30 frames a second or more, or film in slow motion.
- I couldn’t read that clip
- Film side-on from {…} away, {…}, with your whole body in frame.
- Bright light and slow motion fix most of what goes wrong.
- Watch your elbow and wrist
- Your palm faces the sky under the racket. Serving that way loads your elbow and wrist more, for no extra speed.
- Watch your lower back
- Your upper body tips sideways as you hit. That bend loads your lower back, serve after serve.
- Watch your shoulder
- You reach high without letting the racket fall behind you first, so your shoulder does the extra work.
- each of your last {…} sessions
- {…} of your last {…} sessions
- Your palm has faced the sky under the racket
- Your upper body has tipped sideways as you hit
- You have reached high without the racket falling behind you
- {…} in {…}.
- Your palm has stopped facing the sky under the racket
- Your upper body has stayed upright as you hit
- Your racket has fallen behind you before you reach
- {…} on your last {…} trips.
- your elbow and wrist
- your lower back
- your shoulder
- I’ve warned you about {…} in {…}.
- Also in {…} of your {…} before this one.
- less than a tenth of a second
- about a tenth of a second
- about two tenths of a second
- more than a quarter of a second
- Your legs pushed up first and your arm followed {…} later, so your legs added speed to the racket.
- Your legs and arm moved at almost the same moment, too close for me to say which went first.
- Your arm swung {…} before your legs finished pushing up. Let the legs start the swing.
- Your grip turns the palm up under the racket
- The strings face the sky, so your arm can’t turn through the ball. Turn your hand so the racket’s edge leads up.
- Your toss height is too low
- You bend your arm or rush the swing to meet it. Toss so the ball peaks above your racket at full reach.
- Your toss height is too high
- You wait for the ball to come down, and your swing slows. Toss so it peaks near the top of your reach.
- Your toss line wanders
- You move to the ball instead of standing under it. Let go of it at the same point every serve.
- Your toss line drifts forwards and back
- You reach for some serves and crowd others. Send the ball up the same distance in front every time.
- Your toss line drifts sideways
- You chase the ball across your body. Send it straight up from your hand, over the same spot every time.
- Your upper body bends sideways
- You hit lower, and your lower back takes the strain. Stay tall through the hit, chest up.
- Your hitting elbow sits too low
- Your forearm does the swinging instead of your whole arm. Lift the elbow to shoulder height as the racket drops.
- Your racket drop stops too high
- The swing starts halfway up and meets the ball slower. Let the racket head fall behind your back first.
- Your chest turn comes too early
- Your legs and body add nothing to the swing. Keep your side to the net until the racket drops.
- Your serve has no leg push
- Your arm does the work your legs should. Bend your knees, then push up into the ball.
- The arm goes first
- The serve relies on arm strength alone. Let your hips turn first, then your shoulders.
- The strings meet the ball flat
- You push the ball forward instead of driving across it. Turn your hand over through the hit.
- Your contact height is too low
- The serve has to climb before it can come down. Reach up and meet the ball at full stretch.
- Your tossing arm comes down early
- Your front shoulder follows it down, so you meet the ball lower. Keep the arm pointing at the ball until the racket starts up.
- Your contact point is over your head
- The toss goes up over your head instead of in front. Toss further forward, so you reach out to hit.
- One other thing shows up in this serve. It often clears once you fix these, so start here.
- {…} other things show up in this serve. They often clear once you fix these, so start here.
- a player still learning
- a club player
- a strong club player
- league or open
- a league player
- I’ve put the fixes in order for {…}
- your level
- Not on this one.
- Better this time.
- Still there.
- Worse this time.
- This fault is gone since your last serve.
- This fault is smaller than on your last serve.
- This fault looks the same as on your last serve.
- This fault is worse than on your last serve.
- Last serve: {…}. {…}
- Because {…}.
- Your racket fell further back behind you than on your last serve.
- Your racket fell less far back behind you than on your last serve.

### src/lib/analysis/voice.ts

- {…} words, over the {…} word ceiling
- more than {…} sentences
- opens with filler or a pleasantry
- "drop" is the racket drop: {…}
- a count used as a noun: {…}
- two narrators: the coach says I, not "{…}"
- raw measurement on screen: {…}

## Other words from src/lib

### src/App.tsx

- This report couldn’t be saved, because your {…} has run out of storage. Export your history from Settings, or free up space and try this video again.
- I couldn’t check that video
- Try again
- Film it again
- Or
- pick another video
- , or read
- how to film it
- Save refusal as test fixture
- Film a serve

### src/lib/accuracy.ts

- Forty lab serves
- My test serve’s
- my test serve’s
- My test serve
- my test serve
- (the lab serves)
- {…}% of your height

### src/lib/baseline.ts

- let the ball go higher
- let the ball go lower
- hold the tossing arm up longer
- bring the tossing arm down sooner
- lift the toss further off line
- lift the toss straighter
- bend the knees further
- bend the knees less
- sink the hitting shoulder lower
- keep the hitting shoulder higher
- drive up further off the legs
- push up less off the legs
- take the racket hand lower behind you
- keep the racket hand higher behind you
- open the hitting elbow wider at the racket drop
- fold the hitting elbow tighter at the racket drop
- hang the hand under the elbow longer
- hang the hand under the elbow for less time
- take longer from the racket drop to the ball
- take less time from the racket drop to the ball
- meet the ball higher
- meet the ball lower
- let the ball fall further before you hit it
- hit the ball nearer the top of the toss
- meet the ball with a straighter arm
- meet the ball with a more bent arm
- meet the ball further in front
- meet the ball further back
- spend longer from the trophy to the ball
- spend less time from the trophy to the ball
- than usual
- than on your earlier best
- , closer to the target
- , further from the target
- , still on target
- I saw you **{…}** {…}{…}.
- I saw you match your earlier best on **{…}**.

### src/lib/bestServe.ts

- This reading is as good as your best serve.
- Closer than last time.
- Further than last time.
- Your best serve read the same here: {…}.{…}
- Your best serve read {…} here, this one {…}.{…}

### src/lib/bests.ts

- {…}: "{…}" for the first time.

### src/lib/billing/client.ts

- No connection. Try again when you have signal.
- I couldn’t start the checkout. Try again in a minute.
- There is no Plus on this device.
- I couldn’t open your billing. Try again in a minute.

### src/lib/calendar.ts

- Serve practice: {…}
- Serve practice
- PRODID:-//Serve Coach//Week plan//EN

### src/lib/clipLabel.ts

- Your clip

### src/lib/courtMove.ts

- Keep serving like this

### src/lib/courtPlan.ts

- Swing your arms loose and shadow a few serves, then serve easy at half pace.
- Serve freely, then film one to see where you are.
- Film {…} serves to check the first drill’s step.
- Serve freely and let the drill settle in.

### src/lib/drillLoop.ts

- After {…}, this serve moved towards the target, past your usual spread. A good sign, so film a few more to be sure.
- After {…}, this serve moved away from the target, past your usual spread. One serve can, so film a few more.
- After {…}, this serve moved past your usual spread but stayed on target. It changed, but the fault is still there.
- After {…}, this serve sits inside your usual spread, so I can’t see a change yet.
- After {…}, I don’t know your usual spread for this yet, so this is one serve’s read.
- After {…}, this serve came back clean of it. I don’t know your usual spread yet, so it is one serve.
- After {…}, this serve still shows it. I don’t know your usual spread yet, so it is one serve.
- After {…}, I couldn’t read this on this serve, so I can’t say if the drill moved it.
- Moving the right way
- Moving the wrong way
- Changed, but still there
- No change yet
- Too soon to tell
- Gone on this serve
- Still there on this serve
- I couldn’t read it
- Film {…} serves to check this step of {…}.
- Film your next serve side-on, whole body in the picture, so I can read it.
- Keep at {…} next session, then film {…} serves to check it.

### src/lib/engineDownload.ts

- The download stopped. Check your connection and try again.
- The coach isn’t on this {…} yet
- Connect to the internet once, on Wi-Fi if you can, and the coach downloads ({…} MB).
- After that it works with no signal at all.
- The coach’s download stopped
- Check your connection and try again.
- On Wi-Fi the {…} MB takes a minute or two.
- I couldn’t start the coach
- Reload the page and try again.
- If it happens again, check this browser is allowed to store data for this site.

### src/lib/faultRows.ts

- Still there on your last serve
- Still there on all of your last {…} serves
- Gone on your last serve
- Gone on all of your last {…} serves
- Gone on {…} of your last {…} serves
- , and it’s showing up less
- , and it’s showing up more
- moves you up from step {…} of {…}
- moves you up a step
- You’re on step {…} of {…}.
- {…}. Film a check: {…} of {…} like this {…}.
- {…}. Gone on {…} of {…} in a check {…}.

### src/lib/figure/modelCredit.ts

- Model serve: motion capture from Durlind, Martinez-Hernandez and Assaf (2025), University of Bath Research Data Archive, doi:10.15125/BATH-01454, CC BY 4.0. Reduced to joint centres and filmed with a virtual camera.
- Landing serve: "Saque con pelota" by Dardo 86 7, Wikimedia Commons, CC BY-SA 3.0. Trimmed to the serve and re-encoded; the trimmed copy is shared under the same licence.

### src/lib/figure/modelView.ts

- seen from the side
- seen from an end of the court
- seen at an angle

### src/lib/firstSecond.ts

- A pro’s second serve runs about {…} slower than their first.
- Your second serve runs about {…} slower than your first. {…}
- Your second serve is the quicker one. {…}
- Your two speeds overlap, so the gap between them is still unclear. {…}

### src/lib/fixGoal.ts

- Because {…}.

### src/lib/framing/access.ts

- **Film with your camera app** instead. This browser can’t show the camera here.
- **Allow the camera** for this page, or film with your camera app and pick the video.
- **Film with your camera app** instead. I couldn’t find a camera on this device.
- **Close your other camera apps**, then open the camera here again.
- **Film with your camera app** instead. The camera didn’t start here.
- **Open the camera again** once you have signal. The coach needs a one-time download first.

### src/lib/framing/camera.ts

- To time your serve, stand the phone {…} back, on its side.
- Your camera is filming in slow motion.
- For slow motion, film in your camera app and upload the clip.
- camera last {…} at {…}

### src/lib/framing/filmLines.ts

- Stop and check this practice
- Stop and check this serve
- Cancel the countdown
- Record a whole practice
- Start hands-free
- Record the serve
- The coach needs this to check any video. It only downloads once.
- Recording your practice. Serve as many as you like, then stop (up to {…} minutes).
- Recording. Serve, and I stop by myself once {…} over.
- the serve is
- {…} serves are
- Recording. Serve, then stop.
- Nothing records until you press record. Your video stays on this {…}.

### src/lib/framing/handsFree.ts

- Recording in {…} seconds

### src/lib/framing/judge.ts

- **Step into the shot** where the camera can see all of you.
- **Turn the phone upright** and step back until your head and feet both fit.
- **Move the phone closer** until you fill the picture. I need to see your racket hand to check the swing.
- **Move into better light** where the camera can see your shoulders and hips.
- **Tilt the phone up** until your head fits, with room above your racket.
- **Tilt the phone down or step back** until your feet fit. I measure everything against your height.
- **Turn the phone on its side** for a speed. Upright, the ball leaves the picture before I can time it.
- **Move the phone further back**, {…} from you. From nearer, the ball is out of the picture too soon to time.
- **Turn the phone towards the net**, so you stand in the half of the picture away from it. The ball flies through the other half.
- **Move the phone closer** until you fill the picture from head to feet.
- **Move the phone round to your side**, {…}. From the front, I can’t see how far in front you hit.
- **Straighten up, and check the phone is level.** One of the two is leaning and I can’t tell which.
- **Film from here.** I can see all of you, from a good angle.
- **Film from here.** Keep the net side clear for the ball, and expect a rougher swing check from this far.
- **Stand where you will serve** and hold still while I look.

### src/lib/glossary.ts

- The moment before the swing: racket up behind you, knees bent, tossing arm still reaching for the ball.
- Racket drop
- The racket head falling behind your back in the moment before you swing up to the ball.
- How your feet stand as you serve. Pinpoint brings the back foot up to the front one; platform keeps them apart.
- Firing order
- Whether your legs push up before your racket arm swings. Legs first hands their speed on to the racket.
- Your score
- Every part of your serve, checked against studies and put into one number. A good serve scores about {…}; no coach has reviewed the scale.
- Likely range
- The speed a radar would read off your racket probably falls in this range. On simulated serves it did, nineteen times in twenty.
- A good serve
- A real serve recorded in a sports lab, turned to face the way you did in your video. That player’s serves score about {…} here.
- Six moments: ready, toss, trophy, racket drop, contact and finish. Each sets up the next, so fixes start at the first that goes wrong.
- Half pace
- Half your full swing speed. Slow enough to feel each part of the serve, with the same shape as your full one.
- Service line
- The line across the court halfway between the net and the baseline. It’s the back edge of the boxes you serve into.
- The line at the back of the court. Every serve in a match starts from behind it.
- Standing with your side to the net and your front shoulder towards it, the way every serve starts.
- Hammer grip
- Holding the racket the way you’d hold a hammer, edge first. Coaches call it the continental grip, and the serve needs it.
- A real serve recorded in a sports lab and shown from the side. That player’s serves score about {…} here.

### src/lib/graduation.ts

- Your grip
- Toss height
- Toss line
- Leg push
- Upper body
- Racket drop
- Hitting elbow
- Chest turn
- Arm timing
- The racket face
- Contact height
- Contact point
- Tossing arm
- the grip
- the toss
- the legs
- the racket drop
- the timing of the swing
- This part of your serve
- not seen
- {…}: {…} on {…} of your last {…} serves, over {…} sessions.
- Next: {…}.
- Keep filming to hold it.
- Time to re-check {…}: film {…} serves and see if {…}.
- it stays good
- the fault stays away

### src/lib/guidedSet.ts

- I couldn’t judge that one for this drill, so it doesn’t count. {…}.
- , {…} of {…} without the fault so far
- Not yet{…}. {…}.

### src/lib/interrupted.ts

- Your last check stopped part way, most likely because the screen locked. Pick the video again to check it.

### src/lib/landing.ts

- All serves

### src/lib/launch.ts

- It left the racket {…}.
- Likely {…} either way.
- Likely between {…} and {…}.
- A flat serve leaves lower than a kick, so I leave this out of your score.
- Your {…}s leave the racket higher than your {…}s.

### src/lib/lookFor.ts

- Feet set side-on, weight balanced, both hands together.
- Tossing arm straight up, the ball leaving your fingers above your head.
- Knees bent, racket up behind you, tossing arm still reaching up.
- Racket head falling behind your back, elbow up.
- Arm at full stretch, the ball met at your highest point.
- Racket swinging across your body, landing inside the court.

### src/lib/milestones.ts

- A fault fixed
- {…} fixed: not seen on {…} of your last {…} serves.
- Film a few more serves to see a fault go.
- {…}: gone on {…} of your last {…} serves. {…} of {…} fixes it.
- {…}: still there on {…}. {…} clean of {…} fixes it.
- your one serve so far
- all of your last {…} serves
- Your typical serve reached {…} on {…}.
- Your typical serve is {…} {…} below {…}.
- More second serves in
- Second serves in: {…} on {…}, up from {…}.
- Second serves in: {…} last time, against {…} at the start. Not clearly more yet.
- Second serves in: {…}. Tag where they land next time to compare.
- Clearly faster
- Clearly faster than when you started, on {…}.
- Not clearly faster than your first session yet.
- Your speed still sits inside the range of your first session.
- Steadiest session
- Your steadiest session yet, on {…}: {…} points between your best serve and your worst.
- Your first basket is still your steadiest: {…} points between your best serve and your worst.
- Typical serve {…}
- {…} of {…} reached
- {…} Your typical score is about where you started.

### src/lib/missLinks.ts

- into the net
- that went long
- that went wide
- that went {…}
- It showed on {…} of your {…} serves {…}, against {…} of your {…} that went in.
- I moved this up. {…}

### src/lib/moments.ts

- Not checked against a radar.
- Step passed
- You passed {…}. Now on {…}, step {…} of {…}.
- Your best session yet
- {…} sessions in a row
- {…}, and you filmed every trip.
- Goal reached
- Faster than where you started: {…}. {…}
- {…} of {…} second serves in, from {…}. By your own tags.
- {…} of {…}
- where you started
- Fault fixed
- New fastest serve
- New best position
- First serve filmed
- Your history starts here. Film again next time you play and I can start comparing.
- {…}: {…} on {…} of your last {…} serves.
- not seen
- {…} came up less often.
- {…} came up more often.
- in one session
- , level with your fastest ever
- Last week
- Week of {…}
- Fastest serve {…}{…}. {…}

### src/lib/ownGood.ts

- on {…}
- Your serve {…} had this right, so your body can already do it.

### src/lib/phrases.ts

- You’ve passed this step.
- You’ve passed the last step of this drill.
- Stay on this step for now.
- Move up a step
- Check it yourself:
- Fault gone on {…} of {…} {…}.

### src/lib/placement.ts

- four to five metres
- level with the baseline
- at about waist height
- six to seven metres
- with you in the half of the picture away from the net

### src/lib/planCopy.ts

- Everything I measured
- Every part of your serve scored, with every measurement and every drill as well as the first fix.
- Side by side
- Your serve beside a model serve or your own best, at the same moment.
- A plan in steps
- Your goal broken into steps, the next session on court, and when to move up.
- Whole practices
- A long practice video checked serve by serve, with numbers for the whole practice.
- Speed over time
- Your serve speed each time you play, and first serves compared with second serves.
- A page for your coach
- All your measurements, your plan and what to watch for, in one file to send your coach.
- All your past serves
- Reopen any serve you have filmed, not only your latest ones.
- Every serve checked, on your own device
- Your score and the one thing to fix first, with its drill
- Full results for the first serve you film
- Reopen your latest serves

### src/lib/pose/skeleton.ts

- Tossing elbow
- Knee bend
- Hitting elbow
- Arm extension
- Toss peak
- Aim for

### src/lib/practice.ts

- It’s also the least steady part of your serve, across {…}. That’s two reasons to work on it.
- {…} scores fine but changes the most, across {…}. Make it steady after you fix the one above.
- one round
- two rounds
- with slower tosses, catching each one
- in slow motion
- at half effort
- at half pace
- across your last {…} {…} serves
- {…} is improving, and you have drilled it {…}. The drill is working.
- {…} is still your lowest score {…}, but it is getting better. Keep going.
- {…} hasn’t improved after {…} of its drill. Take this one to a coach.
- {…} hasn’t improved after {…} of its drill. Work through the rest of its ladder before you take it to a coach.
- {…} hasn’t improved after {…} of its drill. Do it {…}, then film again.
- {…} was your lowest score on {…} serves, and you haven’t logged its drill. Start there.
- {…} was your lowest score on {…} of your last {…} {…} serves. Start here.
- {…} scores lowest {…} and hasn’t improved. Start here.

### src/lib/programme.ts

- Hold the racket in a hammer grip
- Get your toss height right
- Keep your toss line straight
- Keep your tossing arm up
- Move your contact point in front
- Add a leg push to your serve
- Keep your upper body tall as you hit
- Get a full racket drop
- Lift your hitting elbow to shoulder height
- Delay your chest turn
- Let your body lead your arm
- Turn the strings through the ball
- Raise your contact height to full reach
- Serve faster than your usual range
- My reading from your video, not checked against a radar.
- First serves for speed
- Stand the phone {…} back, {…}, and serve at full pace.
- Get more second serves in
- From second serves you tagged in or out; I can’t see the court. Spin keeps a second serve in, and one camera can’t show spin.
- Second serves, tagged
- Serve a basket of second serves. After each, tap second serve and where it landed.
- {…} second serves or more
- without this fault
- I’ll say so on the report when {…} of {…} come back {…}.
- You judge this one yourself. I have no served ball to read on this step.
- Keep it fixed for two sessions
- Film {…} serves in each of two sessions.
- I call it fixed when {…} of your last {…} serves come back {…}, across two sessions.
- Tag your second serves
- Tag at least {…} second serves, and where each landed.
- You will know when your second serves go in clearly more often than {…} in a session.
- Film your speed
- Film {…} first serves from the side.
- You will know when you serve clearly faster than this in a session: {…}.
- {…}, step {…} of {…}
- Pick up where you left off: {…}.
- Next on court: {…}.
- a week
- About {…} left if you get to the court {…} and pass a step each time.
- The session to beat: {…}.
- The session to beat: {…} second serves in.
- You picked this one.
- First in your plan, because fixing it often helps fix the others.
- Week {…}
- Weeks {…} to {…}
- Film {…} first serves from the side for a speed.
- Serve {…} second serves and tag where each landed.
- Step {…} of {…}: {…}.
- Beat {…} second serves in, from the ones you marked.
- Beat {…}. Not checked against a radar.

### src/lib/progress.ts

- your {…} serves all scored {…}
- your {…} serves scored {…} to {…}
- A week
- {…} in, a typical serve scores {…}, about where you started.
- {…} in: a typical serve scored {…} on {…}, and {…} on {…}.
- {…} in: a typical serve scores {…}, down from {…} on {…}.
- roughly every two weeks
- Your longest run yet: {…} sessions in a row.
- Your longest run was {…} sessions in a row.
- Your tightest gap yet: {…} points between your best serve and your worst.
- Your tightest gap so far is {…} points, set {…}.
- Your tightest gap yet was {…} points, set {…}.
- {…} points more consistent than your last practice.
- {…} points less consistent than your last practice.
- {…} sessions in a row, {…}.
- Your best session yet: a typical serve scored {…}.
- Your best session so far: a typical serve scored {…}, on {…}.
- Your best session yet: a typical serve scored {…}, on {…}.
- measured differently from your last serve
- vs your last serve
- up {…} on your last serve
- down {…} on your last serve
- about the same as your last serve
- the toss wandering further
- the toss steadier
- the toss higher
- the toss lower
- the racket hand lower behind you
- the racket hand higher behind you
- the elbow higher at the drop
- the elbow lower at the drop
- more push from the legs
- less push from the legs
- more sideways lean
- less sideways lean
- the palm turned further up
- the palm turned less
- more coil at the trophy
- less coil at the trophy
- into the net
- that went long
- that went wide
- Your serves {…} had {…}.
- Your second serve swings **a beat slower** from the racket drop to the ball. Swing it as fast as your first; spin keeps it in.
- You have filmed {…} serves this week, against about {…} in each of the four before.

### src/lib/routes.ts

- How sure I am
- Your serve
- Practice session
- Reading your serve
- Something stopped the read
- Serve Coach
- Every serve
- Sample report

### src/lib/samplePeek.ts

- Your arm stays straight in the racket drop
- Swing from behind your back

### src/lib/sampleServe.ts

- Dardo 86 7

### src/lib/secondServe.ts

- {…} of {…}

### src/lib/selfCheck.ts

- MP4, HEVC: what an iPhone records
- WebM, VP9
- WebM, VP8
- DEAD END records nothing playable
- storage {…} of {…} MB persisted {…}

### src/lib/selfRead.ts

- Let the ball go higher
- Let the ball go lower
- Tossing arm stayed up longer
- Tossing arm came down sooner
- Toss further off line
- Straighter toss
- Deeper knee bend
- Less knee bend
- Hitting shoulder lower
- Hitting shoulder higher
- More drive off the legs
- Less drive off the legs
- Racket hand dropped lower
- Racket hand stayed higher
- Wider elbow at the racket drop
- Tighter elbow at the racket drop
- Hand under the elbow longer
- Hand under the elbow less
- Longer from the drop to the ball
- Quicker from the drop to the ball
- Met the ball higher
- Met the ball lower
- Ball fell further before contact
- Ball met nearer its peak
- Tossed higher
- Tossed lower
- Straighter arm at the ball
- More bent arm at the ball
- Met the ball further in front
- Met the ball further back
- Longer from trophy to ball
- Less time from trophy to ball
- {…} than usual

### src/lib/serveCardScent.ts

- {…}, {…} in a row

### src/lib/serveGuess.ts

- a second serve, because the one before it missed
- a first serve, because the one before it was your second
- a first serve, because the one before it went in
- a first serve, because the ball left at your first-serve speed
- a second serve, because the ball left at your second-serve speed
- I think this was
- This may be

### src/lib/serveLinks.ts

- Your fastest serves
- your slower ones
- Your serves that go in
- your misses
- {…} **{…}** than {…}.

### src/lib/serveLoad.ts

- More serves filmed than usual
- Your serves are climbing
- {…}, and the same note on {…} keeps coming up. Build up over a few weeks.
- {…}{…}. Build up over a few weeks.
- this week

### src/lib/servePath.ts

- {…} has slipped back: the fault came back on {…} of your last {…} serves.
- {…} of {…} parts going well
- , {…} of them fixed
- Going well
- Working on, step {…} of {…}
- Working on
- Not seen yet

### src/lib/serveStory.ts

- Too unclear to score
- Your fastest so far
- Best of that session
- Second serve
- No sign of: {…}{…}
- A rough read

### src/lib/serveTagCopy.ts

- Down the T
- First serve
- Second serve
- in the net
- {…}. Add where it landed
- Landed {…}. Add first or second serve
- Looks like a {…}. Tell me how it went
- Tell me how this serve went (optional)

### src/lib/sessionPoints.ts

- your {…}{…}
- Where your {…} missing points go, over the {…} serves of your latest session.
- Across that session, fixing {…} would be worth about {…}, and {…} about {…}.
- Across that session, fixing {…} would be worth about {…}.

### src/lib/session/drive.ts

- Reading serve {…} of {…}…
- Taking pictures of your best and worst serves…

### src/lib/session/plan.ts

- about a minute
- under a minute
- {…} to {…}
- the sample
- every serve
- Speeds add {…}.
- Speeds add the ball’s flight to every serve read.
- {…} Film from {…} away for them to come out.

### src/lib/session/session.ts

- Your session

### src/lib/session/sessionCopy.ts

- As the session went on you started to {…}.
- {…} went from {…} at the start to {…} by the end.
- {…} {…} from the start of the session to the end.
- I couldn’t see any of these serves clearly enough to check them.
- One serve checked.
- {…} {…} on {…} of them.
- {…} Too few to judge the whole practice.
- {…} No fault showed on most of them.
- On {…} of the {…} serves where I could see it.
- On {…} of {…} serves.
- A typical score of {…}, the same as last session.
- A typical score of {…}, against {…} last session.
- Gone from most serves since last time: {…}.
- I left out one swing that wasn’t a serve.
- I left out {…} swings that weren’t serves.
- Too few serves checked to name a fault for this practice.
- No fault showed on most of your serves.
- Serve in shorter sets today, and rest between them.

### src/lib/sets.ts

- Best set of {…} {…}: {…} in.
- Aim: {…} of {…}.
- Set of {…} started: tap where each one lands.{…}
- Set of {…}: {…} in of {…}.{…}
- Set of {…} {…}: {…} in.
- That’s your mark to beat next time.
- You reached your aim of {…}.
- Your aim was {…}.
- Your best set of {…} yet.

### src/lib/share/coachContext.ts

- Where the ball landed, unless the player said so.
- The racket face and the spin. The racket is estimated from the hand, not tracked.
- Anything about pain or injury beyond the positions it reads off the body.
- Speed is an estimate from the video and hasn’t been checked against a radar.
- Typical score {…}, now {…}.
- Fastest serve {…}.
- Working on: {…}{…}.
- , step {…} of {…}
- {…}: named on {…} of {…} recent serves{…}.
- , and fading
- , and growing
- At {…} s, {…}: {…}, measured on the picture.
- a line
- an angle

### src/lib/share/coachShare.ts

- Serve report for my coach

### src/lib/share/reportCard.ts

- My serve
- Then and now
- These serves don’t measure as the same height. If someone else served in this clip, this comparison is two people, not one player’s consistency.
- Serve Coach
- How repeatable
- Across {…} serves
- {…} {…} too unclear to compare.
- serve was
- Serve #{…} scored {…}. Serve #{…} scored {…}.
- Wanders most
- Holds steadiest
- Every serve: {…}
- Measured on your {…} · the video never left it
- My basket
- My season
- Best serve
- Toughest serve
- Tightest basket
- Working on
- My trip
- THEN · {…}
- NOW · {…}

### src/lib/share/serveCard.ts

- Serve Coach
- a rough read
- {…}{…} serve, {…}. Measured on a {…}. The video never left it.
- likely {…}–{…}, no radar
- Working on

### src/lib/share/swingClip.ts

- Two serves, measured on a {…}. The video never left it.{…}
- One is a rough read.
- Then and now

### src/lib/speedCopy.ts

- To get a speed, film in slow motion or move the phone further back. At normal speed the ball leaves the picture in two frames.
- Film from the side to get a speed. From behind, the ball flies straight away from the camera.
- I couldn’t follow your toss, and I need it to measure distances in the picture. Keep the whole toss in shot.
- This video doesn’t carry the time of each frame, so I can’t time the ball.
- I lost the ball after the hit. Hold the phone sideways, move it further back and leave clear space on the net side.
- The clip stops right after the hit, so the ball had no flight to time. Keep filming until it lands.
- I saw the ball after the hit, but not clearly enough to give a speed I trust.
- kilometres an hour
- miles an hour
- About {…} {…}.
- Likely {…} to {…}{…}{…}.
- About {…}{…}{…} off the racket, likely {…} to {…}.
- about {…}{…}{…}, likely {…} to {…}
- New fastest serve
- Fastest serve
- Serving {…} than your last time on court: {…}, compared with {…}.
- Faster since you started: {…}, up from {…}.
- Slower than when you started: {…}, down from {…}.
- Your serves were all {…}, across {…} serves.
- Fastest serve {…}. Typical serve {…}, over {…} serves.
- Fastest serve {…}.
- I couldn’t get a speed from any serve in this practice. Hold the phone sideways, move it further back and leave clear space on the net side.

### src/lib/spokenTime.ts

- a tenth of a second
- an eighth of a second
- a sixth of a second
- a fifth of a second
- a quarter of a second
- a third of a second
- half a second
- two thirds of a second
- three quarters of a second
- a second
- no time at all
- about {…} tenths of a second

### src/lib/stepMotion.ts

- The model, from the racket drop up.
- The model’s toss, on its own.
- The model at half pace.
- The model, with no stop at the top.
- A throw, and the model only serves.
- Points played, which are whole serves the fault’s demo already plays.
- Serves aimed at places on court: the drawing shows where they land.
- A whole serve or swing with one thing to watch, which the fault’s demo already plays.
- A ball in a sock, and the model holds a racket.
- Served sitting on a bench, and the model stands.
- A hop over a line, which the model doesn’t make.
- A ball held or bounced on the racket, with no swing.
- Toss and point
- Toss in front
- Toss onto a racket in front
- Lift and let go
- Toss to a fence rail
- Toss and catch
- Toss onto a racket
- Baseline toss
- Fence line toss
- Fingertip release
- Toss from a bend
- Edge-first swings
- Swing from behind your back
- Swing then serve
- Racket-up serves
- Start behind your back
- Throw it from the service line
- Tuck as you swing
- Half pace with the arm up
- Lead with the racket edge
- Swing at every toss
- Let the racket fall
- Half-pace serves
- Turn your chest late
- Toss and swing as one
- Bend as you toss
- Tall serves from the service line
- Half pace with a tuck
- Two words with no gap
- Serve to a count of three
- Start the swing at the peak
- Throw from behind your back
- Overhead throws
- Toss one and throw one
- Push up and throw
- Loose overarm throws
- Quick bend and throw
- Play ten points
- Grip check points
- One-serve points
- One toss for two targets
- Serve to three lengths
- Long serves
- Land past the line
- Toss into the court
- Serve and step into the court
- Point and hold
- Service line edge serves
- Same height at full pace
- Point high and swing
- Hips turn first
- Stay sideways longer
- Back-leg serves
- Swing up from the service line
- Swish at the ball
- Loose arm serve
- Sock then racket
- Ball in a sock
- Seated serves
- Hop the line
- Edge bounces
- Find your highest point

### src/lib/storage/db.ts

- Your serve
- Keep filming
- This report was saved by an older version of the app, so some detail is missing.

### src/lib/storage/nudge.ts

- Safari deletes your serves after a week without a visit. Export them, add Serve Coach to your Home Screen, then restore them there.
- Moving over from Safari? Restore the backup you exported there.
- You haven’t saved a backup file in a while. If your browser clears your serves, only that file brings them back.

### src/lib/storage/protect.ts

- a lost {…}
- This browser gives me nowhere to keep a safety copy. A backup file is your one safeguard.
- No backup yet. Once you’ve filmed a serve, save one here: only a backup file survives {…}.
- {…} or Safari clearing this site
- {…} or a cleared browser
- My copy of {…} covers a damaged history or a mistaken clear; only a file survives {…}.
- a copy of {…} from {…}
- Your history is empty, and I have {…}. Restore it?
- Part of your history won’t open, and I have {…}. Restore it?

### src/lib/studioMarks.ts

- {…}° from upright

### src/lib/thenNowMark.ts

- {…}: on {…}, {…}; on {…}, {…}. Not seen on the later serve.
- {…}: on {…}, {…}; on {…}, {…}.
- {…}: on {…}, {…}; on {…}, {…}. Still one to work on.

### src/lib/tossPlaceCopy.ts

- about half a foot-length
- about one foot-length
- about one and a half foot-lengths
- about two foot-lengths
- over your front foot
- in front
- {…} to your {…} side
- Aim inside the dashed area: {…} to {…}. {…} of {…} tosses peaked there.
- {…} {…} your front foot
- in front of

### src/lib/tripCheck.ts

- in this practice
- fault gone on {…}
- still there on {…}
- {…} of {…} serves checked{…}.{…}
- {…} more to film.

### src/lib/weekPlan.ts

- Not seen on your last serve. Stay on this step until it holds across two trips.
- Film your next serve and see whether this reading moves.
