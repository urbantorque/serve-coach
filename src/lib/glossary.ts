/**
 * The words the screens use that a club player may not know (L4.11), each
 * defined in one sentence a tap away. Said in the narrator's own voice and
 * held to the copy rules like every other line (`jsxCopy.test.ts`).
 */
import { LAB_SERVES } from './scoreScale'

export const GLOSSARY = {
  trophy: {
    word: 'Trophy',
    meaning: 'The moment before the swing: racket up behind you, knees bent, tossing arm still reaching for the ball.',
  },
  racketDrop: {
    word: 'Racket drop',
    meaning: 'The racket head falling behind your back in the moment before you swing up to the ball.',
  },
  stance: {
    word: 'Stance',
    meaning: 'How your feet stand as you serve. Pinpoint brings the back foot up to the front one; platform keeps them apart.',
  },
  firingOrder: {
    word: 'Firing order',
    meaning: 'Which parts of your body reach their top speed first, from the legs up through the hips and shoulders to the racket arm.',
  },
  // What the headline number is and is not (N2.11): built from published
  // serves, steady to a few points, and never checked against a coach.
  score: {
    word: 'Your score',
    meaning: `Every part of your serve, checked against studies and put into one number. A good serve scores about ${LAB_SERVES.median}; no coach has reviewed the scale.`,
  },
  likelyRange: {
    word: 'Likely range',
    meaning: 'The speed a radar would read off your racket probably falls in this range. On simulated serves it did, nineteen times in twenty.',
  },
  // The comparison's good serve (Voice V1.1): where it comes from and which way it faces, said
  // once, here, instead of glued to its caption. Only on that caption, so `auto` is false and
  // "a good serve" in other lines stays plain.
  goodServe: {
    word: 'A good serve',
    meaning: `A real serve recorded in a sports lab, turned to face the way you did in your video. That player’s serves score about ${LAB_SERVES.median} here.`,
    auto: false,
  },
  // The serve as a whole (Summit S2.6): its six moments, and why fixes start early in it.
  // Linked only from the six moments themselves: "serve" is in nearly every line.
  serve: {
    word: 'Serve',
    meaning: 'Six moments: ready, toss, trophy, racket drop, contact and finish. Each sets up the next, so fixes start at the first that goes wrong.',
    auto: false,
  },
  // The words the drills use (Summit S2.8): every one a drill says, a tap away wherever its how is drawn.
  halfPace: {
    word: 'Half pace',
    meaning: 'Half your full swing speed. Slow enough to feel each part of the serve, with the same shape as your full one.',
  },
  serviceLine: {
    word: 'Service line',
    meaning: 'The line across the court halfway between the net and the baseline. It’s the back edge of the boxes you serve into.',
  },
  baseline: {
    word: 'Baseline',
    meaning: 'The line at the back of the court. Every serve in a match starts from behind it.',
  },
  sideOn: {
    word: 'Side-on',
    meaning: 'Standing with your side to the net and your front shoulder towards it, the way every serve starts.',
  },
  hammerGrip: {
    word: 'Hammer grip',
    meaning: 'Holding the racket the way you’d hold a hammer, edge first. Coaches call it the continental grip, and the serve needs it.',
  },
  goodServeSide: {
    word: 'A good serve',
    meaning: `A real serve recorded in a sports lab and shown from the side. That player’s serves score about ${LAB_SERVES.median} here.`,
    auto: false,
  },
} as const

export type GlossaryId = keyof typeof GLOSSARY

/** The words a line links to their meaning by itself: every entry but those kept to one caption. */
const LINKED = (Object.keys(GLOSSARY) as GlossaryId[]).filter((id) => !('auto' in GLOSSARY[id]))

/**
 * A sentence cut into plain runs and glossary words (N3.4): the first mention
 * of each word, whole words only, in any case. Later mentions stay plain, so a
 * line that says "trophy" twice offers one tap, not two.
 */
export function termSpans(text: string): ({ text: string } | { text: string; id: GlossaryId })[] {
  const ids = LINKED
  const words = ids.map((id) => GLOSSARY[id].word.toLowerCase()).join('|')
  const pattern = new RegExp('\\b(' + words + ')\\b', 'gi')
  const seen = new Set<GlossaryId>()
  const out: ({ text: string } | { text: string; id: GlossaryId })[] = []
  let last = 0
  for (const m of text.matchAll(pattern)) {
    const id = ids.find((i) => GLOSSARY[i].word.toLowerCase() === m[0].toLowerCase())!
    if (seen.has(id)) continue
    seen.add(id)
    if (m.index! > last) out.push({ text: text.slice(last, m.index) })
    out.push({ text: m[0], id })
    last = m.index! + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}
