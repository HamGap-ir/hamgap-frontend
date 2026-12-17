import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

export interface PhotoLightboxProps {
  open: boolean
  photos: string[]
  initialIndex?: number
  title?: string
  onClose: () => void
}

export function PhotoLightbox({
  open,
  photos,
  initialIndex = 0,
  title,
  onClose,
}: PhotoLightboxProps) {
  const [index, setIndex] = useState(initialIndex)
  const [prevOpen, setPrevOpen] = useState(open)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const dragStartRef = useRef<{ x: number; time: number } | null>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setIndex(Math.max(0, Math.min(photos.length - 1, initialIndex)))
      setDragX(0)
      setDragging(false)
    }
  }

  const goPrev = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1))
  }, [])

  const goNext = useCallback(() => {
    setIndex((i) => Math.min(photos.length - 1, i + 1))
  }, [photos.length])

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
      else if (e.key === 'ArrowRight') goNext()
      else if (e.key === 'ArrowLeft') goPrev()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, goNext, goPrev])

  if (!open || photos.length === 0 || typeof document === 'undefined') return null

  const safeIndex = Math.max(0, Math.min(photos.length - 1, index))
  const hasPrev = safeIndex > 0
  const hasNext = safeIndex < photos.length - 1

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    dragStartRef.current = { x: e.clientX, time: performance.now() }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return
    const rawDx = e.clientX - dragStartRef.current.x
    const atStartEdge = safeIndex === 0 && rawDx > 0
    const atEndEdge = safeIndex === photos.length - 1 && rawDx < 0
    setDragX(atStartEdge || atEndEdge ? rawDx * 0.35 : rawDx)
  }

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return
    const rawDx = e.clientX - dragStartRef.current.x
    const elapsed = Math.max(1, performance.now() - dragStartRef.current.time)
    const velocity = Math.abs(rawDx) / elapsed
    dragStartRef.current = null
    setDragging(false)
    setDragX(0)

    if ((rawDx < -48 || (rawDx < -20 && velocity > 0.35)) && hasNext) {
      goNext()
    } else if ((rawDx > 48 || (rawDx > 20 && velocity > 0.35)) && hasPrev) {
      goPrev()
    }
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ? `تصاویر ${title}` : 'گالری تصاویر'}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col bg-black/92 text-white backdrop-blur-md select-none"
    >
      {/* Top Story-Style Segments + Header */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col gap-2.5 px-3 pt-3"
        style={{ paddingTop: 'calc(0.75rem + var(--safe-top))' }}
      >
        {photos.length > 1 && (
          <div dir="ltr" className="mx-auto flex w-full max-w-md items-center gap-1.5">
            {photos.map((photoUrl, idx) => (
              <button
                key={`${photoUrl}-${idx}`}
                type="button"
                aria-label={`تصویر ${toPersianDigits(idx + 1)}`}
                onClick={() => setIndex(idx)}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/25 transition-colors"
              >
                <span
                  className={cn(
                    'block h-full rounded-full transition-all duration-300 ease-out',
                    idx === safeIndex
                      ? 'w-full bg-white'
                      : idx < safeIndex
                        ? 'w-full bg-white/60'
                        : 'w-0',
                  )}
                />
              </button>
            ))}
          </div>
        )}

        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن گالری"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {title && <p className="min-w-0 truncate text-sm font-extrabold">{title}</p>}

          <span className="w-11" aria-hidden="true" />
        </div>
      </div>

      {/* Smooth Sliding Photo Track */}
      <div
        dir="ltr"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="relative flex-1 touch-pan-y overflow-hidden"
      >
        <div
          className={cn(
            'flex h-full w-full',
            !dragging &&
              'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          )}
          style={{
            transform: `translate3d(calc(-${safeIndex * 100}% + ${dragX}px), 0, 0)`,
          }}
        >
          {photos.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="flex h-full w-full shrink-0 items-center justify-center px-3 py-4"
            >
              <img
                src={src}
                alt={title ? `تصویر ${title}` : 'تصویر پروفایل'}
                draggable={false}
                className="max-h-[75dvh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
            </div>
          ))}
        </div>

        {hasPrev && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="تصویر قبلی"
            className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/20 transition-colors hover:bg-black/75"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {hasNext && (
          <button
            type="button"
            onClick={goNext}
            aria-label="تصویر بعدی"
            className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/20 transition-colors hover:bg-black/75"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>,
    document.body,
  )
}
