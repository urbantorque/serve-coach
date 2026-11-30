import type { Analysis } from './analysis/types'

/**
 * A goal says what to do (Voice V1.2), as a named fault's does: "Keep your
 * tossing arm up", then "Because your tossing arm comes down early." A fix
 * from a card row is titled by its miss, so its goal is the cue its fix leads
 * with, the words in bold: "Bend the elbow". A report saved before titles said
 * the miss keeps its title as the goal, with no because line.
 */
export function goalOfFix(focus: Analysis['focus']): { goal: string; because?: string } {
  const cue = focus.row ? focus.why.match(/\*\*(.+?)\*\*/)?.[1]?.replace(/[.!?]$/, '') : undefined
  if (!cue) return { goal: focus.title }
  const lower = (s: string) => (/^I\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1))
  return { goal: cue.charAt(0).toUpperCase() + cue.slice(1), because: `Because ${lower(focus.title)}.` }
}
