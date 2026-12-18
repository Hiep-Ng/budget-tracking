import { cn } from '@/lib/utils'
import type { PetKind } from './pet-palette'

export function PetPortraitFallback({ pet }: { pet: PetKind }) {
  const corgi = pet === 'corgi'

  return (
    <div className="flex h-full w-full items-end justify-center pb-[8%]" aria-hidden="true">
      <div className="relative h-[78%] w-[70%]">
        {corgi ? (
          <>
            <div className="absolute bottom-[8%] left-[12%] h-[34%] w-[76%] rounded-surface bg-butter" />
            <div className="absolute bottom-[28%] left-[22%] h-[36%] w-[52%] rounded-pill bg-peach" />
            <div className="absolute bottom-[46%] left-[18%] h-[28%] w-[16%] origin-bottom -rotate-12 rounded-t-pill bg-peach" />
            <div className="absolute right-[18%] bottom-[46%] h-[28%] w-[16%] origin-bottom rotate-12 rounded-t-pill bg-peach" />
            <div className="absolute bottom-[34%] left-[38%] h-[10%] w-[22%] rounded-pill bg-card" />
          </>
        ) : (
          <>
            <div className="absolute bottom-[10%] left-[22%] size-[52%] rounded-pill bg-peach-muted" />
            <div className="absolute bottom-[38%] left-[28%] size-[40%] rounded-pill bg-warm-brown/55" />
            <div className="absolute bottom-[62%] left-[38%] size-[22%] rounded-pill bg-peach-muted" />
            <div className="absolute bottom-[30%] left-[8%] h-[28%] w-[18%] rounded-pill bg-warm-brown/45" />
            <div className="absolute right-[8%] bottom-[30%] h-[28%] w-[18%] rounded-pill bg-warm-brown/45" />
          </>
        )}
      </div>
    </div>
  )
}

export function portraitEaseClass(reducedMotion: boolean, visible: boolean) {
  return cn(
    'absolute inset-0 transition-[opacity,transform] ease-out',
    reducedMotion ? 'duration-200' : 'duration-500',
    visible ? 'opacity-100' : 'opacity-0',
    !reducedMotion && (visible ? 'translate-y-0 scale-100' : 'translate-y-1 scale-[0.98]')
  )
}
