/**
 * The sample report is the landing's real serve (Mirror M3.1).
 *
 * "See a sample report" used to open the rig's simulated serve: a figure, no
 * footage, nothing a visitor would recognise as a report of a serve. It now
 * opens the serve the landing plays, an openly licensed clip read by the
 * engine once (`scripts/landing-serve.mjs`) and stored as a report with its
 * times on the trimmed copy's clock, so the report plays that clip. The read
 * is the same run as the landing's card, so the two say the same score and
 * fix (`landingServe.test.ts`, `landingReport.test.ts`).
 *
 * Neither file is precached, so offline, or on a fetch that fails, this
 * answers nothing and the caller opens the simulated serve instead. A browser
 * asking to save data gets the report without the clip: the figure is drawn
 * from the stored track. Fetched only when the sample is asked for, from this
 * app's own origin; it sends nothing.
 */
// Statically: `db` is in the entry already, and importing it dynamically kept
// every one of its exports there, used or not (1.5 kB).
import { normalise, type Session } from './storage/db'
import { meteredConnection } from './platform'

/** The clip's credit, as the landing gives it beside the same clip. */
export const SAMPLE_SOURCE = {
  author: 'Dardo 86 7',
  licence: 'CC BY-SA 3.0',
  url: 'https://commons.wikimedia.org/wiki/File:Saque_con_pelota.ogv',
} as const

export interface SampleServe {
  session: Session
  /** The trimmed copy, where the connection allows it. */
  clip?: string
  source: typeof SAMPLE_SOURCE
}

export async function loadSampleServe(): Promise<SampleServe | undefined> {
  const base = import.meta.env.BASE_URL
  try {
    const raw = await fetch(`${base}landing/report.json`).then((r) => (r.ok ? (r.json() as Promise<unknown>) : undefined))
    const session = normalise(raw)
    if (!session) return undefined
    const clip = meteredConnection(navigator as Parameters<typeof meteredConnection>[0]) === 'saveData' ? undefined : `${base}landing/serve.mp4`
    return { session, clip, source: SAMPLE_SOURCE }
  } catch {
    return undefined
  }
}
