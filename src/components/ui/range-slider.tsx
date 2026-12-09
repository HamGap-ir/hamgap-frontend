import { useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

export interface RangeSliderProps {
  min?: number
  max?: number
  step?: number
  marks?: number[]
  value: [number, number]
  onChange: (value: [number, number]) => void
  className?: string
}

export function RangeSlider({
  min = 18,
  max = 60,
  step = 1,
  marks,
  value,
  onChange,
  className,
}: RangeSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeThumb, setActiveThumb] = useState<0 | 1 | null>(null)

  const span = Math.max(1, max - min)
  const [low, high] = value
  const startPct = ((low - min) / span) * 100
  const endPct = ((high - min) / span) * 100

  const valueFromClientX = (clientX: number) => {
    const track = trackRef.current
    if (!track) return low
    const rect = track.getBoundingClientRect()
    // RTL: right edge is min, left edge is max
    const ratio = Math.max(0, Math.min(1, (rect.right - clientX) / rect.width))
    const raw = min + ratio * span
    const snapped = Math.round(raw / step) * step
    return Math.max(min, Math.min(max, snapped))
  }

  const updateThumb = (thumb: 0 | 1, nextVal: number) => {
    if (thumb === 0) {
      const clamped = Math.min(nextVal, high - 1)
      if (clamped !== low) onChange([clamped, high])
    } else {
      const clamped = Math.max(nextVal, low + 1)
      if (clamped !== high) onChange([low, clamped])
    }
  }

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const nextVal = valueFromClientX(e.clientX)
    const distLow = Math.abs(nextVal - low)
    const distHigh = Math.abs(nextVal - high)
    const chosen: 0 | 1 = distLow <= distHigh ? 0 : 1
    setActiveThumb(chosen)
    updateThumb(chosen, nextVal)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeThumb === null) return
    updateThumb(activeThumb, valueFromClientX(e.clientX))
  }

  const handleTrackPointerUp = () => {
    setActiveThumb(null)
  }

  const handleThumbKeyDown = (thumb: 0 | 1) => (e: React.KeyboardEvent) => {
    const current = thumb === 0 ? low : high
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      updateThumb(thumb, Math.min(max, current + step))
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      updateThumb(thumb, Math.max(min, current - step))
    }
  }

  const scaleMarks = marks && marks.length >= 2 ? marks : [min, max]

  return (
    <div dir="rtl" className={cn('flex flex-col gap-1.5 py-1', className)}>
      <div
        ref={trackRef}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerUp}
        onPointerCancel={handleTrackPointerUp}
        className="relative flex h-7 w-full touch-none select-none items-center cursor-pointer"
      >
        {/* Track Base */}
        <div className="h-2 w-full rounded-full bg-surface-elevated" />

        {/* Segmented Tick Marks along Track */}
        {marks?.map((mark) => {
          const pct = ((mark - min) / span) * 100
          const inRange = mark >= low && mark <= high
          return (
            <span
              key={mark}
              aria-hidden
              style={{ right: `calc(${pct}% - 1px)` }}
              className={cn(
                'pointer-events-none absolute top-1/2 h-3 w-0.5 -translate-y-1/2 rounded-full transition-colors',
                inRange ? 'bg-primary/60' : 'bg-border',
              )}
            />
          )
        })}

        {/* Active Range Fill */}
        <div
          className="absolute h-2 rounded-full bg-primary"
          style={{
            right: `${startPct}%`,
            left: `${100 - endPct}%`,
          }}
        />

        {/* Min Thumb */}
        <button
          type="button"
          role="slider"
          aria-label="حداقل سن"
          aria-valuemin={min}
          aria-valuemax={high - 1}
          aria-valuenow={low}
          onKeyDown={handleThumbKeyDown(0)}
          style={{ right: `calc(${startPct}% - 10px)` }}
          className={cn(
            'absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-2 border-primary bg-surface shadow-md transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
            activeThumb === 0 ? 'z-20 scale-115' : 'z-10 hover:scale-110',
          )}
        />

        {/* Max Thumb */}
        <button
          type="button"
          role="slider"
          aria-label="حداکثر سن"
          aria-valuemin={low + 1}
          aria-valuemax={max}
          aria-valuenow={high}
          onKeyDown={handleThumbKeyDown(1)}
          style={{ right: `calc(${endPct}% - 10px)` }}
          className={cn(
            'absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-2 border-primary bg-surface shadow-md transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
            activeThumb === 1 ? 'z-20 scale-115' : 'z-10 hover:scale-110',
          )}
        />
      </div>

      {/* Segmented Scale Labels */}
      <div className="relative h-4 w-full">
        {scaleMarks.map((mark, idx) => {
          const pct = ((mark - min) / span) * 100
          const inRange = mark >= low && mark <= high
          const isFirst = idx === 0
          const isLast = idx === scaleMarks.length - 1
          return (
            <span
              key={mark}
              style={
                isFirst
                  ? { right: 0 }
                  : isLast
                    ? { left: 0 }
                    : { right: `${pct}%`, transform: 'translateX(50%)' }
              }
              className={cn(
                'absolute top-0 whitespace-nowrap text-[10px] tabular-nums transition-colors',
                inRange ? 'font-bold text-primary' : 'font-medium text-text-muted',
              )}
            >
              {toPersianDigits(mark)}
            </span>
          )
        })}
      </div>
    </div>
  )
}
