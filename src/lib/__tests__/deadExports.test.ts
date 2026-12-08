/**
 * No export that nothing uses (Summit S5.3).
 *
 * The Summit's read of the code found exports used nowhere. Each is a name a
 * reader takes as part of a module's surface, and a function nobody calls
 * still gets read, kept in step and tested by hand. S5.3 deleted ten: six
 * functions nothing called (`withDuration`, `refineEnginePaths`,
 * `objectEnginePaths`, `clearPracticeLogs`, `deletePracticeSession`,
 * `clearServeTags`) and four re-exports nothing imported
 * (`spatialVisibility` from triage, `readingPlan` from extract,
 * `renderReportCard` from reportCard, `MIN_SERVE_GAP` from the session plan).
 * Looking for them turned up three components nothing imported, each left when
 * a redesign took its place away: `ModelExposure` (an empty Progress's
 * picture, replaced by its chart in S1.7), `BodyBest` (a footnote Today
 * dropped) and `PoseStill` (the report's old filmstrip). They went too, with
 * the drawing mode only `ModelExposure` used.
 *
 * What this holds: every exported declaration in `src` is named somewhere
 * besides its own declaration, in its own file, another file under `src`
 * (tests count), `scripts`, or a page or config at the root. A re-export list
 * (`export { a }`) isn't read: whether a file imports a name from that module
 * in particular is a question about paths this doesn't answer. And every file
 * under `src` is named by its path somewhere else, but for `src/dev`, whose
 * tools are opened by hand, and type declarations, which the compiler reads.
 */
declare const process: { cwd(): string }
// @ts-expect-error - node's fs, and this project carries no @types/node
import fsUntyped from 'fs'
// @ts-expect-error - node's path, as above
import pathUntyped from 'path'
import { assert, check, heading, note, report } from '../analysis/__tests__/harness'

type Entry = { name: string; isDirectory(): boolean }
const fs: { readFileSync: (p: string, e: 'utf8') => string; readdirSync: (p: string, o: { withFileTypes: true }) => Entry[] } = fsUntyped
const path: { join: (...parts: string[]) => string } = pathUntyped

const root = process.cwd()
const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))

const sources = walk(path.join(root, 'src')).filter((f) => /\.(ts|tsx)$/.test(f))
const others = [
  ...walk(path.join(root, 'scripts')).filter((f) => /\.(mjs|cjs|js|ts)$/.test(f)),
  ...fs
    .readdirSync(root, { withFileTypes: true })
    .filter((e) => !e.isDirectory() && /\.(html|ts|mjs|js)$/.test(e.name))
    .map((e) => path.join(root, e.name)),
]

/** Every identifier a file names, counted. */
function names(code: string): Map<string, number> {
  const out = new Map<string, number>()
  for (const m of code.matchAll(/[A-Za-z_$][\w$]*/g)) out.set(m[0], (out.get(m[0]) ?? 0) + 1)
  return out
}
const named = new Map([...sources, ...others].map((f) => [f, names(fs.readFileSync(f, 'utf8'))] as const))

heading('No export that nothing uses (S5.3)')

check('every exported declaration is used somewhere', () => {
  const unused: string[] = []
  let exports = 0
  for (const file of sources) {
    if (file.includes('__tests__')) continue
    const code = fs.readFileSync(file, 'utf8')
    for (const m of code.matchAll(/^export (?:async )?(?:function|const|let|class|interface|type|enum)\s+([A-Za-z_$][\w$]*)/gm)) {
      exports++
      const name = m[1]
      if ((named.get(file)!.get(name) ?? 0) > 1) continue
      if ([...named].some(([f, n]) => f !== file && n.has(name))) continue
      unused.push(`${file.slice(root.length + 1)}: ${name}`)
    }
  }
  note(`${exports} exported declarations read across ${named.size} files`)
  assert(unused.length === 0, `exported and used nowhere:\n      ${unused.join('\n      ')}`)
})

check('every file is reached from somewhere', () => {
  const texts = [...sources, ...others, ...walk(path.join(root, 'src')).filter((f) => f.endsWith('.css'))].map((f) => [f, fs.readFileSync(f, 'utf8')] as const)
  const orphans: string[] = []
  for (const file of sources) {
    if (file.includes('__tests__') || /[\\/]src[\\/]dev[\\/]/.test(file) || file.endsWith('.d.ts')) continue
    const base = file.split(/[\\/]/).pop()!.replace(/\.(ts|tsx)$/, '')
    // Named by path: after a slash or a quote, with or without its extension, before a quote or a query.
    const named = new RegExp(`[/'"]${base.replace(/[.$]/g, '\\$&')}(\\.(ts|tsx|js))?['"?]`)
    if (!texts.some(([f, t]) => f !== file && named.test(t))) orphans.push(file.slice(root.length + 1))
  }
  assert(orphans.length === 0, `nothing reaches:\n      ${orphans.join('\n      ')}`)
})

report()
