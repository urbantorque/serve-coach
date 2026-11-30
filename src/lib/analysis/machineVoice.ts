/**
 * The habits that make a line read as machine-written (Voice V0.2).
 *
 * `cueIssues` beside this file holds every line to length, hedging, jargon and
 * the passive. It passes lines a player still reads as generated, like the
 * owner's example, "A good serve, from a lab, seen from an end of the court".
 * These are the habits behind lines like that, one check each:
 * - **not-turn**: a sentence turned on "not", "X, not Y" ("one to learn
 *   from, not the only right one");
 * - **glued-source**: where a thing came from, glued into the line ("from a
 *   lab", "captured in a lab", "from 69 tracked frames");
 * - **self-talk**: the app talking about its own workings ("the tracker", "no
 *   coach has checked it", "this card");
 * - **colour-key**: the screen's colours explained in words ("Coral is what I
 *   saw on you");
 * - **too-precise**: more precision than a player can use (two decimal places,
 *   "give or take");
 * - **placeholder**: an abstract phrase where a body part or a moment belongs
 *   ("the moment that matters", "the part to fix");
 * - **child-compare**: a player measured against children or beginners.
 *
 * Kept out of `voice.ts`, which ships: these run over the copy inventory in
 * the tests (`copyVoice.test.ts`), never in the app.
 */

export type Habit = 'not-turn' | 'glued-source' | 'self-talk' | 'colour-key' | 'too-precise' | 'placeholder' | 'child-compare'

const HABITS: Record<Habit, RegExp> = {
  'not-turn': /[,;:\u2014\u2013]\s*not\s+(the|a|an|only|just|your|my|one|to|as|in|on|at|by|for|from|with|something|anything|every|all|always|ever|yet|because)\b/i,
  'glued-source': /\b(from a lab|in a lab|captured in|a real one, captured|tracked frames|on this device from|from \d+ (tracked )?frames)\b/i,
  'self-talk': /\b(the tracker|the engine|the scorer|no coach has checked|this card)\b/i,
  'colour-key': /\b(coral|lime|green|grey|gray|dashed|dotted)( \w+)? (is|are|means?|shows?|marks?)\b/i,
  'too-precise': /\b\d+\.\d\d\b|\bgive or take\b/i,
  'placeholder': /\b(the moment that matters|the part to (fix|work on)|where to get to|what good looks like)\b/i,
  'child-compare': /\b(children|kids|child|beginners?)\b/i,
}

export const HABIT_NAMES = Object.keys(HABITS) as Habit[]

/**
 * A sentence that says what something is, rather than telling the player to do
 * something: "The good serve is a real one…, not the only right one." A coach's
 * contrast is an instruction and stays: "Move the toss, not your body."
 */
const DESCRIBES = /^(a|an|the|this|that|these|those|it|it’s|it's|its|your|my|every|each|one|here|there|which|serve coach)\b/i

/** The machine's habits in one line: each habit it shows, with the words that show it. */
export function machineIssues(text: string): { habit: Habit; words: string }[] {
  const s = text.replace(/\*\*/g, '')
  const out: { habit: Habit; words: string }[] = []
  for (const habit of HABIT_NAMES) {
    if (habit === 'not-turn') {
      // Sentence by sentence, and a fragment (the tail of a line split by a value) counts as describing.
      const turned = s.split(/(?<=[.!?])\s+/).find((sentence) => HABITS[habit].test(sentence) && (DESCRIBES.test(sentence.trim()) || !/^[A-Z]/.test(sentence.trim())))
      if (turned) out.push({ habit, words: turned.match(HABITS[habit])![0] })
      continue
    }
    const m = s.match(HABITS[habit])
    if (m) out.push({ habit, words: m[0] })
  }
  return out
}
