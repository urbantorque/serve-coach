#!/usr/bin/env node
/**
 * The court path, end to end, on a fake camera (Summit S5.2).
 *
 *   node scripts/fake-camera.mjs [court|soak] [base]     dev server on base (default http://localhost:5180)
 *
 * The camera is the model serve: drawn in a page by the app's own figure
 * (`modelMotion`, `paintPose`), standing ready, serving and holding its
 * finish, written from Node to a `.y4m` file and played by Chrome as its
 * camera (`--use-file-for-fake-video-capture`), on a loop. The pose engine
 * finds the drawn body, so the viewfinder reads it as it reads a player.
 * `CAMERA=landing` plays the landing's real serve instead, held still on its
 * first frame and its last; the framing check calls its stance leaning, so a
 * set never starts on it by itself.
 *
 * Each frame carries its number in the corner, so the walk knows where in the
 * loop the camera is, and presses record when a player would.
 *
 * `court` walks what a player does on court, as a phone would:
 * 1. the framing check, until it calls the picture clear;
 * 2. a hands-free recording, its countdown running out with the player
 *    standing ready, and stopped by the serve itself;
 * 3. the court screen it lands on;
 * 4. a guided set: started from the court screen, the next serve filmed by
 *    the camera starting itself once the player stands ready, and its
 *    landing tapped, which the set counts.
 *
 * A read that refuses a recording is filmed again, as a player would, up to
 * `TRIES` recordings; the walk says how many each read took. The drawn serve,
 * recorded live with the frames a busy machine drops, sits near the edge of
 * what the engine reads.
 *
 * `KEEP_CLIPS=1` keeps each recording and says which of the loop's frames it
 * holds; `VERBOSE=1` prints the page's console and failed requests.
 *
 * `soak` films a whole practice for 30 minutes of wall clock, where the app
 * stops a practice at `MAX_PRACTICE_SECONDS` (20 minutes): the file must hold
 * 20 minutes, and the heap must stay flat while it records. `SOAK_MINUTES`
 * shortens it, stopping the recording by hand.
 *
 * Dev tooling: nothing here ships. The browser is the Playwright that
 * `playwright-cli` installs, as in `first-time-path.mjs`.
 */
import { closeSync, existsSync, mkdirSync, openSync, statSync, writeFileSync, writeSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { playwright } from './first-time-path.mjs'

const mode = process.argv[2] ?? 'court'
const base = process.argv[3] ?? process.env.BASE ?? 'http://localhost:5180'
/**
 * What the camera shows, and at what size: small, so a loop is tens of
 * megabytes, not hundreds. The landing's serve keeps its own size; the drawn
 * one is landscape, as `recordingConstraints` asks.
 */
const SOURCES = { landing: { W: 320, H: 240 }, model: { W: 640, H: 360 } }
const CAMERA = process.env.CAMERA ?? 'model'
if (!SOURCES[CAMERA]) {
  console.error(`no camera ${CAMERA}: landing or model`)
  process.exit(2)
}
const { W, H } = SOURCES[CAMERA]
const FPS = 30
/** Seconds standing ready before the serve, and holding the finish after it. */
const READY_S = 3
const FINISH_S = 1.5
const PRACTICE_CAP_S = 20 * 60
/** `COUNTDOWN_S` in `src/lib/framing/handsFree.ts`: seconds from "Start hands-free" to recording. */
const COUNTDOWN_S = 5
/** Seconds a player stands ready, once the recording runs, before the serve starts. */
const LEAD_S = 2
/**
 * Each frame carries its own number, eight bits as eight squares in the top
 * left corner, so the walk can read where in the loop the camera is and press
 * record when a player would: a player waits out the countdown, then serves.
 */
const MARK_BITS = 8
const MARK = { x: 4, y: 4, size: 8, pitch: 10 }
const Y4M_HEADER = `YUV4MPEG2 W${W} H${H} F${FPS}:1 Ip A1:1 C420jpeg\n`
const FRAME_BYTES = 'FRAME\n'.length + (W * H * 3) / 2

const pw = playwright()
if (!pw) {
  console.error('no Playwright: install playwright-cli')
  process.exit(1)
}

const failures = []
const fail = (line) => {
  failures.push(line)
  console.log(`✗ ${line}`)
}
const ok = (line) => console.log(`✓ ${line}`)
const note = (line) => console.log(`  ${line}`)
const started = Date.now()
/** Seconds since the walk began, for the lines that say when something happened. */
const clock = () => `${((Date.now() - started) / 1000).toFixed(1)}s`

/** A serve as a camera: a `.y4m` loop, made once and kept in the temp folder. */
async function serveY4m() {
  const dir = join(tmpdir(), 'serve-coach-fake-camera')
  const file = join(dir, `${CAMERA}-serve-${W}x${H}-${FPS}-marked.y4m`)
  if (existsSync(file) && statSync(file).size > 0 && !process.env.REDRAW) return file
  mkdirSync(dir, { recursive: true })
  const browser = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch())
  try {
    const page = await browser.newPage()
    await page.goto(`${base}/pipeline.html?serves=none`, { waitUntil: 'load' })
    const count = await page.evaluate(
      async ({ CAMERA, W, H, FPS, READY_S, FINISH_S, MARK_BITS, MARK }) => {
        const canvas = document.createElement('canvas')
        canvas.width = W
        canvas.height = H
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        // Which of the serve's frames each of the loop's shows, and how to draw one.
        const order = []
        let paint
        let frames
        if (CAMERA === 'model') {
          const { modelMotion, MODEL_FPS } = await import('/src/lib/figure/modelMotion.ts')
          const { placeSwing, paintPose } = await import('/src/lib/figure/stage.ts')
          const m = modelMotion('right')
          const at = placeSwing(m.frames, W, H, { height: 0.7, feet: 0.9, across: 0.5 })
          const last = m.frames.length - 1
          frames = Math.round((m.frames.length / MODEL_FPS) * FPS)
          paint = (j) => {
            const i = Math.min(last, Math.round((j * MODEL_FPS) / FPS))
            // A hard court, and its baseline under the feet.
            ctx.fillStyle = '#2d5a4c'
            ctx.fillRect(0, 0, W, H)
            ctx.fillStyle = '#3f7a65'
            ctx.fillRect(0, H * 0.62, W, H * 0.38)
            ctx.fillStyle = '#e8ece9'
            ctx.fillRect(0, H * 0.905, W, 3)
            paintPose(ctx, m.frames[i], at, { racket: 'right', swing: m.frames, index: i, ground: 1, still: true })
          }
        } else {
          // The landing's serve, CC BY-SA, as the landing credits it: each frame taken once, in order.
          const video = document.createElement('video')
          video.muted = true
          video.src = '/landing/serve.mp4'
          await new Promise((done, failed) => {
            video.onloadedmetadata = done
            video.onerror = failed
          })
          frames = Math.round(video.duration * FPS)
          const taken = []
          for (let j = 0; j < frames; j++) {
            video.currentTime = Math.min(video.duration - 0.001, (j + 0.5) / FPS)
            await new Promise((done) => (video.onseeked = done))
            taken.push(await createImageBitmap(video))
          }
          paint = (j) => ctx.drawImage(taken[j], 0, 0, W, H)
        }
        for (let i = 0; i < READY_S * FPS; i++) order.push(0)
        for (let j = 0; j < frames; j++) order.push(j)
        for (let i = 0; i < FINISH_S * FPS; i++) order.push(frames - 1)
        /** One frame, as I420: the camera's own layout, BT.601 in full range. */
        window.__frame = (k) => {
          paint(order[k])
          for (let b = 0; b < MARK_BITS; b++) {
            ctx.fillStyle = (k >> b) & 1 ? '#ffffff' : '#000000'
            ctx.fillRect(MARK.x + b * MARK.pitch, MARK.y, MARK.size, MARK.size)
          }
          const { data } = ctx.getImageData(0, 0, W, H)
          const out = new Uint8Array((W * H * 3) / 2)
          const u0 = W * H
          const v0 = u0 + (W * H) / 4
          for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
              const p = (y * W + x) * 4
              out[y * W + x] = Math.round(0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2])
            }
          }
          for (let y = 0; y < H / 2; y++) {
            for (let x = 0; x < W / 2; x++) {
              let r = 0
              let g = 0
              let b = 0
              for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
                const p = ((y * 2 + dy) * W + x * 2 + dx) * 4
                r += data[p]
                g += data[p + 1]
                b += data[p + 2]
              }
              r /= 4
              g /= 4
              b /= 4
              out[u0 + y * (W / 2) + x] = Math.max(0, Math.min(255, Math.round(128 - 0.168736 * r - 0.331264 * g + 0.5 * b)))
              out[v0 + y * (W / 2) + x] = Math.max(0, Math.min(255, Math.round(128 + 0.5 * r - 0.418688 * g - 0.081312 * b)))
            }
          }
          let s = ''
          for (let j = 0; j < out.length; j += 0x8000) s += String.fromCharCode.apply(null, out.subarray(j, j + 0x8000))
          return btoa(s)
        }
        return order.length
      },
      { CAMERA, W, H, FPS, READY_S, FINISH_S, MARK_BITS, MARK },
    )
    const fd = openSync(file, 'w')
    try {
      writeSync(fd, Y4M_HEADER)
      for (let k = 0; k < count; k++) {
        const bytes = Buffer.from(await page.evaluate((k) => window.__frame(k), k), 'base64')
        writeSync(fd, 'FRAME\n')
        writeSync(fd, bytes)
      }
    } finally {
      closeSync(fd)
    }
    console.log(`the ${CAMERA} serve as a camera: ${count} frames, ${(count / FPS).toFixed(1)} s a loop, ${(statSync(file).size / 1e6).toFixed(0)} MB at ${file}`)
    return file
  } finally {
    await browser.close()
  }
}

/** The loop's length, seconds, read off the file's size. */
const loopSeconds = (y4m) => (statSync(y4m).size - Y4M_HEADER.length) / FRAME_BYTES / FPS

/** Where in the loop the viewfinder's picture is, seconds, from the number each frame carries. */
async function loopAt(page) {
  return page.evaluate(
    ({ W, FPS, MARK_BITS, MARK }) => {
      const video = document.querySelector('.framer-stage video') ?? document.querySelector('video')
      if (!video || !video.videoWidth) return null
      const scale = video.videoWidth / W
      const canvas = (window.__markCanvas ??= document.createElement('canvas'))
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(video, 0, 0)
      let k = 0
      for (let b = 0; b < MARK_BITS; b++) {
        const x = Math.round((MARK.x + b * MARK.pitch + MARK.size / 2) * scale)
        const y = Math.round((MARK.y + MARK.size / 2) * scale)
        const [r, g, bl] = ctx.getImageData(x, y, 1, 1).data
        if (r + g + bl > 384) k |= 1 << b
      }
      return k / FPS
    },
    { W, FPS, MARK_BITS, MARK },
  )
}

/** Waits until the loop reaches `want` seconds, give or take a frame and a half. */
async function waitForLoop(page, want, loop, timeout = 20000) {
  const until = Date.now() + timeout
  while (Date.now() < until) {
    const at = await loopAt(page)
    if (at !== null && Math.abs(((at - want + loop * 1.5) % loop) - loop / 2) < 1.5 / FPS) return at
    await page.waitForTimeout(10)
  }
  throw new Error(`the camera's loop never read ${want.toFixed(2)} s`)
}

/**
 * With `KEEP_CLIPS`, the last recording: written beside the camera's loop, and
 * which of the loop's frames it holds, read off the number each one carries.
 */
async function keptClip(page, name) {
  if (!process.env.KEEP_CLIPS) return
  const got = await page.evaluate(
    async ({ W, FPS, MARK_BITS, MARK }) => {
      const blob = window.__clips?.at(-1)
      if (!blob) return null
      const video = document.createElement('video')
      video.muted = true
      video.src = URL.createObjectURL(blob)
      await new Promise((done, failed) => {
        video.onloadedmetadata = done
        video.onerror = failed
      })
      const metadata = video.duration
      if (!Number.isFinite(video.duration)) {
        video.currentTime = 1e9
        await new Promise((done) => (video.ontimeupdate = done))
      }
      const duration = video.duration
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      const scale = video.videoWidth / W
      const frames = []
      for (let t = 0; t < duration; t += 1 / FPS) {
        video.currentTime = t
        await new Promise((done) => (video.onseeked = done))
        ctx.drawImage(video, 0, 0)
        let k = 0
        for (let b = 0; b < MARK_BITS; b++) {
          const [r, g, bl] = ctx.getImageData(Math.round((MARK.x + b * MARK.pitch + MARK.size / 2) * scale), Math.round((MARK.y + MARK.size / 2) * scale), 1, 1).data
          if (r + g + bl > 384) k |= 1 << b
        }
        frames.push(k)
      }
      const bytes = new Uint8Array(await blob.arrayBuffer())
      let s = ''
      for (let j = 0; j < bytes.length; j += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(j, j + 0x8000))
      return { type: blob.type, metadata, duration, size: video.videoWidth + 'x' + video.videoHeight, frames, b64: btoa(s) }
    },
    { W, FPS, MARK_BITS, MARK },
  )
  if (!got) return console.log('  no clip kept')
  const file = join(tmpdir(), 'serve-coach-fake-camera', `${name}.${got.type.includes('mp4') ? 'mp4' : 'webm'}`)
  writeFileSync(file, Buffer.from(got.b64, 'base64'))
  // Runs of consecutive loop frames, so a skip or a stall shows as a break.
  const runs = []
  for (const k of got.frames) {
    const last = runs.at(-1)
    if (last && (k === last.to || k === last.to + 1)) last.to = k
    else runs.push({ from: k, to: k })
  }
  console.log(`  kept ${file}: ${got.type}, ${got.size}, ${got.duration.toFixed(2)} s (metadata ${got.metadata}), loop frames ${runs.map((r) => `${r.from}–${r.to}`).join(', ')}`)
}

/** Seconds the clip stood ready before the serve, from where the loop was when the recording began. */
const leadIn = (at, loop) => (READY_S - at + loop) % loop

/** A phone on a fence: touch, a narrow screen, the camera allowed, the fake one playing. */
async function phone(y4m) {
  const browser = await pw.chromium.launch({
    channel: 'chrome',
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${y4m}`, '--autoplay-policy=no-user-gesture-required', ...(process.env.CHROME_ARGS ?? '').split(' ').filter(Boolean)],
  })
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await ctx.grantPermissions(['camera'], { origin: base })
  // A returning player who has read the rules, films hands-free, and serves right-handed.
  await ctx.addInitScript(() => {
    // Every frame runs this, and a frame with no origin of its own has no storage to seed.
    try {
      if (!localStorage.getItem('serve-coach-prefs')) {
        localStorage.setItem('serve-coach-prefs', JSON.stringify({ seenFilmingGuide: true, handsFree: true, speakFraming: false, speakGlance: false, handedness: 'right' }))
      }
    } catch {
      /* not the app's frame */
    }
  })
  if (process.env.KEEP_CLIPS) {
    // Keeps what each recorder made, so a read that goes wrong can be checked against the file.
    await ctx.addInitScript(() => {
      const Native = window.MediaRecorder
      if (!Native) return
      window.__clips = []
      window.MediaRecorder = class extends Native {
        constructor(...args) {
          super(...args)
          const chunks = []
          this.addEventListener('dataavailable', (e) => e.data?.size && chunks.push(e.data))
          this.addEventListener('stop', () => window.__clips.push(new Blob(chunks, { type: this.mimeType })))
        }
      }
    })
  }
  const page = await ctx.newPage()
  const errors = []
  const where =(stack) => (stack ?? '').split('\n').slice(1, 3).map((l) => l.trim()).join(' ')
  page.on('pageerror', (e) => errors.push(`${String(e).split('\n')[0].slice(0, 200)} ${where(e.stack)}`.trim()))
  page.on('console', (m) => {
    // MediaPipe's runtime says which CPU path it took on the error stream: a note, not a fault.
    if (m.type() === 'error' && !/^INFO: /.test(m.text())) {
      const at = m.location()
      errors.push(`${m.text().split('\n')[0].slice(0, 200)}${at?.url ? ` at ${at.url.replace(base, '')}:${at.lineNumber}` : ''}`)
    }
  })
  page.on('crash', () => {
    errors.push('the tab crashed')
    console.log(`  ${clock()} the tab crashed`)
  })
  page.on('close', () => console.log(`  ${clock()} the page closed`))
  if (process.env.VERBOSE) {
    page.on('console', (m) => console.log(`  ${clock()} console.${m.type()}: ${m.text().split('\n')[0].slice(0, 160)}`))
    page.on('requestfailed', (r) => console.log(`  ${clock()} request failed: ${r.url().replace(base, '').slice(0, 120)} ${r.failure()?.errorText ?? ''}`))
    page.on('worker', (w) => console.log(`  ${clock()} worker: ${w.url().replace(base, '').slice(0, 120)}`))
  }
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) console.log(`  ${clock()} page: ${f.url().replace(base, '') || '/'}`)
  })
  return { browser, ctx, page, errors }
}

/** What the screen held when the walk stopped: where it was, what was mounted, and a picture. */
async function lastSeen(page, name) {
  const seen = await page
    .evaluate(() => ({
      url: location.pathname + location.search,
      mounted: document.getElementById('root')?.childElementCount ?? -1,
      heading: document.querySelector('h1, h2')?.textContent?.trim() ?? '',
      text: (document.body.innerText ?? '').replace(/\s+/g, ' ').slice(0, 200),
    }))
    .catch((e) => ({ url: '?', mounted: -1, heading: '', text: String(e).slice(0, 120) }))
  console.log(`  last seen: ${seen.url}, ${seen.mounted} mounted, heading “${seen.heading}”, “${seen.text}”`)
  await page.screenshot({ path: join(tmpdir(), 'serve-coach-fake-camera', `${name}.png`) }).catch(() => {})
}

/** The viewfinder, opened the way a player opens it. */
async function openCamera(page) {
  await page.goto(`${base}/`)
  const film = page.getByRole('button', { name: /^(Film my serve|Film a serve|Film)$/ })
  await film.first().waitFor({ timeout: 30000 })
  await film.first().click()
  await page.locator('.framer-stage').waitFor({ timeout: 20000 })
}

/** Waits for the framing check to call the picture clear; returns what it said. */
async function clearPicture(page, timeout = 60000) {
  const until = Date.now() + timeout
  let said = ''
  while (Date.now() < until) {
    const now = await page.evaluate(() => ({
      tone: [...(document.querySelector('.framer-stage')?.classList ?? [])].find((c) => c.startsWith('framer-stage--'))?.slice(14) ?? '',
      cue: document.querySelector('.framer-cue')?.textContent?.trim() ?? '',
    }))
    said = `${now.tone}: “${now.cue}”`
    if (now.tone === 'clear') return { clear: true, said }
    await page.waitForTimeout(500)
  }
  return { clear: false, said }
}

/** After a recording: the court screen and its score, or the read refused and what it said. */
async function afterRecording(page, timeout = 240000) {
  const next = page.getByRole('button', { name: 'Film another serve' }).first()
  const again = page.getByRole('button', { name: 'Film it again' }).first()
  const until = Date.now() + timeout
  let said = ''
  // Says what the screen shows while the read runs, so a stall names where it stalled.
  for (;;) {
    if (await next.isVisible().catch(() => false)) break
    if (await again.isVisible().catch(() => false)) {
      const refused = await page.evaluate(() => document.querySelector('h1, h2')?.textContent?.trim() ?? '').catch(() => '?')
      return { refused }
    }
    if (Date.now() > until) throw new Error(`no court screen in ${timeout / 1000} s`)
    const now = await page.evaluate(() => (document.querySelector('[role="status"], h1, h2')?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 100)).catch(() => '?')
    if (now !== said) console.log(`  ${clock()} reading: “${now}”`)
    said = now
    await page.waitForTimeout(1000)
  }
  const court = await page.evaluate(() => {
    const score = document.querySelector('[aria-label^="Score "]')?.getAttribute('aria-label') ?? ''
    const glance = document.querySelector('.glance')
    const text = (glance?.textContent ?? document.body.textContent ?? '').replace(/\s+/g, ' ')
    const title = (glance?.querySelector('h1, h2') ?? document.querySelector('h1, h2'))?.textContent?.trim() ?? ''
    return { score, title, text: text.slice(0, 240) }
  })
  // The court screen refuses on its own face, with no score: the next serve is its way on.
  return court.score ? court : { refused: court.title || court.text.slice(0, 80), onCourt: true }
}

/**
 * One serve filmed hands-free, from the viewfinder open and clear: "Start
 * hands-free" pressed so the countdown runs out with the player standing ready,
 * `LEAD_S` before the serve, and the serve itself stopping the recording.
 */
async function filmOne(page, loop, name) {
  const start = page.getByRole('button', { name: 'Start hands-free' })
  await start.waitFor({ timeout: 10000 })
  await waitForLoop(page, (READY_S - LEAD_S - COUNTDOWN_S + loop * 2) % loop, loop)
  await start.click()
  await page.locator('.framer-count').first().waitFor({ timeout: 5000 })
  return recorded(page, loop, name)
}

/** A recording under way, from its start to the serve stopping it: how long it stood ready, and how long it ran. */
async function recorded(page, loop, name) {
  const stop = page.getByRole('button', { name: 'Stop and check this serve' })
  await stop.waitFor({ timeout: 30000 })
  const began = Date.now()
  const at = await loopAt(page)
  // The serve stops it: nobody presses anything.
  await stop.waitFor({ state: 'detached', timeout: 30000 })
  const ran = (Date.now() - began) / 1000
  await keptClip(page, name)
  return { lead: at === null ? null : leadIn(at, loop), ran }
}

/** Says a recording: how long the player stood ready in it, and when the serve stopped it. */
const told = (r) => `${r.lead === null ? 'from an unread point' : `${r.lead.toFixed(1)} s before the serve`}, stopped by the serve ${r.ran.toFixed(1)} s in`

/**
 * The read, and the serve filmed again while it refuses, as a player whose
 * serve was refused films it again: at most `TRIES` recordings in all.
 */
const TRIES = 4
async function readOrAgain(page, loop, name, first) {
  const refused = []
  let outcome = await afterRecording(page)
  while (outcome.refused && refused.length + 1 < TRIES) {
    refused.push(outcome.refused)
    console.log(`  read ${refused.length} refused${outcome.onCourt ? ' on the court screen' : ''}: “${outcome.refused}”; filmed again`)
    const take = `${name}-${refused.length + 1}`
    let again
    if (outcome.onCourt) {
      // From the court screen the camera starts itself, as after any serve.
      await page.getByRole('button', { name: 'Film another serve' }).first().click()
      await page.locator('.framer-stage').waitFor({ timeout: 20000 })
      await page.locator('.framer-count').first().waitFor({ timeout: 45000 })
      again = await recorded(page, loop, take)
    } else {
      await page.getByRole('button', { name: 'Film it again' }).first().click()
      await page.locator('.framer-stage').waitFor({ timeout: 20000 })
      await clearPicture(page)
      again = await filmOne(page, loop, take)
    }
    console.log(`  recording ${refused.length + 1}, ${told(again)}`)
    outcome = await afterRecording(page)
  }
  if (outcome.refused) refused.push(outcome.refused)
  return { ...outcome, refused, tries: refused.length + (outcome.refused ? 0 : 1), first }
}

async function court() {
  const y4m = await serveY4m()
  const loop = loopSeconds(y4m)
  const { browser, ctx, page, errors } = await phone(y4m)
  const tally = []
  try {
    // A tab the browser takes away says so here, where a navigation would only say about:blank.
    const cdp = await ctx.newCDPSession(page)
    await cdp.send('Inspector.enable')
    cdp.on('Inspector.targetCrashed', () => console.log(`  ${clock()} DevTools: the page crashed`))
    cdp.on('Inspector.detached', (e) => console.log(`  ${clock()} DevTools: detached, ${e.reason}`))

    await openCamera(page)
    const framed = await clearPicture(page)
    if (framed.clear) ok(`the framing check calls the ${CAMERA} serve clear (${framed.said})`)
    else fail(`the framing check never called the picture clear: last ${framed.said}`)

    const one = await filmOne(page, loop, 'serve-1')
    ok(`hands-free counts down, then records ${told(one)}`)
    const first = await readOrAgain(page, loop, 'serve-1', one)
    tally.push(first.tries)
    if (first.refused.length === TRIES) throw new Error(`the read refused all ${TRIES} recordings: ${first.refused.join('; ')}`)
    ok(`the court screen, on recording ${first.tries}: ${first.score || 'no score'}; “${first.text.slice(0, 120)}”`)

    // A guided set, from the court screen's fold. A tap keeps the screen here.
    await page.locator('summary.tag-summary').first().click()
    await page.getByRole('button', { name: /^First serves/ }).first().click()
    await page.getByText(/Set of first serves started/).first().waitFor({ timeout: 5000 })
    ok('a set of first serves starts from the court screen')
    await page.getByRole('button', { name: 'Film another serve' }).first().click()
    await page.locator('.framer-stage').waitFor({ timeout: 20000 })
    // The camera starts itself once the player stands ready (C3).
    await page.locator('.framer-count').first().waitFor({ timeout: 45000 })
    const two = await recorded(page, loop, 'serve-2')
    ok(`the next serve’s countdown started by itself, and it recorded ${told(two)}`)
    const second = await readOrAgain(page, loop, 'serve-2', two)
    tally.push(second.tries)
    if (second.refused.length === TRIES) throw new Error(`the read refused all ${TRIES} recordings: ${second.refused.join('; ')}`)
    ok(`the set’s serve on the court screen, on recording ${second.tries}: ${second.score || 'no score'}`)
    const fold = page.locator('summary.tag-summary').first()
    if (await fold.isVisible().catch(() => false)) {
      const open = await page.evaluate(() => Boolean(document.querySelector('details:has(> summary.tag-summary)')?.hasAttribute('open')))
      if (!open) await fold.click()
    }
    await page.getByRole('button', { name: 'In', exact: true }).first().click()
    const line = page.getByText(/Set of first serves: 1 in of 1\./)
    if (await line.first().waitFor({ timeout: 8000 }).then(() => true, () => false)) ok('the set counts the serve tapped in: “1 in of 1”')
    else fail('the set didn’t count the serve tapped in')
  } catch (e) {
    fail(`the walk stopped: ${String(e).split('\n')[0].slice(0, 240)}`)
    await lastSeen(page, 'court-stopped')
  } finally {
    // The read's own steadiness on this camera, apart from the path: how many recordings each read took.
    if (tally.length) console.log(`  recordings per read: ${tally.join(', ')}`)
    for (const e of errors) fail(`console: ${e}`)
    await browser.close()
  }
}

/**
 * The practice file as the app wrote it to the device: the WebM copy with its
 * duration written in (`webmDuration.ts`), or the recording itself where the
 * browser recorded MP4, which carries its own. Null when neither is there.
 */
async function practiceFile(page) {
  return page.evaluate(async () => {
    const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle('practice').catch(() => undefined)
    if (!dir) return null
    let got
    for (const name of ['recording-timed', 'recording']) {
      got = await dir
        .getFileHandle(name)
        .then(async (h) => ({ name, file: await h.getFile() }))
        .catch(() => undefined)
      if (got) break
    }
    if (!got) return null
    const video = document.createElement('video')
    video.muted = true
    video.src = URL.createObjectURL(got.file)
    await new Promise((done, failed) => {
      video.onloadedmetadata = done
      video.onerror = failed
    })
    // What a player's video player shows, then the length found by playing to the end.
    const shown = video.duration
    video.currentTime = 1e9
    await new Promise((done) => (video.onseeked = done))
    URL.revokeObjectURL(video.src)
    return { name: got.name, type: got.file.type || '?', mb: got.file.size / 1e6, shown, end: video.duration }
  })
}

async function soak() {
  const y4m = await serveY4m()
  const minutes = Number(process.env.SOAK_MINUTES ?? 30)
  const { browser, ctx, page, errors } = await phone(y4m)
  try {
    const cdp = await ctx.newCDPSession(page)
    const heap = async () => {
      await cdp.send('HeapProfiler.collectGarbage')
      const { usedSize } = await cdp.send('Runtime.getHeapUsage')
      return usedSize / 1e6
    }
    await openCamera(page)
    await page.getByRole('button', { name: 'Filming options' }).click()
    const whole = page.getByRole('button', { name: 'Film a whole practice' })
    if (!(await whole.isVisible().catch(() => false))) throw new Error('no whole-practice option: this browser can’t write a practice to the device')
    await whole.click()
    await page.getByRole('button', { name: 'Record a whole practice' }).click()
    const stop = page.getByRole('button', { name: 'Stop and check this practice' })
    await stop.waitFor({ timeout: 15000 })
    const began = Date.now()
    const end = began + minutes * 60000
    const capped = minutes * 60 > PRACTICE_CAP_S
    console.log(`recording a practice, for ${minutes} minutes of wall clock`)
    const samples = []
    let stopped = 0
    let file
    let nextSample = began + 60000
    // Watched every few seconds, so the file is read the moment the recording stops.
    let there = true
    while (Date.now() < end) {
      await page.waitForTimeout(Math.max(0, Math.min(5000, end - Date.now())))
      if (stopped) {
        // After the stop, whether the file stays: said once, the minute it changes.
        if (Date.now() >= nextSample) {
          nextSample += 60000
          const now = await page
            .evaluate(async () => {
              const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle('practice').catch(() => undefined)
              const has = async (name) => Boolean(await dir?.getFileHandle(name).catch(() => undefined))
              return (await has('recording-timed')) || (await has('recording'))
            })
            .catch(() => false)
          if (now !== there) console.log(`  ${clock()} the practice file is ${now ? 'back' : 'gone'}, ${((Date.now() - began) / 1000 - stopped).toFixed(0)} s after the stop, on ${await page.evaluate(() => location.pathname)}`)
          there = now
        }
        continue
      }
      if (await stop.isVisible().catch(() => false)) {
        if (Date.now() >= nextSample) {
          const mb = await heap()
          samples.push({ min: (Date.now() - began) / 60000, mb })
          console.log(`  ${((Date.now() - began) / 60000).toFixed(1)} min: heap ${mb.toFixed(1)} MB`)
          nextSample += 60000
        }
        continue
      }
      stopped = (Date.now() - began) / 1000
      console.log(`  ${clock()} the recording stopped itself at ${(stopped / 60).toFixed(2)} min`)
      file = await practiceFile(page)
    }
    if (!stopped) {
      if (capped) fail(`the practice ran past its ${PRACTICE_CAP_S / 60} minutes`)
      await stop.click()
      stopped = (Date.now() - began) / 1000
      console.log(`  ${clock()} stopped by hand at ${(stopped / 60).toFixed(2)} min`)
      await stop.waitFor({ state: 'detached', timeout: 30000 })
      file = await practiceFile(page)
    }
    const want = capped ? PRACTICE_CAP_S : stopped
    const asMinutes = (s) => `${(s / 60).toFixed(2)} minutes`
    if (!file) fail('no practice file on the device when the recording stopped')
    else {
      const line = `practice/${file.name}, ${file.mb.toFixed(0)} MB, shows ${Number.isFinite(file.shown) ? asMinutes(file.shown) : 'no duration'} and runs ${asMinutes(file.end)}, where ${asMinutes(want)} were filmed`
      if (Number.isFinite(file.shown) && Math.abs(file.shown - want) <= 3) ok(line)
      else fail(line)
    }
    // Still there once the practice screen has it: the screen plays the video from this file.
    await page.waitForTimeout(Number(process.env.SOAK_AFTER_S ?? 60) * 1000)
    const later = await practiceFile(page)
    const after = `${((Date.now() - began) / 1000 - stopped).toFixed(0)} s after the stop, on ${await page.evaluate(() => location.pathname)}`
    if (later) ok(`the file is still on the device ${after}`)
    else fail(`the file has gone from the device ${after}`)
    // Flat: the last third's heap against the first sample after the recorder settled in.
    const settled = samples.filter((s) => s.min >= 1)
    if (settled.length >= 3) {
      const first = settled[0].mb
      const tail = settled.slice(-Math.max(1, Math.floor(settled.length / 3)))
      const growth = Math.max(...tail.map((s) => s.mb)) - first
      const line = `the heap went from ${first.toFixed(1)} MB to at most ${(first + growth).toFixed(1)} MB over ${settled.at(-1).min.toFixed(0)} minutes`
      if (growth < 8) ok(`${line}: flat`)
      else fail(`${line}: it grows`)
    } else note(`${settled.length} heap samples: too few to call it flat`)
  } catch (e) {
    fail(`the soak stopped: ${String(e).split('\n')[0].slice(0, 240)}`)
    await lastSeen(page, 'soak-stopped')
  } finally {
    for (const e of errors) fail(`console: ${e}`)
    await browser.close()
  }
}

if (mode === 'court') await court()
else if (mode === 'soak') await soak()
else {
  console.error(`no mode ${mode}: court or soak`)
  process.exit(2)
}
console.log(failures.length ? `${failures.length} missing on the ${mode} path` : `the ${mode} path holds`)
process.exitCode = failures.length ? 1 : 0
