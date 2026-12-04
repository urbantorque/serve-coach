import { Suspense, lazy, useState } from 'react'
import { Icon } from './primitives'
import type { SixMomentsProps } from './SixMoments'

const SixMoments = lazy(() => import('./SixMoments'))

/**
 * The six moments, folded (Summit S2.6): on the report inside "More on this
 * serve", and on Progress under the serve path. The model is built only once
 * the fold is opened, and stays built when it closes.
 */
export default function SixMomentsFold(props: SixMomentsProps) {
  const [opened, setOpened] = useState(false)
  return (
    <details className="six-fold" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && setOpened(true)}>
      <summary>
        <span>Your serve in six moments</span>
        <Icon name="chevron" size={16} />
      </summary>
      {opened && (
        <Suspense fallback={<div className="six-wait" aria-busy="true" />}>
          <SixMoments {...props} />
        </Suspense>
      )}
    </details>
  )
}
