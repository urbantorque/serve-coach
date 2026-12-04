import type { MouseEvent } from 'react'
import '../styles/firstMore.css'
import { Icon } from './primitives'
import { deviceNoun } from '../lib/device'
import { PLACEMENT } from '../lib/placement'
import { INFO_PAGES, INFO_TITLES, TOP_PAGES, pathFor, type InfoPageId } from '../lib/routes'
import { BONES, LANDING_POSES, type Joint, type Pose } from '../lib/figure/landingPose'
import { GATED, PRICE_LINE } from '../lib/billing/config'
import { FEATURES } from '../lib/plans'
import { FEATURE_COPY, FREE_COPY } from '../lib/planCopy'

interface Props {
  /** How sure I am, privacy, terms and credits, linked from the foot (N6.3). */
  onShowPage?: (page: InfoPageId) => void
}

/** The "More" tap: a link, without the browser's triangle; what it opens, spaced like a section. */
const MORE = { display: 'grid', gap: 14, marginTop: 8 } as const
const SUMMARY = { listStyle: 'none', cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center' } as const

/**
 * What a first-time visitor reads under the promise (N6.1).
 *
 * One short "How it works": the three steps as one picture, drawn on the
 * landing's own serve (Summit S1.5; it was three cards and three icon rows),
 * then one line on what a visitor asks before trying it: how sure I am, where
 * the video goes, what it costs. The detail behind that line (the reading
 * table, the privacy paragraph, Free and Plus side by side) is one tap down,
 * under More. The buttons follow the reader in the sticky bar (Home), so they
 * are not repeated here, and the foot lists only the pages the top links
 * don't. Only what the app does today: no prices it does not have.
 *
 * Lazily loaded below the fold, so the first screen and the entry chunk are
 * exactly what they were.
 */
export default function FirstRunMore({ onShowPage }: Props) {
  const here = deviceNoun()
  // A plain click stays in the app; a modified one opens the address as the browser would.
  const open = (p: InfoPageId) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!onShowPage || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onShowPage(p)
  }
  return (
    <div className="first-more">
      <section className="first-more-section" aria-labelledby="first-how">
        <h2 id="first-how" className="t-headline">
          How it works
        </h2>
        <figure className="first-how">
          <HowPicture />
          <ol className="first-how-steps">
            <li>Prop your phone on a bag, {PLACEMENT.distance} to your side.</li>
            <li>I track every joint, frame by frame, on this {here}.</li>
            <li>You get up to two fixes, drawn on your own serve, each with steps.</li>
          </ol>
        </figure>
        <p className="first-more-lede">
          Every number says how sure I am, and your video never leaves this {here}. {GATED ? 'Your score and the top fix are free.' : 'Every serve is checked for free.'}
        </p>

        <details className="first-more-details">
          <summary className="link-btn" style={SUMMARY}>
            More about accuracy, privacy and plans
          </summary>
          <div style={MORE}>
          <h3 className="t-subhead">What I grade, and what I only show</h3>
          <ul className="first-honest">
            <li>
              <span>Knee bend, toss, contact height</span>
              <em>Graded against published serves</em>
            </li>
            <li>
              <span>Hip and shoulder turn</span>
              <em>Shown, never graded</em>
            </li>
            <li>
              <span>Serve speed</span>
              <em>A likely range, never a grade</em>
            </li>
            <li>
              <span>Anything the camera can’t see well</span>
              <em>Marked as unsure, or left out</em>
            </li>
          </ul>
          {onShowPage && (
            <a className="first-more-link" href={pathFor({ kind: 'page', page: 'accuracy' }, import.meta.env.BASE_URL)} onClick={open('accuracy')}>
              How accurate each measurement is, and how I know
              <Icon name="chevron" size={16} />
            </a>
          )}

          <h3 className="t-subhead">Where your video goes</h3>
          <p className="first-more-lede">
            Nowhere. I check your serve in the browser on this {here}, and the video never leaves it, even one you upload.
          </p>

          {onShowPage && (
            <>
              <h3 className="t-subhead">Free and Plus</h3>
              <p className="first-more-lede">Your score and the top fix for every serve are free. Plus adds the full results, a step-by-step plan and more.</p>
              {PRICE_LINE && <p className="first-more-lede">Plus is {PRICE_LINE}.</p>}
              {!GATED && <p className="first-more-lede">Everything is free while Plus isn’t on sale.</p>}
              <a className="first-more-link" href={pathFor({ kind: 'page', page: 'pricing' }, import.meta.env.BASE_URL)} onClick={open('pricing')}>
                See the plans
                <Icon name="chevron" size={16} />
              </a>
              <div className="first-tiers">
                <div>
                  <h4>Free</h4>
                  <ul>
                    {FREE_COPY.map((line) => (
                      <li key={line}>
                        <Icon name="check" size={15} />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Plus adds</h4>
                  <ul>
                    {FEATURES.map((f) => (
                      <li key={f}>
                        <Icon name="lightning" size={15} />
                        {FEATURE_COPY[f].name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
          </div>
        </details>
      </section>

      {onShowPage && (
        <nav className="first-more-pages" aria-label="About Serve Coach">
          {INFO_PAGES.filter((p) => !TOP_PAGES.includes(p)).map((p) => (
            <a
              key={p}
              href={pathFor({ kind: 'page', page: p }, import.meta.env.BASE_URL)}
              onClick={open(p)}
            >
              {INFO_TITLES[p]}
            </a>
          ))}
        </nav>
      )}
    </div>
  )
}

/** Each step's panel, by its centre across the picture, and where its figure stands. */
const PANELS = [60, 180, 300] as const
const GROUND = 142
const TALL = 96
const HITTING = new Set(['rShoulder rElbow', 'rElbow rWrist'])

/** A pose in a panel: centred on `cx`, its lowest point on the ground, `TALL` high. */
function placer(pose: Pose, cx: number) {
  const pts = Object.values(pose)
  const xs = pts.map(([x]) => x)
  const ys = pts.map(([, y]) => y)
  const s = TALL / (Math.max(...ys) - Math.min(...ys))
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2
  const low = Math.max(...ys)
  return (j: Joint) => ({ x: cx + (pose[j][0] - mid) * s, y: GROUND + (pose[j][1] - low) * s })
}

/** The serve's body as lines: its joints dotted, or its hitting arm in coral (what I saw) with a lime ring where it bends (where to get to). */
function Figure({ pose, cx, joints, arm }: { pose: Pose; cx: number; joints?: boolean; arm?: boolean }) {
  const at = placer(pose, cx)
  const head = at('nose')
  const elbow = at('rElbow')
  return (
    <g strokeLinecap="round">
      {BONES.map(([a, b]) => {
        const p = at(a)
        const q = at(b)
        const lit = arm && HITTING.has(`${a} ${b}`)
        return <line key={`${a} ${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={lit ? 'var(--work)' : 'var(--fg-muted)'} strokeWidth={lit ? 5 : 3} />
      })}
      <circle cx={head.x} cy={head.y} r={6} fill="var(--fg-muted)" />
      {joints &&
        (Object.keys(pose) as Joint[])
          .filter((j) => j !== 'nose')
          .map((j) => {
            const p = at(j)
            return <circle key={j} cx={p.x} cy={p.y} r={2.8} fill="var(--fg)" />
          })}
      {arm && <circle cx={elbow.x} cy={elbow.y} r={10} fill="none" stroke="var(--lime)" strokeWidth={1.5} strokeDasharray="3 3" />}
    </g>
  )
}

/**
 * How it works, as one picture of the landing's own serve (Summit S1.5): the
 * phone on a bag filming it from the side, every joint it tracks, and the
 * hitting arm picked out at the racket drop, where its fix is: coral for what
 * I saw, lime dashes for where to get to (DESIGN.md). Numbered as the
 * steps under it are, on one ground line.
 */
function HowPicture() {
  return (
    <svg
      className="first-how-picture"
      viewBox="0 0 360 150"
      role="img"
      aria-label="Three steps on the serve above: a phone on a bag films it from the side, I track every joint, and the hitting arm is picked out where its fix is."
    >
      <path d={`M${PANELS[0] + 14} 14 H${PANELS[1] - 14} M${PANELS[1] + 14} 14 H${PANELS[2] - 14}`} stroke="var(--hairline)" strokeWidth="1.5" strokeDasharray="3 5" />
      {PANELS.map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={14} r={12} fill="none" stroke="var(--fg-faint)" strokeWidth="1.5" />
          <text x={x} y={19} textAnchor="middle" className="first-how-number">
            {i + 1}
          </text>
        </g>
      ))}
      <path d={`M0 ${GROUND + 2} H360`} stroke="var(--hairline)" strokeWidth="1.5" />

      {/* The phone on its bag, and what it sees. */}
      <path d={`M24 110 L104 42 L104 ${GROUND} Z`} fill="var(--lime)" fillOpacity="0.07" />
      <path d={`M24 110 L104 42 M24 110 L104 ${GROUND}`} stroke="var(--lime)" strokeOpacity="0.4" strokeDasharray="3 4" />
      <rect x="4" y={GROUND - 14} width="38" height="16" rx="6" fill="var(--fg-faint)" fillOpacity="0.5" />
      <rect x="16" y={GROUND - 42} width="15" height="28" rx="3" fill="var(--ink)" stroke="var(--lime)" strokeWidth="2" />
      <circle cx="23.5" cy={GROUND - 36} r="1.8" fill="var(--lime)" />
      <Figure pose={LANDING_POSES.trophy} cx={86} />

      <Figure pose={LANDING_POSES.trophy} cx={PANELS[1]} joints />
      <Figure pose={LANDING_POSES.drop} cx={PANELS[2]} arm />
    </svg>
  )
}
