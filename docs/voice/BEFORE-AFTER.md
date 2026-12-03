# Every line that changed

Written by `node scripts/copy-before-after.mjs 5aa22364` (Voice V4.1), from
`docs/voice/COPY.md` at that commit and now. In each file, the lines that
went are on the left and the lines that came are on the right, in source
order. A rewrite is usually one of each on the same row. `{…}` is a value
filled in when the line is shown.

Mark any line on the right that still doesn’t sound like a person.

118 lines went and 242 came, in 28 files.

## src/components/ModelServe.tsx

| Before | After |
|---|---|
| A real serve from a motion capture lab, with the ball drawn in. A good one to learn from, not the only right one. | A real serve recorded in a motion-capture lab, with the ball drawn in. Good serves vary, and this is one to learn from. |

## src/components/PlanStrip.tsx

| Before | After |
|---|---|
| Your video as about {…} serves in a row: a sample checks {…}, spread over the start, middle and end. Every serve checks them all. | Your video as about {…} serves in a row: a sample checks {…} of them, from the start, middle and end. Checking every serve reads them all. |
| a sample checks | serves a sample checks |

## src/components/PracticeCard.tsx

| Before | After |
|---|---|
| average over | on average, over |

## src/components/ProgrammeSheets.tsx

| Before | After |
|---|---|
| Small figures: the model at each drill’s moment | The small figures show each drill on a model serve |
| , and your last serve by the check | , with your last serve beside the check |

## src/components/Trend.tsx

| Before | After |
|---|---|
| A dash means the change is too small to count: filming the same serve twice could give it. Some areas need a bigger change than others to count. | A dash means the change is too small to trust: filming the same serve twice could move it that much. |
| A longer bar means steadier serves: it grows as your best and worst serve in one video get closer. The number is the score gap between them | A longer bar means your serves in that video were more alike. The number is the gap between your best and worst score |

## src/components/statusLabels.ts

| Before | After |
|---|---|
| Plenty of easy speed to gain | Plenty to work on |

## src/lib/analysis/coaching.ts

| Before | After |
|---|---|
| Release height | Your release point |
| Tossing arm timing | You let go of the ball too low |
| Toss path steadiness | You let go of the ball too high |
| Toss height | Your tossing arm |
| How far the ball falls first | Your toss path |
| Knee bend at trophy | Your toss height |
| Shoulder tilt | Your toss is too low |
| Leg push | Your toss is too high |
| Racket drop | Your timing on the toss |
| Hitting elbow at drop | The ball falls a long way before you hit it |
| Hand under the elbow | Your knee bend |
| Time from racket drop to contact | Your knees barely bend |
| Hand height at contact | You bend your knees too deep |
| Ball height at contact | Your shoulder tilt |
| Arm extension at contact | Your shoulders stay level |
| Contact point in front | Your shoulders tilt too steeply |
| Time from trophy to contact | Your leg push |
| Shoulders turned past the hips | You never push up out of the knee bend |
|  | Your racket drop |
|  | Your racket hand stays too high in the drop |
|  | Your racket hand sinks too low in the drop |
|  | Your elbow in the racket drop |
|  | Your elbow folds too tight in the racket drop |
|  | Your arm stays straight in the racket drop |
|  | Your hand under the elbow |
|  | Your swing up from the drop |
|  | Your swing up from the drop is short |
|  | You swing up slowly from the drop |
|  | Your reach at the hit |
|  | You hit below full reach |
|  | You hit too high above your head |
|  | Your contact height |
|  | You meet the ball below full reach |
|  | You meet the ball too high |
|  | Your arm at the hit |
|  | Your arm is still bent when you hit |
|  | Your arm locks straight at the hit |
|  | Your contact point |
|  | You hit the ball over or behind your head |
|  | Your swing after the trophy |
|  | You rush the swing after the trophy |
|  | Your racket pauses at the top of the swing |
|  | Your hip and shoulder turn |

## src/lib/analysis/fixPlan.ts

| Before | After |
|---|---|
| {…} took you about {…} s, give or take {…} s. | {…}, you took {…}. |

## src/lib/analysis/lessons.ts

| Before | After |
|---|---|
| Skilled servers told to lower the tossing arm at a different time met the ball with a more bent hitting arm. | When skilled servers changed when their tossing arm came down, they met the ball with a more bent hitting arm. |
| Beginners wait at the top for the toss to come down, and pausing there takes some power out of the arm. | Waiting at the top for the toss to come down takes some power out of the arm. |
| The upper arm rolling over, as in a throw, gives the biggest share of racket speed, and it starts from the racket low behind you. | Most of the racket’s speed comes from the upper arm rolling over, as in a throw, and that starts with the racket low behind you. |
| Elite servers meet the ball at about one and a half times their height, beginners lower. | Strong servers meet the ball at about one and a half times their height. |
| How coaches teach it, not a measurement. | Coaches teach this; no study has measured it. |

## src/lib/analysis/missCoaching.ts

| Before | After |
|---|---|
| Keep the racket moving in one smooth loop, like swinging a ball in a sock. | After your toss, your racket stops behind your head before you swing up. Good servers don’t stop there. |
| One smooth loop | Keep the racket moving from the toss to the hit, with no stop at the top. |
| Count it out loud | No stop at the top |
| Swing without a ball, counting out loud: one as your arms go up, two at the top, three as you hit. | Sock, then racket |
| Move up when the gaps between one, two and three stay even, with no silence before three. | Swing a ball in a sock overhead in one loop, then make the same loop with your racket. |
| Racket arm a beat behind | 10 of each |
| From the service line, start your racket arm a beat after your tossing arm, so it is still moving as the ball peaks. | Move up when neither the sock nor the racket stops at the top on ten swings. |
| Half pace, keep the count | Start behind your back |
| From the baseline at half pace, keep the one, two, three on every serve, out loud or in your head. | From the service line, start with the racket already hanging behind your back, toss, and swing up as the ball leaves your hand. |
| Start with the racket already up behind your head and go straight into the drop and swing, so there is no top to wait at. | Toss and swing as one |
| Skilled servers take about a third of a second from the trophy to the hit, and children still learning about half a second. | From the baseline at half pace, start the racket up as you toss, so the toss and the swing make one movement. |
| A swing that slows at the top starts again from still, and loses the speed your legs built. | Two words, no gap |
| The racket keeps moving from the toss to the hit: slow at the top, fastest at the ball. | At full pace, say “up” as you toss and “hit” as you swing, with no gap between the two words. |
| Beginners wait at the top for the toss to come down, and pausing there takes some power out of the arm. | Start with the racket already behind your back and toss lower, so there is nothing to wait for at the top. |
|  | The swing feels like one movement, and you hit the ball near the top of the toss instead of waiting for it to fall. |
|  | Film again and I’ll time it: from the trophy to the hit should take about a third of a second. |
|  | Skilled servers take about a third of a second from the trophy to the hit. |
|  | A swing that stops at the top starts again from still, and loses the speed your legs gave it. |
|  | The racket keeps moving from the toss to the hit, slowest at the top and fastest at the ball. |
|  | You take a long time getting to the top, then rush the swing from there to the ball. |
|  | Your knees bend as the ball goes up, and the swing starts the moment you push up, with no wait at the bottom. |
|  | Film again and I’ll time your swing from the trophy to the hit: about a third of a second is the aim. |
|  | You steer the racket up from the drop instead of throwing it, so it reaches the ball slowly. |
|  | You hear a louder swish at the hit, and the ball comes off faster for less effort. |
|  | Film again and I’ll time your swing up from the drop: it should be quick and loose. |
|  | In your video the racket swings round your side as it falls, instead of hanging down your back. |
|  | You feel the racket head hang down your back for a moment before it swings up. |
|  | Film again and I’ll check your elbow in the racket drop: bent into an L, with the racket hanging behind you. |
|  | In your video the racket ends up jammed against your back as it falls, with no room to swing. |
|  | The racket falls freely behind you without touching your back, and the swing up feels loose. |
|  | Film again and I’ll check your elbow in the racket drop: bent, with room between the racket and your back. |
|  | Your hand stays above your elbow as your arm goes up, so you push the racket up rather than throw it. |
|  | You feel the racket tip point at the court behind you before it swings up. |
|  | Film again and I’ll check where your hand hangs in the racket drop: under your elbow. |
|  | In your video your elbow has no give left at the hit, which slows the racket head as it meets the ball. |
|  | Your arm feels long but loose at the hit, and the racket head snaps through the ball. |
|  | Film again and I’ll check your arm at the hit: long, with a slight bend left at the elbow. |
|  | In your video your hitting shoulder stays as high as the other, so the racket comes down across the ball. |
|  | Your hitting shoulder dips under the tossing one before the swing, and fewer serves find the net. |
|  | Film again from behind and I’ll check your shoulders: the hitting one under the tossing one. |
|  | In your video you lean back from the waist, usually to reach a toss that went behind you. |
|  | You stay tall through your middle, and the toss comes down in front of you instead of over your head. |
|  | Film again from behind and I’ll check your shoulders: tilted, with your middle straight. |
|  | In your video the ball leaves your hand below eye level, so it has further to climb and wanders more. |
|  | The ball leaves your fingers above your head and goes straight up without spinning. |
|  | Film again and I’ll check where you let go: between eye level and the top of your head. |
|  | You rise onto your toes before the ball leaves your hand, so you let go at the top of your reach. |
|  | Your heels are still down when the ball leaves your fingers, and the push up comes after. |
|  | Film again and I’ll check where you let go: before your knees straighten, heels still down. |
|  | Your tossing arm stays up through the swing, which holds your shoulders back from turning. |
|  | Your tossing hand reaches your chest as the racket passes your head. |
|  | Film again and I’ll check your tossing arm: up until the racket starts, then tucked in. |
|  | In your video you wait for the ball at the top, so you meet it lower than you could. |
|  | You hit the ball soon after it peaks, and you stop waiting for it at the top. |
|  | Film again and I’ll check how far the ball falls before you hit it: half a metre to a metre is the aim. |
|  | Waiting at the top for the toss to come down takes some power out of the arm. |
|  | You sink deep into your knees and wait at the bottom, so the spring in your legs fades. |
|  | Your knees bend and push up in one quick move, like a spring, and the swing starts as you rise. |
|  | Film again and I’ll check your knee bend: knees over your toes, then straight up. |

## src/lib/analysis/progressions.ts

| Before | After |
|---|---|
| Move up when the sock swings all the way through on all fifteen. | In your video your tossing hand is already falling as the racket starts up, and your front shoulder falls with it. |
|  | You can still see your tossing hand in front of you as the racket starts up. |
|  | Film again and I’ll check your tossing arm: still pointing at the ball as the racket starts up. |
|  | In your video you lean back to reach the ball, and meet it above or behind your head. |
|  | You land inside the baseline after the hit, and a toss you let fall lands in front of your front foot. |
|  | Film again from the side and I’ll check where you hit the ball: in front of your front foot. |
|  | You hold the racket like a frying pan, so the strings face the ball all the way up. |
|  | At the top of the swing your palm faces the side fence, and the strings turn to the ball only at the last moment. |
|  | Film again and I’ll check your grip on the way up: the edge of the frame first, the strings last. |
|  | Your toss peaks at a different height each time, so you rush some swings and wait on others. |
|  | On most tosses you hit the ball soon after it peaks, without rushing or waiting. |
|  | Film again and I’ll check your toss: it should peak about a racket length above your reach. |
|  | In your video you lean or step to reach the ball, so your swing changes from serve to serve. |
|  | A toss you let fall lands on the same spot in front of your front foot, and your feet stay still. |
|  | Film again and I’ll check where your toss goes: up one line, to the same spot each time. |
|  | You bend sideways at the waist as you hit, instead of tilting your shoulders. |
|  | You feel tall at the hit, with your hitting shoulder under the tossing arm and your middle straight. |
|  | Film again from behind and I’ll check your upper body: tilted at the shoulders, straight at the waist. |
|  | Your racket stays up by your head, so it never falls behind your back before you swing up. |
|  | Throw from behind your back |
|  | Start with your throwing hand down behind your back, where the racket hangs, then throw an old ball high and far. |
|  | Move up when twelve of fifteen throws fly high and far from that start. |
|  | You feel the racket fall loose behind you and then whip up, instead of pushing up from your shoulder. |
|  | Film again from the side and I’ll check your racket drop: the tip pointing down at the court behind you. |
|  | Your elbow sinks below your shoulder before the swing, so your forearm does the work on its own. |
|  | The serve feels like a throw, with your elbow up at shoulder height as the racket falls. |
|  | Film again and I’ll check your elbow as the racket falls: at shoulder height or above. |
|  | In your video your chest is already facing the net as the racket starts up, so your arm swings on its own. |
|  | The side fence stays in front of your chest until the racket starts up, and then you turn. |
|  | Film again and I’ll check when your chest turns: only as the racket comes up to the ball. |
|  | You bend your knees but don’t push up out of the bend, so your arm does all the work. |
|  | Your feet leave the ground as you hit, and you land inside the baseline. |
|  | Film again and I’ll check your legs: a push up off the court that starts before the swing. |
|  | You hit the ball below your full reach, with your arm or your body still bent. |
|  | You feel the hit at the top of your stretch, and more serves clear the net with room to spare. |
|  | Film again and I’ll check your reach: your arm straight up, and the ball at the top of it. |

## src/lib/analysis/twoFixes.ts

| Before | After |
|---|---|
| Fix your {…} first. {…} often follows from it. | This is also why {…}. Fix this first, and that often sorts itself out. |
|  | Fix this first: it often sorts out {…} too. |

## src/lib/analysis/verdict.ts

| Before | After |
|---|---|
| {…} in {…} of your last {…} sessions. | each of your last {…} sessions |
| That’s {…} in {…} of your last {…} sessions. | {…} of your last {…} sessions |
| The toss goes up over you, not in front. Toss further forward, so you reach out to hit. | {…} in {…}. |
| Fixes ordered for {…} | I’ve warned you about {…} in {…}. |
| This fault is closer to fixed than on your last serve. | The toss goes up over your head instead of in front. Toss further forward, so you reach out to hit. |
|  | a player still learning |
|  | a club player |
|  | a strong club player |
|  | league or open |
|  | a league player |
|  | I’ve put the fixes in order for {…} |
|  | your level |
|  | This fault is smaller than on your last serve. |

## src/lib/drillLoop.ts

| Before | After |
|---|---|
| After {…}, this serve moved past your usual spread but stayed on target. A change, not a fix. | After {…}, this serve moved past your usual spread but stayed on target. It changed, but the fault is still there. |
| After {…}, this serve sits inside your usual spread. No change I can trust yet, so keep going. | After {…}, this serve sits inside your usual spread, so I can’t see a change yet. |
| A change, not a fix yet | Changed, but still there |

## src/lib/faultDemoDials.ts

| Before | After |
|---|---|
| the racket head |  |
| the hitting elbow |  |
| the tossing hand |  |
| the ball |  |
| the hips |  |
| the head and shoulders |  |
| Seen from behind the baseline, where this fault shows. |  |
| the order the hips and shoulders fire in: a timing fault has no shape |  |
| a turn of the trunk about its own axis: under 0.05 body heights from the side, a corner or behind |  |

## src/lib/fixGoal.ts

| Before | After |
|---|---|
|  | Because {…}. |

## src/lib/fixturePlan.ts

| Before | After |
|---|---|
| A right-handed serve, filmed side-on, at 30 fps. |  |
| The everyday case. If this one disagrees, nothing after it matters. |  |
| The same player, same spot, in slow motion. |  |
| Says whether the engine reads one serve the same way at two frame rates. |  |
| The same player again, this time face-on or from behind. |  |
| Says whether the app leaves out the readings it can’t take, rather than guessing them. |  |
| A left-handed serve, filmed side-on, at 30 fps. |  |
| A left-hander isn’t a right-hander mirrored. The torso hides the other arm. |  |
| The left-hander, face-on or angled, at 60 fps. |  |
| The second hand from the second view, which no other clip covers. |  |
| A right-handed serve, side-on, with the feet out of frame. |  |
| Heights should come back marked approximate. That’s this clip passing. |  |

## src/lib/glossary.ts

| Before | After |
|---|---|
| Every area of your serve against published serves, in one number. Set it against your own serves; no coach has checked it. | Every part of your serve, checked against studies and put into one number. A good serve scores about {…}; no coach has reviewed the scale. |
| Where your speed off the racket, the one a radar reads, likely sits. Simulated serves fell inside nineteen times in twenty; no radar checked it. | The speed a radar would read off your racket probably falls in this range. On simulated serves it did, nineteen times in twenty. |
|  | A good serve |
|  | A real serve recorded in a sports lab, turned to face the way you did in your video. That player’s serves score about {…} here. |
|  | A real serve recorded in a sports lab and shown from the side. That player’s serves score about {…} here. |

## src/lib/planCopy.ts

| Before | After |
|---|---|
| Every part of your serve scored, every measurement and every drill, not only the first fix. | Every part of your serve scored, with every measurement and every drill as well as the first fix. |

## src/lib/samplePeek.ts

| Before | After |
|---|---|
| Hitting elbow at drop | Your arm stays straight in the racket drop |

## src/lib/session/sessionCopy.ts

| Before | After |
|---|---|
| Your {…} went from {…} at the start to {…} by the end. | {…} went from {…} at the start to {…} by the end. |
| Your {…} {…} from the start of the session to the end. | {…} {…} from the start of the session to the end. |

## src/lib/spokenTime.ts

| Before | After |
|---|---|
|  | a tenth of a second |
|  | an eighth of a second |
|  | a sixth of a second |
|  | a fifth of a second |
|  | a quarter of a second |
|  | a third of a second |
|  | half a second |
|  | two thirds of a second |
|  | three quarters of a second |
|  | a second |
|  | no time at all |
|  | about {…} tenths of a second |

## src/screens/InfoPage.tsx

| Before | After |
|---|---|
| points. A change of a few points can come from the camera, not your serve. | points. A change of a few points can come from the camera rather than your serve. |
| My test serves come from a lab with no ball in it, so I haven’t tested how reliable these are. | My test serves come from a sports lab with no ball, so I haven’t tested how reliable these are. |
| Serve Coach checks a tennis serve from a video and suggests what to work on. It’s a coaching aid, not a coach. | Serve Coach checks a tennis serve from a video and suggests what to work on. It helps you coach yourself; it doesn’t replace a coach. |

## src/screens/Progress.tsx

| Before | After |
|---|---|
| Your usual score each time you play, as a range, not one lucky serve. | Your usual score each time you play, as a range across your serves. |
| Each square is a serve, oldest first. Green means the fault wasn’t there; the box holds your last six. | The next step up is {…}: {…}, {…} {…} above your typical serve. |
| Based on your own serves, and more often than chance. It shows what goes together, not what causes what. | Your typical serve is in the top band. The work now is serving like this every time. |
|  | Fixing the first thing on your latest report would be worth about |
|  | Each square is a serve, oldest first, and the ones without the fault are green. The box holds your last six. |
|  | Found in your own serves, more often than chance would give. It shows what tends to go together; it can’t say what causes what. |

## src/screens/Report.tsx

| Before | After |
|---|---|
| On the left, your serve to play, then the moment that matters beside a good serve, with the part to fix in coral. On the right, what to work on and how. | On the left, your serve to play, then it next to a good serve, paused where the problem shows. On the right, what to work on and how. |
| The picture is your serve at the moment that matters, with the part to work on in coral. Under it, what to work on and how; further down, your serve next to a good one. | The picture is your serve, paused where the problem shows, with the problem area marked. Below it is what to work on and how, then your serve next to a good one. |
| The picture is your serve at the moment that matters, with the part to work on in coral. Under it, what to work on and how. | The picture is your serve, paused where the problem shows, with the problem area marked. Below it is what to work on and how. |
| , with the part to work on picked out | , with the problem area marked |
| I measured this video, but I don’t trust the results. Numbers from footage this hard to see look like real ones. | What does |
| Fixes ordered for club level | mean? |
| . Not your level? | A good serve scores about |
| The dashed outline is your best serve so far, lined up at the moment you hit the ball. | here, so |
| The dashed outline is your last serve, lined up at the moment you hit the ball. | is |
| This video came with the app, not from your {…}. | {…} points short of it |
| Measured on this device from {…} tracked frames. Nothing was uploaded. | 1 point short of it |
| Measured on this device. Nothing was uploaded, and the video is kept on this {…} only. | right on it |
| Measured on this device. Nothing was uploaded, and this video wasn’t kept. | past it |
| Measured on this device. Nothing was uploaded, and the video itself was never saved. | Why not 100? That would mean every part of your serve at the exact middle of its range, which no real serve does. |
|  | Most of the points you’re missing are in your |
|  | and your |
|  | Fix the first thing on this report and this serve would score about |
|  | That’s {…}. |
|  | The next step up is {…}: {…}. |
|  | This is the top band. The work now is serving like this every time. |
|  | I measured this video, but the footage was too hard to see for me to trust the numbers. |
|  | The feel: |
|  | After this step |
|  | You’ll know it’s working: |
|  | I’ve put the fixes in order for a club player |
|  | . Not you? |
|  | Your best serve so far is drawn in dashes, lined up at the moment you hit the ball. |
|  | Your last serve is drawn in dashes, lined up at the moment you hit the ball. |
|  | This video came with the app. It isn’t from your {…}. |
|  | Measured on this {…}. Nothing was uploaded. |
|  | Measured on this {…}. Nothing was uploaded, and the video stays on this {…}. |
|  | Measured on this {…}. Nothing was uploaded, and this video wasn’t kept. |
|  | Measured on this {…}. Nothing was uploaded, and the video was never saved. |

## src/screens/report/DrillCard.tsx

| Before | After |
|---|---|
| What good looks like | You’ll know it’s working: |
|  | When it’s right |

## src/screens/report/ShareChoice.tsx

| Before | After |
|---|---|
| An animated drawing of your swing, not your video. | An animated drawing of your swing, so your video stays private. |

## src/screens/report/SideBySide.tsx

| Before | After |
|---|---|
| Yours, {…}, without this fault | You on {…}, without this fault |
| A good serve, from a lab{…} | The sample serve |
| This serve, from its video | You, traced from your video |
| You, from your video | {…}: you {…}, {…} {…} |
| You, as tracked |  |
| {…}: you about {…} s, {…} about {…} s |  |
| : about |  |
| s |  |
| , give or take {…} s |  |
| Coral is what I saw on this serve. Lime is the same part on your own serve that had it right. |  |
| Coral is what I saw on you. Lime is where to get to. |  |
| The good serve is a real one, captured in a lab: one to learn from, not the only right one. |  |
