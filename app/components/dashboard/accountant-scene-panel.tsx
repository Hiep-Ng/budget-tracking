'use client'

import {
  Component,
  useSyncExternalStore,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import dynamic from 'next/dynamic'

const AccountantScene = dynamic(() => import('./accountant-scene'), {
  ssr: false,
  loading: () => <AccountantSceneFallback />,
})

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  media.addEventListener('change', onStoreChange)
  return () => media.removeEventListener('change', onStoreChange)
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function getReducedMotionServerSnapshot() {
  return true
}

export function AccountantSceneFallback() {
  return (
    <div
      className="flex h-full w-full items-end justify-center overflow-hidden rounded-control bg-muted"
      aria-hidden="true"
    >
      <div className="relative mb-2 h-[72%] w-[78%]">
        <div className="absolute bottom-[18%] left-[8%] h-[42%] w-[28%] rounded-sm bg-secondary/80" />
        <div className="absolute bottom-[18%] left-[38%] h-[22%] w-[46%] rounded-sm bg-warm-brown/45" />
        <div className="absolute bottom-[38%] left-[52%] h-[16%] w-[22%] rounded-sm bg-butter/80" />
        <div className="absolute bottom-[28%] left-[42%] size-[22%] rounded-pill bg-peach-muted" />
        <div className="absolute bottom-[46%] left-[46%] size-[18%] rounded-pill bg-warm-brown/70" />
      </div>
    </div>
  )
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    void error
    void info
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

export function AccountantScenePanel() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )

  return (
    <SceneErrorBoundary fallback={<AccountantSceneFallback />}>
      <AccountantScene animate={!reducedMotion} />
    </SceneErrorBoundary>
  )
}
