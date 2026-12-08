#!/usr/bin/env node
/**
 * Does the engine read one clip the same way twice? (Mirror's engine finding.)
 *
 *   node scripts/read-repeat.mjs [clip] [runs]     dev server on BASE (default http://localhost:5180)
 *
 * Reads the clip RUNS times (default 5) in one browser, as the app does, and
 * prints per run: the score, the camera's view, the first fix, each moment's time, how many
 * frames the refinement read (0: abandoned), how long it took, and a short
 * fingerprint of the frame times and of the body's points. Identical
 * fingerprints mean the same frames were read the same way; different ones
 * say where the runs part. `LOAD=1` keeps a busy loop running beside the
 * read, as another app on the machine would.
 *
 * Each run also prints which serve of how many it read and how long its
 * stages took, and the runs' medians (Summit S5.1).
 *
 * Dev tooling: nothing here ships. The default clip is the landing's licensed
 * serve, `bench-data/clips/Saque_con_pelota.webm`.
 */
import { createRequire } from 'node:module'
import { join } from 'node:path'

const root = process.cwd()
const base = process.env.BASE ?? 'http://localhost:5180'
const clip = process.argv[2] ?? 'Saque_con_pelota.webm'
const runs = Number(process.argv[3] ?? 5)
const require = createRequire(join(root, 'package.json'))
const pw = require(join(process.env.APPDATA ?? '', 'npm/node_modules/@playwright/cli/node_modules/playwright'))

const browser = await pw.chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
page.on('pageerror', (e) => console.log(`pageerror: ${String(e).slice(0, 200)}`))
await page.goto(`${base}/pipeline.html?serves=none`, { waitUntil: 'load' })
if (process.env.LOAD) {
  // Busy work on the page's own thread between reads' awaits, as a loaded machine would be.
  await page.evaluate(() => {
    const spin = () => {
      const until = performance.now() + 30
      while (performance.now() < until) Math.sqrt(Math.random())
      setTimeout(spin, 5)
    }
    spin()
  })
}

const rows = []
for (let i = 0; i < runs; i++) {
  const row = await page.evaluate(async ({ url, name }) => {
    const { analyzeServe } = await import('/src/lib/analysis/analyze.ts')
    // When each step began, for the stage times (Summit S5.1).
    const began = {}
    const t0 = performance.now()
    const a = await analyzeServe({
      videoUrl: url,
      fileName: name,
      skipThumbnails: true,
      waitForRefine: true,
      onProgress: (p) => {
        began[p.step] ??= performance.now() - t0
      },
    })
    const ended = performance.now() - t0
    const order = ['engine', 'reading', 'scanning', 'tracking', 'measuring']
    const stage = (k) => {
      if (began[k] === undefined) return 0
      const next = order.slice(order.indexOf(k) + 1).map((n) => began[n]).find((v) => v !== undefined) ?? ended
      return Math.round(next - began[k])
    }
    const hash = (s) => {
      let h = 2166136261
      for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619)
      return (h >>> 0).toString(16).padStart(8, '0')
    }
    return {
      // Whether the gate shows the read, and the speed, whose pass has its own clock (Summit S0.3).
      outcome: a.triage?.status === 'rejected' ? `refused: ${a.triage.reason}` : 'measured',
      // Which serve of how many the scan found (S5.1).
      serve: `${a.serves.index + 1} of ${a.serves.count}`,
      speed: a.speed && 'speed' in a.speed ? Math.round(a.speed.speed.ms * 360) / 100 : null,
      // Why there is none: the pass's own reason, or nothing at all where it gave up (Summit S3.5).
      speedMiss: !a.speed ? 'nothing said' : 'miss' in a.speed ? a.speed.miss : 'read',
      overall: a.overall,
      // Where the camera stood, which picks the knees the trophy is found on (Summit S3.1).
      view: a.quality.view,
      focus: a.focus.title,
      phases: a.phases.map((p) => `${p.id}@${p.t.toFixed(3)}`).join(' '),
      frames: a.frames.length,
      refined: a.cost.refined,
      ms: a.cost.ms,
      scanMs: stage('scanning'),
      trackMs: stage('tracking'),
      measureMs: stage('measuring'),
      times: hash(a.frames.map((f) => f.t.toFixed(4)).join(',')),
      points: hash(a.frames.map((f) => f.image.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`).join(';')).join('|')),
    }
  }, { url: `/bench-data/clips/${clip}`, name: clip })
  rows.push(row)
  console.log(`run ${i + 1}: ${row.outcome}, serve ${row.serve}, ${row.overall}, ${row.view}, speed ${row.speed ?? '-'} km/h (${row.speedMiss}), "${row.focus}" refined ${row.refined} of ${row.frames} frames, ${(row.ms / 1000).toFixed(1)} s (scan ${(row.scanMs / 1000).toFixed(1)}, track ${(row.trackMs / 1000).toFixed(1)}, measure ${(row.measureMs / 1000).toFixed(1)}), times ${row.times}, points ${row.points}`)
  console.log(`        ${row.phases}`)
}
await browser.close()
const median = (k) => {
  const v = rows.map((r) => r[k]).sort((a, b) => a - b)
  return v.length % 2 ? v[v.length >> 1] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2
}
console.log(`median: ${(median('ms') / 1000).toFixed(1)} s, scan ${(median('scanMs') / 1000).toFixed(1)} s, track ${(median('trackMs') / 1000).toFixed(1)} s, measure ${(median('measureMs') / 1000).toFixed(1)} s`)
const same = (k) => rows.every((r) => r[k] === rows[0][k])
console.log(`same serve: ${same('serve')}, same outcome: ${same('outcome')}, same speed: ${same('speed') && same('speedMiss')}, same score: ${same('overall')}, same fix: ${same('focus')}, same moments: ${same('phases')}, same frame times: ${same('times')}, same points: ${same('points')}`)
