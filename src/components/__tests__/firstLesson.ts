/**
 * The report's first fix and the lesson that opens over it, as the player reads
 * them (Summit S2.8): for the checks that the page carries the fix and its why,
 * that the lesson carries the drill, and that neither prints a line the other has.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { ladderOfFix, missOfFocus, printedOnPage } from '../../lib/analysis/fixPlan'
import { startingRung } from '../../lib/analysis/progressions'
import type { Analysis } from '../../lib/analysis/types'
import type { Session } from '../../lib/storage/db'
import DrillCard from '../../screens/report/DrillCard'
import Report from '../../screens/Report'

const noop = () => {}

/** Markup as words: tags to spaces, the escapes React writes undone. */
export const words = (html: string): string =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, '’')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()

/** The report's page, as markup. */
export const pageHtml = (analysis: Analysis | Session): string =>
  renderToStaticMarkup(createElement(Report, { analysis, onBack: noop, onAnalyzeAnother: noop }))

/**
 * The first fix's lesson, as the report opens it: its step on the rung a report
 * with no stored rungs starts on, and the page's own lines left out. The page's
 * first fix must be the analysis's focus, which the caller checks by its title.
 * `leaveOut` false is the lesson as it was before Summit S2.8, saying them again.
 */
export function lessonHtml(analysis: Analysis | Session, leaveOut = true): string {
  const item = analysis.focus
  const miss = missOfFocus(item, analysis.fundamentals)
  const ladder = ladderOfFix(item, miss)
  const at = ladder ? ladder.steps.findIndex((s) => s.name === item.drill.name) : -1
  const rung = !ladder ? -1 : at >= 0 || item.flaw ? at : startingRung(ladder)
  const drill = ladder && rung >= 0 ? ladder.steps[rung] : item.drill
  return renderToStaticMarkup(
    createElement(DrillCard, { item: { ...item, drill }, miss, racket: analysis.handedness, rung, printed: leaveOut ? printedOnPage(item, miss) : undefined, onLadderStep: noop }),
  )
}

/**
 * The pieces of text in some markup of five words or more: a sentence, or the
 * part of one between two pieces of inline markup. Shorter pieces are labels.
 */
export const pieces = (html: string): string[] =>
  html
    .split(/<[^>]+>/)
    .map(words)
    .filter((p) => p.split(' ').length >= 5)

/**
 * The text both the page and the lesson print, past the names and source marks
 * they share on purpose: a step is named on the page and on the lesson's rungs.
 */
export function printedTwice(page: string, lesson: string, except: ReadonlySet<string>): string[] {
  const pageText = words(page)
  const lessonText = words(lesson)
  const twice = [...pieces(page).filter((p) => lessonText.includes(p)), ...pieces(lesson).filter((p) => pageText.includes(p))]
  return [...new Set(twice)].filter((p) => !except.has(p))
}
