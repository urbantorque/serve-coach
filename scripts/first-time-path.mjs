#!/usr/bin/env node
/**
 * The first-time path, walked (Teach T3.9): a gate in `npm run release`, and
 * on its own `node scripts/first-time-path.mjs [base]` (the dev server,
 * http://localhost:5180, by default).
 *
 * From an empty device, the way a first-time player meets the app: the
 * landing, the sample report, back, a real serve uploaded, the check, its
 * report, back, then Today. The serve is the landing's own clip
 * (`landing/serve.mp4`, the licensed bench serve), so the walk needs nothing
 * outside the build. On each screen it asks what a first-time player needs:
 * - where am I: a heading that says which screen this is;
 * - what do I do: one lime action at most, and the next step named in words;
 * - how do I get out: a way back, on every screen under the first.
 *
 * Dev tooling: nothing here ships. The browser is the Playwright that
 * `playwright-cli` installs, as in `release.mjs`.
 */
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(import.meta.url), '..', '..')

/** What a screen shows a player, read in the page. */
export function look() {
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05
  }
  // Over an open sheet, the screen is the sheet, as the tour reads it.
  const modals = [...document.querySelectorAll('[role=dialog][aria-modal=true], dialog[open]')].filter(visible)
  const layer = modals[modals.length - 1] ?? document.body
  const controls = [...layer.querySelectorAll('button, a[href], input:not([type=hidden]), summary, select, [role=button]')].filter(visible)
  const LIME = 'rgb(205, 249, 74)'
  const lime = controls.filter((el) => {
    const s = getComputedStyle(el)
    return s.backgroundColor === LIME || /205, 249, 74|220, 255, 102|224, 255, 110/.test(s.backgroundImage)
  })
  const name = (el) => (el.getAttribute('aria-label') || el.innerText || '').replace(/\s+/g, ' ').trim()
  const heading = [...layer.querySelectorAll('h1, h2, [role=heading]')].find(visible)
  const back = controls.find((el) => /^(back|close|cancel|stop)\b/i.test(name(el)))
  return {
    heading: heading ? heading.innerText.replace(/\s+/g, ' ').trim() : '',
    lime: lime.map(name),
    back: back ? name(back) : '',
    text: layer.innerText.replace(/\s+/g, ' '),
  }
}

/**
 * Walks the path in a fresh browser context and returns every screen's
 * answers and every missing one. `next` is how that screen names the next
 * step, held to the page's words.
 */
export async function walkFirstTime(browser, base, say = console.log) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)))
  const failures = []
  const screens = []

  const check = async (screen, { top = false, next }) => {
    await page.waitForTimeout(600)
    const seen = await page.evaluate(look)
    const missing = []
    if (!seen.heading) missing.push('no heading says where you are')
    if (seen.lime.length > 1) missing.push(`${seen.lime.length} lime actions (${seen.lime.join(', ')})`)
    if (!top && !seen.back) missing.push('no way back')
    const named = seen.text.match(next)
    if (!named) missing.push(`the next step isn’t named (${next})`)
    screens.push({ screen, heading: seen.heading, lime: seen.lime[0] ?? '', back: seen.back, next: named?.[0] ?? '' })
    say(`${missing.length ? '✗' : '✓'} ${screen}: “${seen.heading}”${seen.lime.length ? `, lime “${seen.lime[0]}”` : ''}${seen.back ? `, back “${seen.back}”` : ''}, next “${named?.[0] ?? '—'}”`)
    for (const m of missing) {
      say(`    ${m}`)
      failures.push(`${screen}: ${m}`)
    }
  }

  try {
    await page.goto(base + '/')
    await page.getByText('See a sample report').first().waitFor({ timeout: 20000 })
    await check('the landing', { top: true, next: /Film my serve|Upload a video/ })

    await page.getByText('See a sample report').first().click()
    await page.getByText('Work on this next').first().waitFor({ timeout: 20000 })
    await check('the sample report', { next: /What to do now[^.]{0,80}/ })

    await page.getByRole('button', { name: 'Back' }).first().click()
    await page.getByText('See a sample report').first().waitFor({ timeout: 20000 })

    // A first-time player's own serve: chosen from the device, then read.
    const clip = join(root, 'dist', 'landing', 'serve.mp4')
    const file = existsSync(clip) ? clip : join(root, 'public', 'landing', 'serve.mp4')
    await page.locator('input[type=file]').first().setInputFiles(file)
    await page.waitForTimeout(1500)
    // A first-time player may be asked which hand they serve with first.
    const hand = page.getByRole('button', { name: /^Right/ })
    if (await hand.first().isVisible().catch(() => false)) {
      await check('which hand', { next: /right|left/i })
      await hand.first().click()
    }
    await check('the check', { next: /Checking[^.]{0,80}|Reading[^.]{0,80}|Finding[^.]{0,80}/i })

    await page.getByText('Work on this next').first().waitFor({ timeout: 180000 })
    await check('its report', { next: /What to do now[^.]{0,80}/ })

    await page.getByRole('button', { name: 'Back' }).first().click()
    await page.waitForTimeout(1500)
    // A report with a fix puts its step on Today. One with nothing to fix sets
    // no goal there (Teach T1.8, `firstFixToday.test.ts`), and its next step is
    // the next serve filmed. The landing serve's read here is that report since
    // Summit S3.3: it is a first read, made before the sharper tracker is on the
    // phone, where the elbow at the drop sits inside the camera's own noise and
    // is hedged. Its full read names the drop.
    const nothingToFix = screens.at(-1)?.heading === 'Keep serving like this'
    await check('Today', { top: true, next: nothingToFix ? /Film again[^.]{0,80}/ : /Next on court[^.]{0,80}|See how to do it/ })
  } catch (e) {
    failures.push(`the walk stopped: ${String(e).split('\n')[0].slice(0, 200)}`)
    say(`✗ the walk stopped: ${String(e).split('\n')[0].slice(0, 200)}`)
  } finally {
    await ctx.close()
  }
  for (const e of errors) failures.push(`page error: ${e}`)
  return { ok: failures.length === 0, failures, screens }
}

/** The Playwright that `playwright-cli` installs, else one in the project. */
export function playwright() {
  for (const p of [join(process.env.APPDATA ?? '', 'npm/node_modules/@playwright/cli/node_modules/playwright'), 'playwright']) {
    try {
      return createRequire(join(root, 'package.json'))(p)
    } catch {
      /* the next place */
    }
  }
  return undefined
}

if (process.argv[1] && fileURLToPath(import.meta.url) === join(process.argv[1])) {
  const base = process.argv[2] ?? 'http://localhost:5180'
  const pw = playwright()
  if (!pw) {
    console.error('no Playwright: install playwright-cli')
    process.exit(1)
  }
  const browser = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch())
  try {
    const { ok, failures } = await walkFirstTime(browser, base)
    console.log(ok ? 'the first-time path holds' : `${failures.length} missing on the first-time path`)
    process.exitCode = ok ? 0 : 1
  } finally {
    await browser.close()
  }
}
