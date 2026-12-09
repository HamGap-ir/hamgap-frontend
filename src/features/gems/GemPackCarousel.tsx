import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { GemIcon } from '@/components/icons/GemIcon'
import { Badge } from '@/components/ui/badge'
import type { GemBox } from '@/features/gems/gemPacks'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

interface GemPackCarouselProps {
  packs: readonly GemBox[]
  selectedId: string
  onSelect: (id: string) => void
}

export function GemPackCarousel({
  packs,
  selectedId,
  onSelect,
}: GemPackCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const dragRef = useRef<{
    active: boolean
    startX: number
    startScrollLeft: number
    moved: boolean
  }>({ active: false, startX: 0, startScrollLeft: 0, moved: false })

  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)

  const updateEdgeState = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    const offset = Math.abs(track.scrollLeft)
    const nextPrev = offset > 8
    const nextNext = maxScroll - offset > 8
    setCanPrev((prev) => (prev === nextPrev ? prev : nextPrev))
    setCanNext((prev) => (prev === nextNext ? prev : nextNext))
  }, [])

  useEffect(() => {
    updateEdgeState()
    window.addEventListener('resize', updateEdgeState)
    return () => window.removeEventListener('resize', updateEdgeState)
  }, [packs.length, updateEdgeState])

  const scrollByStep = (direction: 'prev' | 'next') => {
    const track = trackRef.current
    if (!track) return
    const delta = direction === 'next' ? -136 : 136
    track.scrollBy({ left: delta, behavior: 'smooth' })
  }

  const handleSelect = (id: string) => {
    if (dragRef.current.moved) return
    onSelect(id)
    const el = cardRefs.current[id]
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const track = trackRef.current
    if (!track) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
    }
    track.style.scrollSnapType = 'none'
    track.style.scrollBehavior = 'auto'

    const onMove = (ev: PointerEvent) => {
      const state = dragRef.current
      if (!state.active || !trackRef.current) return
      const dx = ev.clientX - state.startX
      if (Math.abs(dx) > 4) state.moved = true
      trackRef.current.scrollLeft = state.startScrollLeft - dx
    }

    const onUp = () => {
      dragRef.current.active = false
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (!trackRef.current) return
      trackRef.current.style.scrollSnapType = 'x mandatory'
      trackRef.current.style.scrollBehavior = 'smooth'
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  return (
    <div className="relative">
      {/* Subtle Edge Fade Masks (Peek Affordance) */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-y-0 right-0 z-[5] w-6 bg-gradient-to-l from-surface via-surface/60 to-transparent transition-opacity duration-200',
          canPrev ? 'opacity-100' : 'opacity-0',
        )}
      />
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-y-0 left-0 z-[5] w-8 bg-gradient-to-r from-surface via-surface/60 to-transparent transition-opacity duration-200',
          canNext ? 'opacity-100' : 'opacity-0',
        )}
      />

      {/* Subtle Desktop Slide Controls */}
      {canPrev && (
        <button
          type="button"
          onClick={() => scrollByStep('prev')}
          aria-label="بسته قبلی"
          className="hidden sm:flex absolute -right-2 top-1/2 z-10 h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-text-secondary shadow-sm backdrop-blur-xs transition-colors hover:border-primary/40 hover:text-text-primary active:scale-90"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}

      {canNext && (
        <button
          type="button"
          onClick={() => scrollByStep('next')}
          aria-label="بسته بعدی"
          className="hidden sm:flex absolute -left-2 top-1/2 z-10 h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-text-secondary shadow-sm backdrop-blur-xs transition-colors hover:border-primary/40 hover:text-text-primary active:scale-90"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}

      <div
        ref={trackRef}
        dir="rtl"
        onScroll={updateEdgeState}
        onPointerDown={handlePointerDown}
        className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-smooth px-1 pt-3 pb-1.5 scrollbar-none cursor-grab active:cursor-grabbing"
        style={{
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-x',
          overscrollBehaviorX: 'contain',
        }}
      >
        {packs.map((pack) => {
          const isSelected = pack.id === selectedId
          return (
            <button
              key={pack.id}
              ref={(el) => {
                cardRefs.current[pack.id] = el
              }}
              type="button"
              onClick={() => handleSelect(pack.id)}
              className={cn(
                'relative flex w-[37%] min-w-[118px] max-w-[138px] shrink-0 snap-start flex-col items-center justify-between gap-1.5 rounded-2xl border p-2.5 text-center transition-all duration-200 active:scale-[0.97] sm:p-3',
                isSelected
                  ? '-translate-y-0.5 border-accent bg-accent-soft/35 shadow-[0_6px_18px_rgba(217,56,90,0.18)] ring-2 ring-accent/30'
                  : 'border-border bg-surface hover:bg-surface-elevated/50',
              )}
            >
              {pack.tag && (
                <span className="absolute -top-2.5 rounded-full bg-accent px-2 py-0.5 text-[9px] font-extrabold text-white shadow-xs sm:text-[10px]">
                  {pack.tag}
                </span>
              )}

              <GemIcon size={26} className="mt-1" />

              <div>
                <p className="text-sm font-extrabold text-text-primary sm:text-base">
                  {toPersianDigits(pack.amount)}
                </p>
                <p className="text-[10px] text-text-muted">گوهر</p>
              </div>

              {pack.bonus ? (
                <Badge variant="highlight" className="px-1.5 py-0 text-[9px] sm:text-[10px]">
                  {toPersianDigits(pack.bonus)}+ هدیه
                </Badge>
              ) : (
                <span className="text-[10px] text-text-muted">استاندارد</span>
              )}

              <span className="text-[11px] font-bold text-primary sm:text-xs">
                {pack.priceShort} ت
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
