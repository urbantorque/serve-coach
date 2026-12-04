import type { RefusalPicture } from '../lib/refusalPicture'
import FramingDiagram from './FramingDiagram'
import PlacementDiagram from './PlacementDiagram'
import SlowMotionDiagram from './SlowMotionDiagram'

/** A refused clip's fix, drawn (Mirror M2.2, Summit S1.7): one picture for each reason, on the court screen and the report alike. */
export default function RefusalDiagram({ kind }: { kind: RefusalPicture }) {
  if (kind === 'framing') return <FramingDiagram />
  if (kind === 'placement') return <PlacementDiagram />
  return <SlowMotionDiagram blur={kind === 'blur'} />
}
