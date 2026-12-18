'use client'

import { Component, useState, type ErrorInfo, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { PetPortraitFallback } from './pet-portrait-fallback'
import type { PetKind } from './pet-palette'

const PetPortraitScene = dynamic(() => import('./pet-portrait-scene'), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
})

type PetPortraitPanelProps = {
  pet: PetKind
  animate: boolean
}

function canUseWebGL() {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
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

export function PetPortraitPanel({ pet, animate }: PetPortraitPanelProps) {
  const [webgl] = useState(canUseWebGL)

  return (
    <div className="h-full w-full">
      <SceneErrorBoundary fallback={<PetPortraitFallback pet={pet} />}>
        {webgl ? (
          <PetPortraitScene pet={pet} animate={animate} />
        ) : (
          <PetPortraitFallback pet={pet} />
        )}
      </SceneErrorBoundary>
    </div>
  )
}
