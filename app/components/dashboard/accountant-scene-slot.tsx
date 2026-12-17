'use client'

import dynamic from 'next/dynamic'
import { AccountantSceneFallback } from './accountant-scene-panel'

const AccountantScenePanel = dynamic(
  () =>
    import('./accountant-scene-panel').then((mod) => mod.AccountantScenePanel),
  {
    ssr: false,
    loading: () => <AccountantSceneFallback />,
  }
)

export function AccountantSceneSlot() {
  return (
    <div
      className="pointer-events-none relative h-32 w-full overflow-hidden rounded-control bg-muted md:h-full md:min-h-56"
      aria-hidden="true"
    >
      <AccountantScenePanel />
    </div>
  )
}
