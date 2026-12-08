import { launchLines, type Launch } from '../lib/launch'

/** How far the drawing reaches, and the steepest it draws, degrees: past it a line runs off the panel. */
const REACH = 220
const STEEPEST = 11

/**
 * How the ball left the racket, drawn (Summit S4.8): from the contact point,
 * a level line, the likely range as a shaded wedge and the best figure as a
 * line, at their true angles. A reading and never a grade, so no lime: the
 * same muted inks as the speed's band.
 */
export default function LaunchPicture({ launch }: { launch: Launch }) {
  const y = (deg: number) => {
    const d = Math.max(-STEEPEST, Math.min(STEEPEST, deg))
    return 50 - REACH * Math.tan((d * Math.PI) / 180)
  }
  const [said, range] = launchLines(launch)
  return (
    <svg viewBox="0 0 320 100" width="100%" role="img" aria-label={`${said} ${range}`} style={{ maxWidth: 360, display: 'block' }}>
      <path d={`M28 50 L${28 + REACH} ${y(launch.high)} L${28 + REACH} ${y(launch.low)} Z`} fill="var(--fg-muted)" fillOpacity="0.16" />
      <path d="M28 50 H304" stroke="var(--fg-faint)" strokeWidth="1" strokeDasharray="3 4" />
      <text x="304" y="44" textAnchor="end" fill="var(--fg-faint)" fontSize="14">
        level
      </text>
      <path d={`M28 50 L${28 + REACH} ${y(launch.deg)}`} stroke="var(--fg)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="28" cy="50" r="6" fill="var(--fg)" />
    </svg>
  )
}
