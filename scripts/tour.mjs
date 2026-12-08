#!/usr/bin/env node
/**
 * The screen tour: every main screen, at a phone's size and a laptop's, with
 * what the console said, into `docs/elevate/gallery/<set>/`.
 *
 *   node scripts/tour.mjs w0                 every screen, both sizes, set "w0"
 *   node scripts/tour.mjs w1 report          only the screens whose name holds "report"
 *   SIZE=phone node scripts/tour.mjs w1      one size only (phone, laptop, or narrow at 320 px)
 *   MODE=reduced SIZE=phone node scripts/tour.mjs s0-reduced
 *                                            with reduced motion; MODE=large for text at 200%
 *   node scripts/tour.mjs --index            rebuild index.html from the sets on disk
 *   node scripts/tour.mjs --sheet w0 w1 phone
 *                                            a side-by-side picture of two sets,
 *                                            docs/elevate/gallery/w0-w1-phone.jpg
 *
 * Needs the dev server on 5180 (`npm run dev -- --port 5180`): the `?demo`
 * routes are dev-only. A set re-shot under the same name replaces what it
 * shoots and keeps what it does not, so one screen can be re-taken alone.
 *
 * Each shot logs the page's own measure of itself: how many screens tall,
 * its controls, its words, how many lime actions sit on the first screen
 * (DESIGN.md: one), any text under the 14 px floor, any sideways scroll, how
 * much of a laptop's width the content spans, how far one of its two panes
 * runs past the other (Teach T3.7), and every console error,
 * warning and page error. And what is cut off (Teach T0.1): words a box clips
 * on any side, a dotted word's meaning cut when it is opened, and a row that
 * scrolls sideways with an item cut and no fade to say there is more. Over an open sheet, the first screen's words,
 * controls, lime actions and width are the sheet's own (Mirror M0.2).
 * `index.html` pairs any two sets, screen by screen.
 *
 * Dev tooling: nothing here ships. It drives Chrome through the Playwright copy
 * that `playwright-cli` installs, as `lift-shots.mjs` did before it.
 */
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const gallery = join(root, 'docs', 'elevate', 'gallery')
const base = process.env.BASE ?? 'http://localhost:5180'
mkdirSync(gallery, { recursive: true })

const require = createRequire(join(root, 'package.json'))
const loadPlaywright = () => require(join(process.env.APPDATA ?? '', 'npm/node_modules/@playwright/cli/node_modules/playwright'))

/**
 * The two sizes DESIGN.md judges a screen at, and a narrow phone (Summit
 * S0.1), shot only when `SIZE=narrow` asks for it.
 */
const SIZES = {
  phone: { viewport: { width: 390, height: 844 }, touch: true, scale: 2 },
  laptop: { viewport: { width: 1440, height: 900 }, touch: false, scale: 1 },
  narrow: { viewport: { width: 320, height: 640 }, touch: true, scale: 2 },
}
const DEFAULT_SIZES = ['phone', 'laptop']

/**
 * `MODE=reduced` shoots with reduced motion asked for; `MODE=large` with the
 * page's root text at 200%, as a browser's text-size setting would ask (S0.1).
 * Give the set its own name: `MODE=large SIZE=phone node scripts/tour.mjs s0-large`.
 */
const MODE = process.env.MODE ?? ''
if (MODE && !['reduced', 'large'].includes(MODE)) throw new Error('MODE must be reduced or large')

/** A returning player: one hand chosen, the guide seen, nothing to ask. */
const BACK = { handedness: 'right', seenFilmingGuide: true, serveType: 'flat', askedToPersist: true }
const CLIP = join(root, 'bench-data', 'clips', 'Saque_con_pelota.webm')

const tap = (page, text) => page.getByText(text, { exact: false }).first().click()
const openProgress = async (p) => {
  await p.getByRole('button', { name: 'Progress', exact: true }).first().click()
  await p.waitForTimeout(1600)
}
/** The serve in six moments (Summit S2.6), opened and brought to the top of the screen. */
const openSix = async (p) => {
  const fold = p.locator('details.six-fold').first()
  await fold.locator('summary').scrollIntoViewIfNeeded()
  await fold.locator('summary').click()
  await p.waitForTimeout(1600)
  await fold.evaluate((el) => el.scrollIntoView({ block: 'start' }))
  await p.waitForTimeout(400)
}
const openShare = async (p) => {
  await p.getByRole('button', { name: 'Share this serve' }).first().click()
  await p.waitForTimeout(900)
}

/**
 * What a share option hands the player, opened as they would open it: the
 * file it downloads, shown in a page of its own at the same size (S0.1).
 * The tour takes `navigator.share` away (`shoot`), so every share is the
 * download a laptop gets, and nothing opens the system's share sheet.
 */
const sharedFile = (option) => async (p, context) => {
  await openShare(p)
  const [download] = await Promise.all([p.waitForEvent('download', { timeout: 45_000 }), p.getByText(option).first().click()])
  const file = join(tmpdir(), `serve-coach-tour-${Date.now()}-${download.suggestedFilename()}`)
  await download.saveAs(file)
  const opened = await context.newPage()
  await opened.goto(pathToFileURL(file).href, { waitUntil: 'load' })
  await opened.waitForTimeout(800)
  return { page: opened }
}

/**
 * Every main screen, in the order a player meets them. `group` is the
 * heading the index files it under; `name` is stable across sets so two sets
 * pair up shot for shot.
 *
 * `ready` is what the screen draws once it is up; `wait` then runs from it.
 * A court-screen demo builds its serves and loads the screen's chunk after
 * the page loads, which takes half a second warm and nearly four on the first
 * load after Vite recompiles what changed. A fixed wait from the page's load shot
 * the landing underneath, as `18-guided` did in set t4. A screen that never
 * shows fails the shot instead.
 */
const SCREENS = [
  // First run
  // Shot in the hold (Summit S1.5): the serve slows into the drop about two
  // seconds in and holds there with the fault drawn, the landing's point.
  { group: 'First run', name: '01-landing', title: 'The landing', prefs: null, wait: 3400 },
  {
    group: 'First run',
    name: '02-sample-report',
    title: 'The sample report',
    prefs: null,
    wait: 900,
    steps: async (p) => {
      await tap(p, 'See a sample report')
      await p.waitForTimeout(2200)
    },
  },
  {
    group: 'First run',
    name: '03-camera-first-time',
    title: "The camera's first-time card",
    prefs: { ...BACK, seenFilmingGuide: false },
    steps: async (p) => {
      await p.getByRole('button', { name: /Film/ }).first().click()
      await p.waitForTimeout(2800)
    },
  },
  { group: 'First run', name: '04-filming-guide', title: 'The filming guide', url: '/?open=guide', wait: 1200 },
  // Summit S4.7: the guide drawn for a speed when the court screen is set to Speed.
  { group: 'First run', name: '04b-filming-guide-speed', title: 'The filming guide, set to film for a speed', prefs: { ...BACK, placement: 'speed' }, url: '/?open=guide', wait: 1200 },

  // Checking a clip
  {
    group: 'Checking a serve',
    name: '05-checking',
    title: 'Checking a real clip',
    needs: CLIP,
    full: false,
    steps: async (p) => {
      await p.locator('input[type=file]').first().setInputFiles(CLIP)
      await p.waitForTimeout(9000)
    },
  },

  // The report
  { group: 'The report', name: '06-report-fresh', title: 'A fresh report', url: '/?demo=live', wait: 9000 },
  { group: 'The report', name: '07-report-reopened', title: 'A report reopened', url: '/?demo=report', wait: 2400 },
  // How the ball left the racket (Summit S4.8): the fold opened and the block brought to the top.
  {
    group: 'The report',
    name: '07c-report-launch',
    title: 'A report, how the ball left the racket',
    url: '/?demo=report',
    wait: 2400,
    full: false,
    steps: async (p) => {
      await p.locator('details.report-more > summary').first().click()
      await p.waitForTimeout(800)
      await p.locator('#launch-title').evaluate((el) => el.scrollIntoView({ block: 'start' }))
      await p.waitForTimeout(400)
    },
  },
  // Real footage (Mirror M0.1): the landing's licensed serve, its report reopened with its kept clip.
  { group: 'The report', name: '07b-report-real', title: 'A report on real footage', url: '/?demo=real', wait: 4000 },
  // On the real serve since Summit S0.1: over the rig's reopened report the
  // sheet's pictures were the model, never a player's own.
  {
    group: 'The report',
    name: '08-lesson-sheet',
    title: 'The lesson sheet',
    url: '/?demo=real',
    wait: 4000,
    steps: async (p) => {
      await p.locator('button.now').first().click()
      await p.waitForTimeout(1200)
    },
  },
  { group: 'The report', name: '09-report-after-drill', title: 'The report after a drill', url: '/?demo=loop', wait: 5200 },
  // The serve in six moments (Summit S2.6), in "More on this serve", the fix marked on its moment.
  {
    group: 'The report',
    name: '09b-six-moments',
    title: 'Your serve in six moments',
    url: '/?demo=real',
    wait: 4000,
    full: false,
    steps: async (p) => {
      await p.locator('details.report-more > summary').first().click()
      await p.waitForTimeout(800)
      await openSix(p)
    },
  },

  // Today and Progress
  { group: 'Today and Progress', name: '10-today', title: 'Today, with a season behind it', url: '/?demo=history', wait: 2400 },
  // Today after one serve (Teach T3.4): the landing's real serve as a stored report, then back.
  {
    group: 'Today and Progress',
    name: '10b-today-first',
    title: 'Today after a first serve',
    url: '/?demo=real',
    wait: 4000,
    steps: async (p) => {
      await p.getByRole('button', { name: 'Back' }).first().click()
      await p.waitForTimeout(1800)
    },
  },
  {
    group: 'Today and Progress',
    name: '11-session-sheet',
    title: "Today's session sheet",
    url: '/?demo=history',
    wait: 2400,
    steps: async (p) => {
      // Either apostrophe: the copy went curly in E3.1.
      await p.getByText(/Start today.s session/).first().click()
      await p.waitForTimeout(1200)
    },
  },
  // A miss as a road of weeks (Summit S2.7): the first serve's session, then "No stop at the top" on Today and the path.
  {
    group: 'Today and Progress',
    name: '11b-session-sheet-first',
    title: "Today's session after a first serve",
    url: '/?demo=real',
    wait: 4000,
    steps: async (p) => {
      await p.getByRole('button', { name: 'Back' }).first().click()
      await p.waitForTimeout(1800)
      await p.getByText(/Start today.s session/).first().click()
      await p.waitForTimeout(1200)
    },
  },
  { group: 'Today and Progress', name: '12-progress', title: 'Progress', url: '/?demo=history', wait: 2400, steps: openProgress },
  {
    group: 'Today and Progress',
    name: '10c-today-miss',
    title: 'Today, a miss as the goal',
    url: '/?demo=guided-miss',
    ready: '.glance-check',
    wait: 2400,
    steps: async (p) => {
      await p.getByRole('button', { name: 'Back' }).first().click()
      await p.waitForTimeout(1800)
    },
  },
  {
    group: 'Today and Progress',
    name: '12c-progress-miss',
    title: 'Progress, a miss on the serve path',
    url: '/?demo=guided-miss',
    ready: '.glance-check',
    wait: 2400,
    steps: async (p) => {
      await p.getByRole('button', { name: 'Back' }).first().click()
      await p.waitForTimeout(1800)
      await openProgress(p)
      await p.locator('details.progress-deeper > summary').first().click()
      await p.waitForTimeout(800)
    },
  },
  // The six moments under the serve path (Summit S2.6), in "More detail".
  {
    group: 'Today and Progress',
    name: '12b-progress-six',
    title: 'Progress, the serve in six moments',
    url: '/?demo=history',
    wait: 2400,
    full: false,
    steps: async (p) => {
      await openProgress(p)
      await p.locator('details.progress-deeper > summary').first().click()
      await p.waitForTimeout(800)
      await openSix(p)
    },
  },
  // A flat server who took up the kick (Summit S4.2): a speed chart for each type, and the types side by side.
  {
    group: 'Today and Progress',
    name: '12c-progress-types',
    title: 'Progress, flat and kick serves',
    url: '/?demo=types',
    wait: 2400,
    steps: openProgress,
  },
  {
    group: 'Today and Progress',
    name: '12d-progress-seconds',
    title: 'Progress, first serves against second',
    url: '/?demo=seconds',
    wait: 2400,
    steps: openProgress,
  },
  {
    group: 'Today and Progress',
    name: '12e-progress-points',
    title: 'Progress, where the points go over a session',
    url: '/?demo=history',
    wait: 2400,
    // "More on your typical serve" opened and brought to the top (S4.5).
    steps: async (p) => {
      await openProgress(p)
      const fold = p.locator('details.shape-more').first()
      await fold.locator('summary').click()
      await p.waitForTimeout(600)
      await fold.evaluate((el) => el.scrollIntoView({ block: 'start' }))
      await p.waitForTimeout(400)
    },
  },
  {
    group: 'Today and Progress',
    name: '13-settings',
    title: 'Settings',
    url: '/?demo=history',
    wait: 2400,
    steps: async (p) => {
      await p.getByLabel('Settings and backups').first().click()
      await p.waitForTimeout(900)
    },
  },
  {
    group: 'Today and Progress',
    name: '13b-settings-new',
    title: 'Settings, for a player who never chose',
    prefs: { seenFilmingGuide: true, askedToPersist: true },
    url: '/?demo=history',
    wait: 2400,
    steps: async (p) => {
      await p.getByLabel('Settings and backups').first().click()
      await p.waitForTimeout(900)
    },
  },

  // On court
  { group: 'On court', name: '14-glance', title: 'The court screen', url: '/?demo=glance', ready: '.glance', wait: 2400 },
  // The serve's type in one tap, beside where it landed (Summit S4.2).
  {
    group: 'On court',
    name: '14c-glance-type',
    title: 'The court screen, the serve’s type in one tap',
    url: '/?demo=glance',
    ready: '.glance',
    wait: 2400,
    full: false,
    steps: async (p) => {
      await p.locator('.glance-tags > summary').first().click()
      await p.waitForTimeout(600)
      await p.getByText('Judged as', { exact: true }).first().evaluate((el) => el.scrollIntoView({ block: 'center' }))
      await p.waitForTimeout(400)
    },
  },
  {
    group: 'On court',
    name: '14d-glance-box',
    title: 'The court screen, where in the box once it went in',
    url: '/?demo=glance',
    ready: '.glance',
    wait: 2400,
    full: false,
    // In, then where in the box (S4.6): the second row shows only once the serve went in.
    steps: async (p) => {
      await p.locator('.glance-tags > summary').first().click()
      await p.waitForTimeout(600)
      await p.getByRole('button', { name: 'In', exact: true }).first().click()
      await p.waitForTimeout(400)
      await p.getByRole('button', { name: 'Down the T', exact: true }).first().click()
      await p.waitForTimeout(400)
      await p.getByText('Where in the box?', { exact: true }).first().evaluate((el) => el.scrollIntoView({ block: 'center' }))
      await p.waitForTimeout(400)
    },
  },
  { group: 'On court', name: '14b-glance-real', title: 'The court screen on real footage', url: '/?demo=real&glance', ready: '.glance', wait: 6000 },
  { group: 'On court', name: '15-glance-refused', title: 'The court screen, a refused serve', url: '/?demo=glance-refused', ready: '.glance', wait: 2400 },
  // A refusal whose fix is a picture (Mirror M2.2): the body wasn't all in the picture.
  { group: 'On court', name: '15b-glance-refused-frame', title: 'The court screen, refused: not all of you in the picture', url: '/?demo=glance-refused&reason=body_not_visible', ready: '.glance', wait: 2400 },
  { group: 'On court', name: '16-glance-strain', title: 'The court screen, a strain warning', url: '/?demo=glance-strain', ready: '.glance', wait: 2400 },
  { group: 'On court', name: '17-glance-move', title: 'The court screen, a fault moving', url: '/?demo=glance-move', ready: '.glance', wait: 2400 },
  // Ready on the set's drill line, which only a guided set draws.
  { group: 'On court', name: '18-guided', title: 'A guided set, four serves in', url: '/?demo=guided', ready: '.glance-check', wait: 2400 },
  // A guided set on a miss (Summit S2.7): "No stop at the top", counted by its row.
  { group: 'On court', name: '18b-guided-miss', title: 'A guided set on a miss, four serves in', url: '/?demo=guided-miss', ready: '.glance-check', wait: 2400 },
  { group: 'On court', name: '19-guided-done', title: 'A guided set, passed', url: '/?demo=guided-done', ready: '.glance-check', wait: 2400 },

  // Practice
  { group: 'Practice', name: '20-practice', title: 'A practice video, checked', url: '/?demo=session', wait: 5000 },
  { group: 'Practice', name: '21-practice-plan', title: 'A practice video, before checking', url: '/?demo=session&plan', wait: 5000 },
  { group: 'Practice', name: '22-basket', title: 'A basket of serves', url: '/?demo=basket', wait: 9000 },

  // Never shot before Summit S0.1. The studio is the laptop rail's; a phone has no rail.
  {
    group: 'The studio',
    name: '23-studio',
    title: 'The studio, on a reopened serve',
    url: '/?demo=real',
    wait: 4000,
    sizes: ['laptop'],
    steps: async (p) => {
      // The rail sits beside Today and Progress, not over a report.
      await p.getByRole('button', { name: 'Back' }).first().click()
      await p.waitForTimeout(1800)
      await p.getByRole('button', { name: /^Studio/ }).first().click()
      await p.waitForTimeout(2000)
    },
  },
  { group: 'Sharing', name: '24-share-choice', title: 'The share choice', url: '/?demo=real', wait: 4000, steps: openShare },
  { group: 'Sharing', name: '25-poster', title: 'The picture a player shares', url: '/?demo=real', wait: 4000, full: false, steps: sharedFile('A picture of this serve') },
  { group: 'Sharing', name: '26-coach-page', title: "The coach's page", url: '/?demo=real', wait: 4000, steps: sharedFile('A page for my coach') },
  { group: 'States', name: '27-upload-refused', title: 'An uploaded clip, refused', url: '/?demo=refused', wait: 3000 },
  // Each refusal draws its fix (Summit S1.7): the blur above, a clip too short here.
  { group: 'States', name: '27b-upload-refused-short', title: 'An uploaded clip, refused: too short to read', url: '/?demo=refused&reason=too_few_frames', wait: 3000 },
  { group: 'States', name: '28-turned', title: 'A clip filmed with the phone on its side', url: '/?demo=turned', wait: 3000 },
  { group: 'States', name: '29-crash', title: 'Something broke', url: '/?demo=crash', wait: 2400 },
  { group: 'States', name: '30-progress-empty', title: 'Progress, with nothing filmed', url: '/progress', wait: 2400 },
  {
    group: 'States',
    name: '31-offline-download',
    title: 'The first download, with no signal',
    prefs: null,
    wait: 6000,
    steps: async (p, context) => {
      // The app's own code is in, as the service worker keeps it for a player
      // who has opened it before; only the download meets no signal. In the dev
      // server a module first asked for offline fails to load at all, and on a
      // phone that blanked the landing (S0.1's finding, for S1.7).
      await p.evaluate(() => import('/src/lib/warmupRun.ts'))
      await context.setOffline(true)
      // With no signal the landing says so and offers no download that can't run (S1.7).
      await p.waitForTimeout(1500)
    },
  },
  // A screen loaded on first use, opened with no signal (Summit S1.7): its own
  // screen, not the crash screen. Progress is fetched on its first open.
  {
    group: 'States',
    name: '31b-offline-screen',
    title: 'A screen opened for the first time, with no signal',
    url: '/?demo=history',
    wait: 2400,
    steps: async (p, context) => {
      await context.setOffline(true)
      await openProgress(p)
    },
  },
  // Each from the page showing (S1.7): the page is its own chunk, and after a recompile it
  // arrived late enough that a wait from the load shot its rise half done.
  { group: 'Info pages', name: '32a-plans', title: 'Plans', prefs: null, url: '/pricing', ready: '.info-body', wait: 1600 },
  { group: 'Info pages', name: '32b-accuracy', title: 'How sure I am', prefs: null, url: '/accuracy', ready: '.info-body', wait: 1600 },
  { group: 'Info pages', name: '32c-privacy', title: 'Privacy', prefs: null, url: '/privacy', ready: '.info-body', wait: 1600 },
  { group: 'Info pages', name: '32d-terms', title: 'Terms', prefs: null, url: '/terms', ready: '.info-body', wait: 1600 },
  { group: 'Info pages', name: '32e-credits', title: 'Credits', prefs: null, url: '/credits', ready: '.info-body', wait: 1600 },
]

/** The page's own measure of itself. Runs in the page. */
function measure() {
  // A closed fold's rows still have boxes, so they were counted as seen (S1.9).
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 && !el.closest('details:not([open]) > :not(summary)')
  }
  const onFirst = (el) => {
    const r = el.getBoundingClientRect()
    return r.top < innerHeight && r.bottom > 0
  }
  const doc = document.documentElement
  const height = Math.max(doc.scrollHeight, document.body.scrollHeight)
  // Over an open sheet, the first screen is the sheet (Mirror M0.2): the
  // screen behind it is dimmed and can't be pressed, so its words, controls
  // and lime action aren't counted as the sheet's.
  const modals = [...document.querySelectorAll('[role=dialog][aria-modal=true], dialog[open]')].filter(visible)
  const top = modals[modals.length - 1]
  const layer = top ?? document.body
  const controls = [...layer.querySelectorAll('button, a[href], input:not([type=hidden]), summary, select, [role=button]')].filter(visible)
  const main = document.querySelector('main') ?? document.body
  const words = (main.innerText.match(/\S+/g) ?? []).length
  // Words a player sees on the first screen, from the text nodes that sit on it.
  let firstWords = 0
  const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim() || !n.parentElement || !visible(n.parentElement)) continue
    range.selectNodeContents(n)
    const r = range.getBoundingClientRect()
    if (r.height > 0 && r.top < innerHeight && r.bottom > 0) firstWords += (n.textContent.match(/\S+/g) ?? []).length
  }
  // Lime as a fill on something pressable: DESIGN.md's "one main action".
  // Counting the screen behind a sheet made every sheet read 2 or 3.
  const LIME = 'rgb(205, 249, 74)'
  const limeActions = controls.filter((el) => {
    if (!onFirst(el)) return false
    const s = getComputedStyle(el)
    // Hovered, a primary is --lime-bright: the mouse rests where the last tap was (S1 close).
    return s.backgroundColor === LIME || /224, 255, 110/.test(s.backgroundColor) || /205, 249, 74|220, 255, 102|224, 255, 110/.test(s.backgroundImage)
  }).length
  // Text under the 14 px floor that a player reads (not hidden, not empty).
  const small = new Set()
  // Words read on court under DESIGN.md's 27 px (Summit S0.1): counted on
  // every screen, read on the court ones. A control has its own floor, 15 px,
  // so text inside one isn't counted here.
  const court = new Set()
  // A label drawn in a picture, at the size it is drawn (S1.9): read up close
  // with its picture, so listed on its own rather than as a line on court.
  const labels = new Set()
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el)) continue
    const own = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())
    if (!own) continue
    const px = parseFloat(getComputedStyle(el).fontSize)
    const name = `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''}`
    if (px < 14) small.add(`${name} ${px}px`)
    // Or one laid over a picture in HTML, marked as such (S2.1): the model's tag on its figure.
    if (el instanceof SVGElement || el.closest('[data-picture-label]')) {
      const scale = el instanceof SVGElement ? (el.getScreenCTM()?.a ?? 1) : 1
      if (el.getBoundingClientRect().top < innerHeight) labels.add(`“${el.textContent.trim().slice(0, 24)}” ${+(px * scale).toFixed(1)}px drawn`)
      continue
    }
    if (px < 27 && !el.closest('button, a, summary, [role=button], .sr-only') && el.getBoundingClientRect().top < innerHeight) {
      court.add(`${name} ${px}px: “${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 32)}”`)
    }
  }
  // A speed with no "about" or range beside it (DESIGN.md bans a speed without "about").
  const said = layer.innerText
  const bareSpeeds = []
  for (const m of said.matchAll(/(\d{2,3})\s*(mph|km\/h)/g)) {
    const before = said.slice(Math.max(0, m.index - 24), m.index)
    if (!/about|likely|between|\bto\s*$|–\s*$/i.test(before)) bareSpeeds.push(said.slice(Math.max(0, m.index - 16), m.index + m[0].length).replace(/\s+/g, ' ').trim())
  }
  // How much of the width past the rail has something on it, on the first
  // screen: the columns that words or pictures actually cover, in 8 px bins,
  // so a phone column alone in the middle reads about 0.4 and two full panes
  // nearer 0.9. Words count by their own line boxes, not their block's width.
  const rail = [...document.querySelectorAll('nav, aside, .rail')].find((el) => visible(el) && el.getBoundingClientRect().height > innerHeight * 0.6 && el.getBoundingClientRect().left < 4)
  const railRight = rail ? rail.getBoundingClientRect().right : 0
  const BIN = 8
  const bins = new Uint8Array(Math.ceil((innerWidth - railRight) / BIN))
  const cover = (r) => {
    if (r.width <= 0 || r.height <= 0 || r.top >= innerHeight || r.bottom <= 0) return
    const from = Math.max(0, Math.floor((r.left - railRight) / BIN))
    const to = Math.min(bins.length - 1, Math.floor((r.right - railRight - 1) / BIN))
    for (let i = from; i <= to; i++) bins[i] = 1
  }
  // A sheet's own width: the dimmed screen behind it is not the sheet using the width.
  const lines = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT)
  for (let n = lines.nextNode(); n; n = lines.nextNode()) {
    if (!n.textContent.trim() || !n.parentElement || !visible(n.parentElement) || (rail && rail.contains(n))) continue
    range.selectNodeContents(n)
    for (const r of range.getClientRects()) cover(r)
  }
  for (const el of layer.querySelectorAll('img, canvas, video, svg, figure')) {
    if (visible(el) && !(rail && rail.contains(el)) && el.getBoundingClientRect().width > 24) cover(el.getBoundingClientRect())
  }
  const span = bins.length ? bins.reduce((a, b) => a + b, 0) / bins.length : 0
  // Text cut off by a box that hides its overflow, on either side (Teach
  // T0.1): every line of words is held against each box round it that hides
  // or scrolls past its edge. It looked only sideways, at a box's own text, and
  // passed a line cut at a card's foot. A row that scrolls is `rowsCut`'s.
  const clippers = (el) => {
    const out = []
    for (let a = el; a && a !== document.body && a !== doc; a = a.parentElement) {
      const s = getComputedStyle(a)
      const x = /hidden|clip/.test(s.overflowX)
      const y = /hidden|clip/.test(s.overflowY)
      // Not screen-reader-only text, which is clipped to a pixel on purpose:
      // none of it is drawn, so no box further out can cut it either (Summit
      // S0.1 caught a card's edge "cutting" its own spoken label at 320 px).
      if ((x || y) && (a.clientWidth <= 2 || a.clientHeight <= 2)) return []
      if (x || y) out.push({ a, x, y })
    }
    return out
  }
  const clippedText = new Map()
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n = texts.nextNode(); n; n = texts.nextNode()) {
    if (!n.textContent.trim() || !n.parentElement || !visible(n.parentElement)) continue
    const boxes = clippers(n.parentElement)
    if (!boxes.length) continue
    range.selectNodeContents(n)
    const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0)
    for (const { a, x, y } of boxes) {
      const b = a.getBoundingClientRect()
      const cut = rects.some((r) => (x && (r.left < b.left - 1 || r.right > b.right + 1)) || (y && (r.top < b.top - 1 || r.bottom > b.bottom + 1)))
      if (cut && !clippedText.has(n.parentElement)) {
        clippedText.set(n.parentElement, `“${n.textContent.trim().slice(0, 40)}” in .${String(a.className).split(' ')[0] || a.tagName.toLowerCase()}`)
        break
      }
    }
  }
  const clipped = clippedText.size
  // How far one pane runs on past the other (Teach T3.7): on a screen laid out
  // in two panes, the stretch, in screens, where one has nothing beside the
  // other. Read off the page's layout, so a pane held in view still counts.
  let paneRun = 0
  for (const grid of document.querySelectorAll('.shell > *')) {
    const g = getComputedStyle(grid)
    if (g.display !== 'grid' || g.gridTemplateColumns.split(' ').length < 2 || !visible(grid)) continue
    const box = grid.getBoundingClientRect()
    const ends = [0, 0]
    for (const kid of grid.children) {
      if (!visible(kid) || getComputedStyle(kid).position === 'absolute' || getComputedStyle(kid).position === 'fixed') continue
      const r = kid.getBoundingClientRect()
      if (r.width > box.width * 0.7) continue
      const side = r.left + r.width / 2 < box.left + box.width / 2 ? 0 : 1
      ends[side] = Math.max(ends[side], r.bottom - box.top)
    }
    if (ends[0] && ends[1]) paneRun = Math.max(paneRun, Math.abs(ends[0] - ends[1]) / innerHeight)
  }
  // What a report's first screen holds (Summit S1.1): each part the page marks
  // data-first (the picture, the fix, the feel, the step, the score and the
  // action), wholly on the first screen and clear of a bar fixed at its foot,
  // which counts as held where its own controls show. A picture counts when
  // its top shows and most of it is above the foot: the studio's player runs
  // on into its own controls.
  let foot = innerHeight
  for (const el of layer.querySelectorAll('*')) {
    if (getComputedStyle(el).position !== 'fixed' || !visible(el)) continue
    const r = el.getBoundingClientRect()
    if (r.bottom < innerHeight - 1 || r.top < innerHeight / 2) continue
    for (const kid of el.children) if (visible(kid)) foot = Math.min(foot, kid.getBoundingClientRect().top)
  }
  const inFixed = (el) => {
    for (let a = el; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).position === 'fixed') return true
    return false
  }
  const marked = [...layer.querySelectorAll('[data-first]')].filter(visible)
  const firstHeld = []
  const firstMissing = []
  for (const kind of [...new Set(marked.map((el) => el.dataset.first))]) {
    const held = marked
      .filter((el) => el.dataset.first === kind)
      .some((el) => {
        // A player's picture is its stage: the rows under it (its controls,
        // moments, caption) grew past a quarter of the section (S1 close).
        const r = (kind === 'picture' && el.querySelector('.player-stage')) ? el.querySelector('.player-stage').getBoundingClientRect() : el.getBoundingClientRect()
        const end = inFixed(el) ? innerHeight : foot
        if (kind === 'picture') return r.top >= -1 && Math.min(r.bottom, end) - r.top >= 0.75 * r.height
        return r.top >= -1 && r.bottom <= end + 1
      })
    ;(held ? firstHeld : firstMissing).push(kind)
  }
  return {
    screens: +(height / innerHeight).toFixed(1),
    firstHeld,
    firstMissing,
    clipped,
    clippedText: [...clippedText.values()].slice(0, 8),
    controls: controls.length,
    firstScreenControls: controls.filter(onFirst).length,
    words,
    firstScreenWords: firstWords,
    limeActions,
    underFloor: [...small].slice(0, 12),
    underCourt: [...court].slice(0, 16),
    pictureLabels: [...labels].slice(0, 16),
    bareSpeeds: bareSpeeds.slice(0, 8),
    // Against the page's own width, not the window's: on a phone, a page wider than
    // the screen widens the window to fit and zooms out, so the two agree (S1.8).
    // A saved picture opened on its own is the browser's viewer, not a screen.
    sideways: !document.contentType.startsWith('image/') && doc.scrollWidth > doc.clientWidth + 1,
    widthUse: +span.toFixed(2),
    // Every word the screen shows, top to bottom (Voice V0.3), so a set can be read and scored line by line.
    text: layer.innerText.replace(/\n{3,}/g, '\n\n').trim().slice(0, 12000),
    paneRun: +paneRun.toFixed(1),
  }
}

/**
 * What only shows when the player opens it, or scrolls (Teach T0.1). Runs in
 * the page, after the shot and its measure, because it presses things.
 *
 * - `meaningsCut`: every dotted word on the top layer is opened in turn, and
 *   its meaning held against each box round it that hides its overflow, and
 *   against the screen's sides. The score card cut "A solid serve to build
 *   on" off at its foot on a laptop, and nothing measured it.
 * - `rowsCut`: a row that scrolls sideways with an item cut at its edge, and
 *   nothing (a fade, a mask) to say there is more.
 */
async function probeCuts() {
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  const doc = document.documentElement
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05
  }
  const name = (el) => `.${String(el.className).split(' ')[0] || el.tagName.toLowerCase()}`
  const modals = [...document.querySelectorAll('[role=dialog][aria-modal=true], dialog[open]')].filter(visible)
  const layer = modals[modals.length - 1] ?? document.body

  const meaningsCut = []
  for (const word of [...layer.querySelectorAll('.term-word')].filter(visible)) {
    word.click()
    await frame()
    // By the id it controls: the meaning may be drawn on the page's top layer, away from the word (T3.1).
    const meaning = document.getElementById(word.getAttribute('aria-controls') ?? '') ?? word.parentElement?.querySelector('.term-meaning')
    if (meaning) {
      const m = meaning.getBoundingClientRect()
      let by = m.left < -1 || m.right > innerWidth + 1 ? 'the screen' : undefined
      for (let a = meaning.parentElement; !by && a && a !== document.body && a !== doc; a = a.parentElement) {
        const s = getComputedStyle(a)
        const x = !/visible/.test(s.overflowX)
        const y = !/visible/.test(s.overflowY)
        if (!x && !y) continue
        const b = a.getBoundingClientRect()
        if ((x && (m.left < b.left - 1 || m.right > b.right + 1)) || (y && (m.top < b.top - 1 || m.bottom > b.bottom + 1))) by = name(a)
      }
      if (by) meaningsCut.push(`“${word.textContent.trim().slice(0, 40)}” by ${by}`)
      word.click()
      await frame()
    }
  }

  const masked = (el) => {
    for (let a = el, i = 0; a && i < 3; a = a.parentElement, i++) {
      const s = getComputedStyle(a)
      if ((s.maskImage && s.maskImage !== 'none') || (s.webkitMaskImage && s.webkitMaskImage !== 'none')) return true
    }
    return false
  }
  const rowsCut = []
  for (const row of layer.querySelectorAll('*')) {
    const s = getComputedStyle(row)
    if (!/auto|scroll/.test(s.overflowX) || row.scrollWidth <= row.clientWidth + 1 || !visible(row) || masked(row)) continue
    const b = row.getBoundingClientRect()
    const cut = [...row.children].find((c) => {
      const r = c.getBoundingClientRect()
      return visible(c) && c.textContent.trim() && ((r.left < b.right - 8 && r.right > b.right + 8) || (r.right > b.left + 8 && r.left < b.left - 8))
    })
    if (cut) rowsCut.push(`${name(row)}: “${cut.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)}”`)
  }
  return { meaningsCut, rowsCut }
}

async function shoot(browser, set, sizeName, screen) {
  const size = SIZES[sizeName]
  const dir = join(gallery, set, sizeName)
  mkdirSync(dir, { recursive: true })
  const context = await browser.newContext({
    viewport: size.viewport,
    deviceScaleFactor: size.scale,
    hasTouch: size.touch,
    isMobile: size.touch,
    colorScheme: 'dark',
    reducedMotion: MODE === 'reduced' ? 'reduce' : 'no-preference',
    permissions: ['camera', 'microphone'],
  })
  const prefs = screen.prefs === undefined ? BACK : screen.prefs
  if (prefs) await context.addInitScript((p) => localStorage.setItem('serve-coach-prefs', JSON.stringify(p)), prefs)
  // No system share sheet in a tour: a share falls through to the download a laptop gets.
  await context.addInitScript(() => {
    delete Navigator.prototype.share
    delete Navigator.prototype.canShare
  })
  if (MODE === 'large') {
    await context.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const style = document.createElement('style')
        style.textContent = 'html { font-size: 200% !important }'
        document.head.append(style)
      })
    })
  }
  let page = await context.newPage()
  const console_ = []
  page.on('console', (m) => {
    if (m.type() !== 'error' && m.type() !== 'warning') return
    const text = m.text().slice(0, 240)
    // MediaPipe's own logging, which it writes to the console's error and
    // warning channels: kept, but not counted as the app's errors.
    const engine = /^[WIE]\d{4} |TensorFlow Lite|XNNPACK|gl_context|landmark_projection/.test(text)
    console_.push({ type: engine ? 'engine-log' : m.type(), text })
  })
  page.on('pageerror', (e) => console_.push({ type: 'pageerror', text: String(e).slice(0, 240) }))
  const entry = { name: screen.name, title: screen.title, group: screen.group, size: sizeName, ...(MODE ? { mode: MODE } : {}) }
  try {
    await page.goto(base + (screen.url ?? '/'), { waitUntil: 'load', timeout: 60_000 })
    if (screen.ready) {
      await page.waitForSelector(screen.ready, { state: 'visible', timeout: 30_000 }).catch(() => {
        throw new Error(`the screen never showed ${screen.ready}`)
      })
    }
    await page.waitForTimeout(screen.wait ?? 900)
    // A step may hand back another page to shoot: a shared file, opened.
    const handed = screen.steps ? await screen.steps(page, context) : undefined
    if (handed?.page) page = handed.page
    await page.waitForTimeout(400)
    const shot = `${screen.name}.jpg`
    await page.screenshot({ path: join(dir, shot), type: 'jpeg', quality: 72 })
    Object.assign(entry, await page.evaluate(measure))
    entry.shot = `${set}/${sizeName}/${shot}`
    if (screen.full !== false && entry.screens > 1.05) {
      const full = `${screen.name}-full.jpg`
      await page.screenshot({ path: join(dir, full), type: 'jpeg', quality: 62, fullPage: true })
      entry.full = `${set}/${sizeName}/${full}`
    }
    // Last, because it presses things: the shots are of the screen as it opened.
    Object.assign(entry, await page.evaluate(probeCuts))
    console.log(
      `${sizeName} ${screen.name}: ${entry.screens} screens, ${entry.firstScreenWords} words first, ` +
        `${entry.limeActions} lime, ${entry.underFloor.length} under 14px${entry.sideways ? ', SIDEWAYS' : ''}${entry.clipped ? `, ${entry.clipped} CLIPPED` : ''}` +
        `${entry.meaningsCut.length ? `, ${entry.meaningsCut.length} MEANING CUT` : ''}${entry.rowsCut.length ? `, ${entry.rowsCut.length} ROW CUT` : ''}` +
        `, width ${entry.widthUse}${entry.paneRun ? `, panes off by ${entry.paneRun}` : ''}` +
        `${entry.firstMissing.length ? `, FIRST SCREEN LACKS ${entry.firstMissing.join(' ')}` : entry.firstHeld.length ? `, first screen holds ${entry.firstHeld.length}` : ''}` +
        `${screen.group === 'On court' ? `, ${entry.underCourt.length} under 27px${entry.pictureLabels.length ? ` (${entry.pictureLabels.length} picture labels apart)` : ''}` : ''}${entry.bareSpeeds.length ? `, ${entry.bareSpeeds.length} BARE SPEED` : ''}` +
        `${console_.some((c) => c.type === 'error' || c.type === 'pageerror') ? ', CONSOLE ERRORS' : ''}`,
    )
    for (const what of [...(entry.clippedText ?? []), ...entry.meaningsCut, ...entry.rowsCut]) console.log(`    cut: ${what}`)
    for (const what of entry.bareSpeeds) console.log(`    speed: ${what}`)
  } catch (e) {
    entry.failed = String(e).slice(0, 300)
    console.log(`${sizeName} ${screen.name}: FAILED ${entry.failed}`)
  } finally {
    entry.console = console_
    await context.close().catch(() => {})
  }
  return entry
}

function readSets() {
  return readdirSync(gallery, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(gallery, d.name, 'log.json')))
    .map((d) => ({ set: d.name, ...JSON.parse(readFileSync(join(gallery, d.name, 'log.json'), 'utf8')) }))
    .sort((a, b) => a.takenAt.localeCompare(b.takenAt))
}

/** One page, opened from disk, that pairs any two sets screen by screen. */
function writeIndex() {
  const sets = readSets()
  const data = JSON.stringify(sets.map(({ set, takenAt, commit, shots }) => ({ set, takenAt, commit, shots })))
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Serve Coach screen tour</title>
<style>
  :root { color-scheme: dark; --ink:#0b0f14; --panel:#141b24; --fg:#e8eef5; --muted:#9aa7b8; --lime:#cdf94a; --work:#ff7a59 }
  body { margin:0; background:var(--ink); color:var(--fg); font:16px/1.45 system-ui, sans-serif }
  header { position:sticky; top:0; z-index:2; background:rgba(11,15,20,.94); backdrop-filter:blur(8px); padding:14px 24px; display:flex; gap:16px; align-items:center; flex-wrap:wrap; border-bottom:1px solid #1f2a36 }
  h1 { font-size:20px; margin:0 12px 0 0 }
  label { color:var(--muted); font-size:15px }
  select { font:inherit; background:var(--panel); color:var(--fg); border:1px solid #2a3746; border-radius:10px; padding:6px 10px }
  main { padding:8px 24px 64px }
  h2 { font-size:18px; margin:32px 0 8px; color:var(--lime) }
  .row { display:grid; grid-template-columns:220px 1fr 1fr; gap:16px; padding:16px 0; border-bottom:1px solid #1a2430; align-items:start }
  .row.laptop { grid-template-columns:220px 1fr 1fr }
  .meta h3 { font-size:16px; margin:0 0 6px }
  .meta p { margin:0; color:var(--muted); font-size:14px }
  figure { margin:0 }
  figure img { width:100%; max-width:420px; border-radius:12px; display:block; background:#000 }
  .laptop figure img { max-width:100% }
  figcaption { font-size:14px; color:var(--muted); margin-top:6px }
  figcaption a { color:var(--muted) }
  .bad { color:var(--work) }
  .none { color:var(--muted); font-style:italic; padding:24px 0 }
  ul.console { margin:6px 0 0; padding-left:18px; font-size:14px; color:var(--work); max-width:420px; overflow-wrap:anywhere }
</style>
</head>
<body>
<header>
  <h1>Screen tour</h1>
  <label>Before <select id="a"></select></label>
  <label>After <select id="b"></select></label>
  <label>Size <select id="size"><option>phone</option><option>laptop</option><option>narrow</option></select></label>
</header>
<main id="out"></main>
<script>
const SETS = ${data};
const q = new URLSearchParams(location.search);
const a = document.getElementById('a'), b = document.getElementById('b'), size = document.getElementById('size');
for (const s of SETS) { a.add(new Option(s.set + ' (' + s.takenAt.slice(0, 10) + ')', s.set)); b.add(new Option(s.set + ' (' + s.takenAt.slice(0, 10) + ')', s.set)); }
a.value = q.get('a') || (SETS[0] && SETS[0].set); b.value = q.get('b') || (SETS.at(-1) && SETS.at(-1).set); size.value = q.get('size') || 'phone';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function cell(shot) {
  if (!shot) return '<div class="none">Not taken in this set</div>';
  if (shot.failed) return '<div class="none bad">Failed: ' + esc(shot.failed) + '</div>';
  const notes = [shot.screens + ' screens', shot.firstScreenWords + ' words on the first screen', shot.limeActions + ' lime'];
  if (shot.underFloor.length) notes.push('<span class="bad">' + shot.underFloor.length + ' under 14 px</span>');
  if (shot.group === 'On court' && shot.underCourt && shot.underCourt.length) notes.push('<span class="bad" title="' + esc(shot.underCourt.join('\\n')) + '">' + shot.underCourt.length + ' under 27 px on court</span>');
  if (shot.bareSpeeds && shot.bareSpeeds.length) notes.push('<span class="bad" title="' + esc(shot.bareSpeeds.join('\\n')) + '">' + shot.bareSpeeds.length + ' speed without about</span>');
  if (shot.mode) notes.push(shot.mode === 'large' ? 'text at 200%' : 'reduced motion');
  if (shot.sideways) notes.push('<span class="bad">scrolls sideways</span>');
  const cuts = [...(shot.clippedText || []), ...(shot.meaningsCut || []), ...(shot.rowsCut || [])];
  if (cuts.length) notes.push('<span class="bad" title="' + esc(cuts.join('\\n')) + '">' + cuts.length + ' cut off</span>');
  if (shot.size === 'laptop') notes.push('spans ' + Math.round(shot.widthUse * 100) + '% of the width');
  if (shot.paneRun >= 0.5) notes.push((shot.paneRun >= 1 ? '<span class="bad">' : '<span>') + 'one pane runs ' + shot.paneRun + ' screens past the other</span>');
  const errors = shot.console.filter((c) => c.type === 'error' || c.type === 'pageerror');
  return '<figure><a href="' + (shot.full || shot.shot) + '"><img loading="lazy" src="' + shot.shot + '" alt="' + esc(shot.title) + '"></a>' +
    '<figcaption>' + notes.join(', ') + (shot.full ? ', <a href="' + shot.full + '">whole page</a>' : '') + '</figcaption>' +
    (errors.length ? '<ul class="console">' + errors.map((c) => '<li>' + esc(c.type + ': ' + c.text) + '</li>').join('') + '</ul>' : '') + '</figure>';
}
function render() {
  const A = SETS.find((s) => s.set === a.value), B = SETS.find((s) => s.set === b.value);
  const pick = (S, n) => S && S.shots.find((s) => s.name === n && s.size === size.value);
  const names = [];
  for (const S of [A, B]) for (const s of (S ? S.shots : [])) if (s.size === size.value && !names.some((n) => n.name === s.name)) names.push(s);
  names.sort((x, y) => x.name.localeCompare(y.name, 'en', { numeric: true }));
  let group = '', html = '';
  for (const n of names) {
    if (n.group !== group) { group = n.group; html += '<h2>' + esc(group) + '</h2>'; }
    html += '<div class="row ' + size.value + '"><div class="meta"><h3>' + esc(n.title) + '</h3><p>' + esc(n.name) + '</p></div>' + cell(pick(A, n.name)) + cell(pick(B, n.name)) + '</div>';
  }
  document.getElementById('out').innerHTML = html || '<p class="none">No shots yet.</p>';
  history.replaceState(null, '', '?a=' + a.value + '&b=' + b.value + '&size=' + size.value);
}
for (const el of [a, b, size]) el.onchange = render;
render();
</script>
</body>
</html>
`
  writeFileSync(join(gallery, 'index.html'), html)
  console.log(`index: ${sets.length} sets, ${join('docs', 'elevate', 'gallery', 'index.html')}`)
}

/** Two sets side by side as one picture, for a report in a chat. */
async function writeSheet(a, b, sizeName = 'phone', only) {
  const pw = loadPlaywright()
  const browser = await pw.chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: sizeName === 'phone' ? 1100 : 1600, height: 900 } })
  const url = `file:///${join(gallery, 'index.html').replace(/\\/g, '/')}?a=${a}&b=${b}&size=${sizeName}`
  await page.goto(url)
  await page.waitForTimeout(600)
  if (only) {
    await page.evaluate((o) => {
      for (const row of document.querySelectorAll('.row')) if (!o.split(',').some((n) => row.textContent.includes(n))) row.remove()
      for (const h of document.querySelectorAll('h2')) if (!h.nextElementSibling || h.nextElementSibling.tagName === 'H2') h.remove()
    }, only)
  }
  await page.evaluate(() => Promise.all([...document.images].map((i) => (i.loading = 'eager', i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r))))))
  const file = join(gallery, `${a}-${b}-${sizeName}${only ? '-' + only.replace(/[^a-z0-9]+/gi, '_') : ''}.jpg`)
  await page.screenshot({ path: file, type: 'jpeg', quality: 70, fullPage: true })
  await browser.close()
  console.log(file)
}

const args = process.argv.slice(2)
if (args[0] === '--index') {
  writeIndex()
} else if (args[0] === '--sheet') {
  await writeSheet(args[1], args[2], args[3], args[4])
} else {
  const set = args[0]
  const only = args[1]
  if (!set || set.startsWith('-')) throw new Error('name the set: node scripts/tour.mjs w0')
  const sizes = process.env.SIZE ? [process.env.SIZE] : DEFAULT_SIZES
  for (const s of sizes) if (!SIZES[s]) throw new Error(`SIZE must be one of ${Object.keys(SIZES).join(', ')}`)
  const logFile = join(gallery, set, 'log.json')
  const previous = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : { shots: [] }
  const { execSync } = await import('node:child_process')
  const commit = execSync('git rev-parse --short HEAD').toString().trim()
  const dirty = execSync('git status --porcelain -- src').toString().trim() !== ''
  const pw = loadPlaywright()
  const browser = await pw.chromium.launch({
    channel: 'chrome',
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
  })
  const shots = []
  try {
    for (const size of sizes) {
      for (const screen of SCREENS) {
        if (only && !screen.name.includes(only)) continue
        // A screen that exists at one size only (the studio is the laptop rail's); the narrow pass shoots what a phone does.
        if (screen.sizes && !screen.sizes.includes(size === 'narrow' ? 'phone' : size)) continue
        if (screen.needs && !existsSync(screen.needs)) {
          console.log(`${size} ${screen.name}: skipped, no ${screen.needs}`)
          continue
        }
        shots.push(await shoot(browser, set, size, screen))
      }
    }
  } finally {
    await browser.close()
  }
  const kept = previous.shots.filter((s) => !shots.some((n) => n.name === s.name && n.size === s.size))
  const all = [...kept, ...shots].sort((x, y) => x.size.localeCompare(y.size) || x.name.localeCompare(y.name, 'en', { numeric: true }))
  mkdirSync(join(gallery, set), { recursive: true })
  writeFileSync(logFile, JSON.stringify({ takenAt: previous.takenAt ?? new Date().toISOString(), commit: commit + (dirty ? '+' : ''), shots: all }, null, 2))
  const errors = shots.reduce((n, s) => n + s.console.filter((c) => c.type === 'error' || c.type === 'pageerror').length, 0)
  const failed = shots.filter((s) => s.failed).length
  console.log(`${set}: ${shots.length} shots, ${failed} failed, ${errors} console errors`)
  writeIndex()
}
