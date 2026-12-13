import * as React from 'react'
import {
  JALALI_MONTHS,
  formatJalali,
  jalaliMonthLength,
  toGregorian,
  toJalali,
} from '@/lib/jalali'
import { cn } from '@/lib/cn'
import { toPersianDigits as fa } from '@/lib/persian'

const ITEM = 40
const VISIBLE = 5
const PAD = ((VISIBLE - 1) / 2) * ITEM

export interface WheelOption {
  value: number
  label: string
}

export interface WheelPickerProps {
  options: WheelOption[]
  value: number
  onChange: (value: number) => void
  ariaLabel: string
  className?: string
}

export function WheelPicker({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: WheelPickerProps) {
  const listRef = React.useRef<HTMLDivElement>(null)
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const rafRef = React.useRef<number | null>(null)
  const snapTimerRef = React.useRef<number | null>(null)
  const internalCommitRef = React.useRef(false)
  const wheelTargetRef = React.useRef<number | null>(null)
  const wheelResetTimerRef = React.useRef<number | null>(null)
  const dragStateRef = React.useRef<{
    active: boolean
    startY: number
    startTop: number
    moved: boolean
  }>({ active: false, startY: 0, startTop: 0, moved: false })

  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )

  const updateVisuals = React.useCallback(
    (scrollTop: number) => {
      const center = scrollTop / ITEM
      for (let i = 0; i < options.length; i += 1) {
        const el = itemRefs.current[i]
        if (!el) continue
        const dist = i - center
        const abs = Math.abs(dist)
        if (abs > 3.2) {
          el.style.opacity = '0'
          el.style.transform = ''
          el.dataset.active = 'false'
          continue
        }
        const angle = Math.max(-68, Math.min(68, dist * 24))
        const scale = Math.max(0.76, 1 - abs * 0.11)
        const opacity = Math.max(0.18, 1 - abs * 0.36)
        el.style.transform = `perspective(260px) rotateX(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        el.style.opacity = opacity.toFixed(3)
        el.dataset.active = abs < 0.45 ? 'true' : 'false'
      }
    },
    [options.length],
  )

  React.useLayoutEffect(() => {
    const el = listRef.current
    if (!el) return
    if (internalCommitRef.current) {
      internalCommitRef.current = false
      return
    }
    const target = index * ITEM
    if (Math.abs(el.scrollTop - target) > 1) {
      el.scrollTo({ top: target, behavior: 'auto' })
    }
    updateVisuals(target)
  }, [index, updateVisuals])

  React.useEffect(() => {
    const el = listRef.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const step = e.deltaY > 0 ? 1 : -1
      const base =
        wheelTargetRef.current !== null
          ? wheelTargetRef.current
          : Math.round(el.scrollTop / ITEM)
      const next = Math.max(0, Math.min(options.length - 1, base + step))
      wheelTargetRef.current = next
      el.scrollTo({ top: next * ITEM, behavior: 'smooth' })

      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current)
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelTargetRef.current = null
      }, 160)
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current)
      }
      if (snapTimerRef.current) {
        window.clearTimeout(snapTimerRef.current)
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [options.length])

  const handleScroll = React.useCallback(() => {
    const el = listRef.current
    if (!el) return
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
    }
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null
      if (listRef.current) {
        updateVisuals(listRef.current.scrollTop)
      }
    })

    if (snapTimerRef.current) {
      window.clearTimeout(snapTimerRef.current)
    }
    snapTimerRef.current = window.setTimeout(() => {
      if (!listRef.current || dragStateRef.current.active) return
      const idx = Math.max(
        0,
        Math.min(options.length - 1, Math.round(listRef.current.scrollTop / ITEM)),
      )
      const nextVal = options[idx]?.value
      if (nextVal !== undefined && nextVal !== value) {
        internalCommitRef.current = true
        onChange(nextVal)
      }
    }, 110)
  }, [onChange, options, updateVisuals, value])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = listRef.current
    if (!el) return
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startTop: el.scrollTop,
      moved: false,
    }
    el.style.scrollSnapType = 'none'

    const onMove = (ev: PointerEvent) => {
      const state = dragStateRef.current
      if (!state.active || !listRef.current) return
      const delta = ev.clientY - state.startY
      if (Math.abs(delta) > 3) {
        state.moved = true
      }
      listRef.current.scrollTop = state.startTop - delta
    }

    const onUp = () => {
      const state = dragStateRef.current
      state.active = false
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (!listRef.current) return
      listRef.current.style.scrollSnapType = 'y mandatory'
      const idx = Math.max(
        0,
        Math.min(options.length - 1, Math.round(listRef.current.scrollTop / ITEM)),
      )
      listRef.current.scrollTo({ top: idx * ITEM, behavior: 'smooth' })
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  return (
    <div
      className={cn('relative select-none overflow-hidden', className)}
      style={{ height: ITEM * VISIBLE }}
    >
      <div
        ref={listRef}
        role="listbox"
        aria-label={ariaLabel}
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        className="h-full snap-y snap-mandatory overflow-y-auto scrollbar-none cursor-grab active:cursor-grabbing"
        style={{
          paddingTop: PAD,
          paddingBottom: PAD,
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
          overscrollBehavior: 'contain',
        }}
      >
        {options.map((opt, i) => (
          <button
            key={opt.value}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            type="button"
            role="option"
            data-active={i === index ? 'true' : 'false'}
            aria-selected={i === index}
            onClick={() => {
              if (dragStateRef.current.moved) return
              listRef.current?.scrollTo({ top: i * ITEM, behavior: 'smooth' })
            }}
            style={{ height: ITEM, willChange: 'transform, opacity' }}
            className="flex w-full snap-center items-center justify-center whitespace-nowrap px-1 text-sm font-medium tabular-nums text-text-muted transition-colors duration-150 data-[active=true]:font-extrabold data-[active=true]:text-text-primary"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export interface WheelDatePickerProps {
  value?: Date
  onChange?: (date: Date, formatted: string) => void
  minYear?: number
  maxYear?: number
  className?: string
}

export function WheelDatePicker({
  value,
  onChange,
  minYear = 1320,
  maxYear = 1403,
  className,
}: WheelDatePickerProps) {
  const j = toJalali(value ?? new Date(1998, 4, 15))
  const [jy, setJy] = React.useState(Math.min(maxYear, Math.max(minYear, j.jy)))
  const [jm, setJm] = React.useState(j.jm)
  const [jd, setJd] = React.useState(j.jd)

  const maxD = jalaliMonthLength(jy, jm)
  const clampedD = Math.min(jd, maxD)

  const commit = (ny: number, nm: number, nd: number) => {
    const safeD = Math.min(nd, jalaliMonthLength(ny, nm))
    setJy(ny)
    setJm(nm)
    setJd(safeD)
    const g = toGregorian(ny, nm, safeD)
    onChange?.(g, formatJalali(g))
  }

  const dayOpts = React.useMemo(
    () =>
      Array.from({ length: maxD }, (_, i) => ({
        value: i + 1,
        label: fa(i + 1),
      })),
    [maxD],
  )
  const monthOpts = React.useMemo(
    () => JALALI_MONTHS.map((name, i) => ({ value: i + 1, label: name })),
    [],
  )
  const yearOpts = React.useMemo(
    () =>
      Array.from({ length: maxYear - minYear + 1 }, (_, i) => {
        const y = maxYear - i
        return { value: y, label: fa(y) }
      }),
    [minYear, maxYear],
  )

  return (
    <div
      dir="rtl"
      className={cn(
        'w-full rounded-2xl border border-border bg-surface p-2.5 sm:p-3',
        className,
      )}
    >
      <div className="grid grid-cols-3 pb-1.5 text-center">
        <span className="text-[11px] font-semibold text-text-muted">روز</span>
        <span className="border-x border-border/55 text-[11px] font-semibold text-text-muted">
          ماه
        </span>
        <span className="text-[11px] font-semibold text-text-muted">سال</span>
      </div>

      <div className="relative">
        {/* Single unified horizontal selection bar across all 3 columns */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-1 top-1/2 z-10 -translate-y-1/2 rounded-xl border border-primary/25 bg-primary-soft/45"
          style={{ height: ITEM }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14 bg-gradient-to-b from-surface via-surface/80 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-surface via-surface/80 to-transparent"
        />

        <div className="grid grid-cols-3">
          <WheelPicker
            ariaLabel="روز"
            options={dayOpts}
            value={clampedD}
            onChange={(d) => commit(jy, jm, d)}
            className="w-full"
          />
          <WheelPicker
            ariaLabel="ماه"
            options={monthOpts}
            value={jm}
            onChange={(m) => commit(jy, m, clampedD)}
            className="w-full border-x border-border/55"
          />
          <WheelPicker
            ariaLabel="سال"
            options={yearOpts}
            value={jy}
            onChange={(y) => commit(y, jm, clampedD)}
            className="w-full"
          />
        </div>
      </div>
    </div>
  )
}
