/**
 * Sharing that says how it went (Summit S5.4).
 *
 * Every share, save and export in the app runs through `useShareState`'s
 * cycle. A share that came back `'failed'` already said so (S1.7); one that
 * threw or rejected left the cycle on `'working'`, so the button stayed
 * disabled on "Preparing…" until the screen closed. The picture cards draw on
 * a canvas and the coach page loads its own chunk: either can throw before
 * any share sheet opens.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import ShareChoice from '../../screens/report/ShareChoice'
import { FAILED_LINE, runShare, type ShareOutcome, type SharingState } from '../useShareState'
import { assert, check, heading, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: string) => string }
const src = (f: string) => fs.readFileSync(`src/${f}`, 'utf8')
const noop = () => {}

/** Runs one share through the cycle and keeps every state it set. */
async function states(share: () => Promise<ShareOutcome>): Promise<SharingState[]> {
  const seen: SharingState[] = []
  await runShare(share, (s) => seen.push(s))
  return seen
}

heading('A share that throws or rejects says so (S5.4)')

await check('a share that rejects ends failed, not on "Preparing…"', async () => {
  const seen = await states(() => Promise.reject(new Error('the canvas would not draw')))
  assert(seen.join(' ') === 'working failed', `went ${seen.join(', ')}`)
})

await check('a share that throws before it returns a promise ends failed too', async () => {
  const seen = await states(() => {
    throw new Error('the coach page’s chunk would not load')
  })
  assert(seen.join(' ') === 'working failed', `went ${seen.join(', ')}`)
})

await check('a share that rejects late, after the sheet opened, still ends failed', async () => {
  const seen = await states(() => new Promise<ShareOutcome>((_, fail) => setTimeout(() => fail(new Error('late')), 5)))
  assert(seen.join(' ') === 'working failed', `went ${seen.join(', ')}`)
})

await check('every outcome a share can say ends somewhere other than working', async () => {
  const ends: Record<ShareOutcome, SharingState> = { shared: 'done', downloaded: 'done', cancelled: 'idle', failed: 'failed' }
  for (const [outcome, end] of Object.entries(ends) as [ShareOutcome, SharingState][]) {
    const seen = await states(async () => outcome)
    assert(seen.join(' ') === `working ${end}`, `${outcome} went ${seen.join(', ')}`)
  }
})

check('every share button goes through the cycle, and is held only while working', () => {
  const hook = src('components/useShareState.ts')
  assert(/await runShare\(share, setSharing\)/.test(hook), 'the hook no longer runs its share through the guarded cycle')
  assert(/try \{\s*outcome = await share\(\)\s*\} catch \{\s*outcome = 'failed'/.test(hook), 'a share that throws no longer reads as failed')
  for (const f of ['components/ProgressShare.tsx', 'components/ConsistencyPanel.tsx', 'screens/Report.tsx', 'components/Studio.tsx']) {
    assert(src(f).includes('useShareState('), `${f} shares outside the cycle`)
  }
  // The only disabled share button is the one mid-share: a failure frees it to try again.
  const option = src('components/ProgressShare.tsx')
  assert(option.includes("disabled={sharing === 'working'}"), 'a failed share leaves its button held')
})

check('the failure is one line, on the button that tried, and to a screen reader', () => {
  const out = renderToStaticMarkup(createElement(ShareChoice, { card: 'failed', onCard: noop, coach: 'idle', onCoach: noop }))
  assert(out.includes(FAILED_LINE) && !out.includes('Preparing'), 'a failed picture still reads as preparing')
  const sentences = FAILED_LINE.split(/[.!?](\s|$)/).filter((s) => s.trim().length > 1)
  assert(sentences.length <= 2 && FAILED_LINE.split(/\s+/).length <= 25, 'the failure is longer than a line')
})

report()
