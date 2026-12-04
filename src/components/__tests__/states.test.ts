/**
 * Every state designed (Summit S1.7).
 *
 * The screens a player meets when something isn't there or didn't work: a
 * failed share, save, export or restore says so in one line where it was
 * tried; an empty Progress draws the chart it starts with; a screen that
 * can't be fetched with no signal gets a screen of its own, and the landing's
 * download says there's no signal. The refused upload's own screen is held
 * in `pictures.test.ts`, beside the court screen's refusal.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import ShareChoice from '../../screens/report/ShareChoice'
import Progress from '../../screens/Progress'
import WarmupNote from '../WarmupNote'
import { OfflineScreen } from '../ErrorBoundary'
import { FAILED_LINE } from '../useShareState'
import { isChunkFailure } from '../../lib/chunkFailure'
import { importBackup } from '../../lib/storage/restore'
import { normalise, type Session } from '../../lib/storage/db'
import { sampleAnalysis } from '../../dev/sampleAnalysis'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: string) => string; readdirSync: (p: string) => string[] }
const src = (f: string) => fs.readFileSync(`src/${f}`, 'utf8')
const noop = () => {}

heading('A failure says so, in one line (S1.7)')

check('a share or a save that failed says so on the button that tried, and to a screen reader', () => {
  const out = renderToStaticMarkup(createElement(ShareChoice, { card: 'failed', onCard: noop, coach: 'idle', onCoach: noop }))
  assert(out.includes(FAILED_LINE), 'a failed picture reads as if nothing happened')
  assert(/role="status"[^>]*>[^<]*That didn’t work/.test(out), 'a screen reader isn’t told the share failed')
  // Every user of the share cycle shows the failure, the studio's saves included.
  const users = ['screens/Report.tsx', 'screens/report/ShareChoice.tsx', 'components/ProgressShare.tsx', 'components/ConsistencyPanel.tsx', 'components/Studio.tsx']
  for (const f of users) {
    const code = src(f)
    if (f === 'screens/Report.tsx') assert(code.includes('useShareState('), 'the report no longer shares through the cycle')
    else assert(code.includes('FAILED_LINE'), `${f} never says a share or save failed`)
  }
  assert(/outcome === 'failed' \? 'failed'/.test(src('components/useShareState.ts')), 'a failure is still read as nothing happened')
  for (const f of ['components/PosePlayer.tsx', 'components/KeptVideo.tsx']) {
    assert(!src(f).includes("'Save clip'") && src(f).includes('still={'), `${f} saves outside the studio’s row, where a failure goes unsaid`)
  }
})

await check('a backup or a restore from Today that failed says so; a restore file the store refused says it in plain words', async () => {
  const app = src('App.tsx')
  const backup = app.slice(app.indexOf('onExportBackup={'), app.indexOf('onQuietMove='))
  assert(!backup.includes('.catch(() => {})') && backup.includes('() => false'), 'Today’s backup still swallows a failure')
  const restore = app.slice(app.indexOf('onRestore={'), app.indexOf('onStartFresh='))
  assert(restore.includes('return done'), 'Today’s restore still clears its card when nothing came back')
  const home = src('screens/Home.tsx')
  assert(home.includes('The backup didn’t save, and your serves are still here.') && home.includes('I couldn’t restore your serves'), 'Today has no words for a failed backup or restore')
  // The file's own refusals keep their words; anything else is said plainly.
  const refused = await importBackup('not a backup', { listSessions: async () => [] } as unknown as Parameters<typeof importBackup>[1]).then(
    () => undefined,
    (e: Error) => e,
  )
  assert(refused?.name === 'BackupRefused' && refused.message.includes('.json file'), `an unreadable file wasn’t refused in words: ${refused?.name}`)
  assert(src('components/StoragePanel.tsx').includes('The import didn’t work. Try the file again.'), 'a store error on restore shows its own message')
})

heading('Empty and offline, each a screen (S1.7)')

const one = (): Session => {
  const { frames: _f, ...rest } = sampleAnalysis()
  void _f
  return { ...normalise({ ...rest, id: 'serve-states-1' })!, createdAt: Date.now() }
}
const progress = (sessions: Session[]) =>
  renderToStaticMarkup(createElement(Progress, { sessions, onLogDrill: noop, onUndoDrill: noop, seeded: false, onBack: noop }))

check('an empty Progress draws a season, said to be an example; a first serve is the first point on its own chart', () => {
  const none = progress([])
  assert(none.includes('ribbon--example') && none.includes('aria-label="An example, not yours.'), 'the empty chart could be taken for the player’s own')
  assert(none.includes('An example of a season, not yours.') && none.includes('Film two serves'), 'the empty Progress doesn’t say what the chart is')
  const first = progress([one()])
  assert(!first.includes('ribbon--example') && first.includes('Your first serve. The next one starts the line.'), 'a first serve isn’t drawn as its own point')
  assert(first.includes('Film one more serve'), 'one serve in, it still asks for two')
  assert((none.match(/btn--primary/g) ?? []).length === 1, 'the empty Progress has more or less than one action')
})

check('a screen that can’t be fetched gets its own screen, not the crash screen; with no signal it says so', () => {
  const said = [
    'TypeError: Failed to fetch dynamically imported module: http://localhost:5180/src/screens/Progress.tsx',
    'TypeError: Importing a module script failed.',
    'TypeError: error loading dynamically imported module: https://example.org/assets/Progress-1.js',
    'ChunkLoadError: Loading chunk 7 failed.',
  ]
  for (const m of said) assert(isChunkFailure(new Error(m)), `not read as a fetch failure: ${m}`)
  assert(!isChunkFailure(new Error('Cannot read properties of undefined (reading "overall")')), 'a fault in the app read as the network’s')
  const off = renderToStaticMarkup(createElement(OfflineScreen, { online: false, onRetry: noop, onToday: noop }))
  assert(off.includes('No signal') && off.includes('data-screen="offline"') && off.includes('Back to Today'), 'no signal has no screen of its own')
  assert(!off.includes('Something in the app broke'), 'no signal reads as the app breaking')
  const boundary = src('components/ErrorBoundary.tsx')
  assert(/if \(isChunkFailure\(this\.state\.error\)\)\s*return <OfflineScreen/.test(boundary), 'the boundary still sends a fetch failure to the crash screen')
  assert(boundary.includes("addEventListener('online'"), 'the offline screen never carries on when the signal is back')
})

check('the landing’s download says there’s no signal, and offers no download that can’t run', () => {
  const g = globalThis as { navigator?: unknown }
  const was = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  Object.defineProperty(globalThis, 'navigator', { value: { onLine: false }, configurable: true })
  try {
    const out = renderToStaticMarkup(createElement(WarmupNote, { ready: false, onGetReady: noop }))
    assert(out.includes('there’s no signal now'), `offline, it said: ${out.replace(/<[^>]+>/g, '')}`)
    assert(!out.includes('Download it now'), 'offline, it offered a download that can’t run')
    const failed = renderToStaticMarkup(createElement(WarmupNote, { ready: false, onGetReady: noop, warming: { stage: 'failed' } as never }))
    assert(failed.includes('no signal') && !failed.includes('Try again'), 'a failed download with no signal said only that it didn’t finish')
  } finally {
    if (was) Object.defineProperty(globalThis, 'navigator', was)
    else delete g.navigator
  }
  const online = renderToStaticMarkup(createElement(WarmupNote, { ready: false, onGetReady: noop }))
  assert(online.includes('Download it now'), 'online, the download isn’t offered')
})

heading('Wave 0’s findings for this item (S1.7)')

check('the coach’s page sets nothing under 14 px, in rem so the coach’s own text size reaches it (S1.8)', () => {
  const page = src('lib/share/coachReport.ts')
  const sizes = [...page.matchAll(/font(?:-size)?:\s*([\d.]+)rem/g)].map((m) => Number(m[1]) * 16)
  note(`sizes ${[...new Set(sizes)].sort((a, b) => a - b).join(', ')} px`)
  assert(sizes.length > 3 && sizes.every((s) => s >= 14), `under 14 px: ${sizes.filter((s) => s < 14).join(', ')}`)
  assert(!/font(?:-size)?:\s*[\d.]+px/.test(page), 'a size on the coach’s page is still in px')
})

check('the privacy page asks for questions only where there is an address to send them', () => {
  const page = src('screens/InfoPage.tsx')
  assert(page.includes("title={SITE.contact ? 'Questions' : 'When this changed'}"), 'with no address, a "Questions" heading still sits over a date')
  assert(page.includes('className="info-toc"') && page.includes('heads.length >= 4'), 'a long info page has no contents beside it')
})

report()
