'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { cn } from '@/lib/utils'
import { portraitEaseClass } from './pet-portrait-fallback'
import type { PetKind } from './pet-palette'

const PetPortraitPanel = dynamic(
  () => import('./pet-portrait-panel').then((mod) => mod.PetPortraitPanel),
  {
    ssr: false,
    loading: () => <div className="h-full w-full" />,
  }
)

const SHOW_MODEL_QUERY = '(min-width: 376px)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeMedia(query: string, onStoreChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', onStoreChange)
  return () => media.removeEventListener('change', onStoreChange)
}

function useMediaQuery(query: string, serverSnapshot: boolean) {
  return useSyncExternalStore(
    (onStoreChange) => subscribeMedia(query, onStoreChange),
    () => window.matchMedia(query).matches,
    () => serverSnapshot
  )
}

export function PetPortraitSlot() {
  const showModel = useMediaQuery(SHOW_MODEL_QUERY, true)
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY, true)
  const [pet, setPet] = useState<PetKind>('corgi')
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (!showModel) return

    let cancelled = false
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn()
      }, ms)
      timers.push(id)
    }

    const swap = () => {
      setPet((current) => (current === 'corgi' ? 'poodle' : 'corgi'))
    }

    const run = () => {
      later(() => {
        setVisible(false)
        later(() => {
          swap()
          setVisible(true)
          run()
        }, reducedMotion ? 200 : 480)
      }, reducedMotion ? 6000 : 4300)
    }

    later(() => setVisible(true), 0)
    run()

    return () => {
      cancelled = true
      for (const id of timers) window.clearTimeout(id)
    }
  }, [reducedMotion, showModel])

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none relative aspect-[3/4] w-full overflow-hidden rounded-surface border border-border shadow-card transition-colors duration-500',
        pet === 'corgi' ? 'bg-butter/45' : 'bg-peach-muted/50'
      )}
    >
      <div className={portraitEaseClass(reducedMotion, visible)}>
        {showModel ? <PetPortraitPanel pet={pet} animate={!reducedMotion} /> : null}
      </div>
    </div>
  )
}
