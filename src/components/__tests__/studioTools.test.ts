/**
 * The laptop studio's tools say what they do (E5.3), and the studio is there
 * for every serve (Summit S1.6).
 *
 * The studio is the reason to open a laptop: a clip, frame keys, lines and
 * angles drawn on the picture, a still or a clip saved. Each tool carries a
 * title saying what it does, and the zoom its key; each player says its keys
 * out loud and as `aria-keyshortcuts`, and takes focus so every one of them
 * works without a mouse.
 *
 * S1.6: the tools lived only in the live read's player, so a reopened serve
 * got the browser's own controls and no tools. Now one studio (`Studio.tsx`)
 * gives all three players the same tool row, zoom and keys; the kept clip
 * plays on the app's own controls; a point can be placed with the arrow keys
 * and Enter; and the Studio tab opens a serve with something to work on.
 */
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { nudge, placePoint } from '../useStudio'
import KeptVideo from '../KeptVideo'
import { studioServe } from '../../lib/studioPick'
import type { Session } from '../../lib/storage/db'
import type { Phase } from '../../lib/analysis/types'
import { assert, check, heading, note, report } from '../../lib/analysis/__tests__/harness'

const fs = fsUntyped as { readFileSync: (p: string, e: string) => string }
const read = (f: string) => fs.readFileSync(`src/components/${f}`, 'utf8')
const PLAYERS = ['PosePlayer.tsx', 'KeptVideo.tsx', 'TrackPlayer.tsx']

heading('The studio’s tools say what they do (E5.3)')

check('every studio tool button carries a title saying what it does', () => {
  // Whole buttons: an opening tag holds arrow functions, so its first ">" is not its end.
  const buttons = ['Studio.tsx', ...PLAYERS]
    .flatMap((f) => [...read(f).matchAll(/<button\b[\s\S]*?<\/button>/g)].map((m) => m[0]))
    .filter((b) => b.includes('watch-lines'))
  note(`${buttons.length} studio tool buttons`)
  // Eight since S1.7: the saves are one button in the row (StudioSave), not one in each player.
  assert(buttons.length >= 8, `only ${buttons.length} tool buttons found: the scan has stopped seeing them`)
  const bare = buttons.filter((b) => !/\btitle=/.test(b) && !/Play (all|both) from the toss/.test(b))
  assert(bare.length === 0, `tools with no title: ${bare.map((b) => b.replace(/\s+/g, ' ').slice(0, 80)).join('; ')}`)
})

check('each player takes focus and says its keys', () => {
  for (const f of PLAYERS) {
    const src = read(f)
    assert(/tabIndex=\{0\}\s+onKeyDown=\{onKeyDown\}/.test(src), `${f} can’t take focus`)
    assert(/aria-keyshortcuts=\{`ArrowLeft ArrowRight/.test(src), `${f}’s keys aren’t given as shortcuts`)
    assert(/aria-label=\{`[^`]*arrows[^`]*`/.test(src), `${f} doesn’t say its keys`)
  }
})

heading('One studio for every serve (Summit S1.6)')

check('all three players take the studio’s row, zoom and keys from one place', () => {
  for (const f of PLAYERS) {
    const src = read(f)
    assert(src.includes('useStudio({'), `${f} doesn’t use the studio`)
    assert(src.includes('studio.onKey(e)') && src.includes('<StudioRow') && src.includes('<StudioMarks') && src.includes('studio.frame'), `${f} keeps its own keys, row or zoom`)
    assert(!/const ZOOMS\b|setZoom\(/.test(src), `${f} still has a zoom of its own`)
  }
})

check('the kept clip plays on the app’s controls, never the browser’s', () => {
  assert(!/\bcontrols\b(?!\s*[=:])/.test(read('KeptVideo.tsx').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')), 'a video still asks for the browser’s controls')
  const phases = [
    { id: 'toss', label: 'Toss', t: 0.6 },
    { id: 'contact', label: 'Contact', t: 1.2 },
  ] as Phase[]
  const one = renderToStaticMarkup(createElement(KeptVideo, { url: 'blob:kept', phases, aspect: 0.56 }))
  assert(/<video\b/.test(one) && !/<video[^>]*\bcontrols\b/.test(one), 'the clip renders with the browser’s controls')
  assert(one.includes('class="watch-play"') && one.includes('role="slider"'), 'the clip has no play button or track of its own')
  // At the clip's start the nearest moment is pressed, the toss here: the chips follow the clip.
  assert(/aria-pressed="true"[^>]*>Toss/.test(one), 'the moments aren’t the player’s own chips, or don’t follow the clip')
  const two = renderToStaticMarkup(
    createElement(KeptVideo, { url: 'blob:kept', phases, aspect: 0.56, others: [{ label: 'Your best', url: 'blob:best', phases }] }),
  )
  assert((two.match(/<video\b/g) ?? []).length === 2 && !/<video[^>]*\bcontrols\b/.test(two), 'two up uses the browser’s controls')
  assert(two.includes('Play both from the toss') && two.includes('class="watch-play"'), 'two up has no shared play')
})

check('the arrow keys move the point by a hundredth, a twentieth with Shift, and never off the picture', () => {
  const a = nudge(undefined, 'ArrowRight')!
  assert(Math.abs(a.x - 0.51) < 1e-9 && a.y === 0.5, `from the middle: ${JSON.stringify(a)}`)
  const b = nudge({ x: 0.5, y: 0.5 }, 'ArrowUp', true)!
  assert(Math.abs(b.y - 0.45) < 1e-9, `Shift: ${JSON.stringify(b)}`)
  assert(nudge({ x: 0, y: 1 }, 'ArrowLeft')!.x === 0 && nudge({ x: 0, y: 1 }, 'ArrowDown')!.y === 1, 'a point left the picture')
  assert(nudge({ x: 0.5, y: 0.5 }, 'Enter') === undefined, 'a key that isn’t an arrow moved the point')
})

check('Enter places points as a tap does: two make a line, three an angle, one on another is none', () => {
  const p = { x: 0.2, y: 0.3 }
  const first = placePoint([], p, 'line', 1.2)
  assert(first.draft.length === 1 && !first.mark, 'one point made a mark')
  const same = placePoint(first.draft, p, 'line', 1.2)
  assert(same.draft.length === 1 && !same.mark, 'a point on the last one counted')
  const line = placePoint(first.draft, { x: 0.6, y: 0.3 }, 'line', 1.2)
  assert(line.mark?.kind === 'line' && line.mark.pts.length === 2 && line.mark.t === 1.2 && line.draft.length === 0, JSON.stringify(line))
  const two = placePoint(placePoint([], p, 'angle', 0).draft, { x: 0.5, y: 0.5 }, 'angle', 0)
  assert(!two.mark && two.draft.length === 2, 'an angle finished on two points')
  assert(placePoint(two.draft, { x: 0.8, y: 0.2 }, 'angle', 0).mark?.pts.length === 3, 'an angle didn’t finish on three')
})

check('the Studio tab opens the newest serve with a kept clip or a stored swing, else the newest', () => {
  const s = (id: string, at: number, track = false) => ({ id, createdAt: at, ...(track ? { track: {} } : {}) }) as unknown as Session
  const sessions = [s('old-track', 1, true), s('newest', 3), s('kept', 2)]
  assert(studioServe(sessions, (x) => x.id === 'kept')?.id === 'kept', 'a kept clip was passed over for a serve with nothing')
  assert(studioServe(sessions, () => false)?.id === 'old-track', 'a stored swing was passed over')
  assert(studioServe([s('a', 1), s('b', 2)], () => false)?.id === 'b', 'with nothing anywhere it isn’t the newest')
  assert(studioServe([], () => false) === undefined, 'an empty history opened something')
})

report()
