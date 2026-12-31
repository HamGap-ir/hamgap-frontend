import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { ChatVoice } from '@/features/chats/types'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

const PLAYBACK_SPEEDS = [1, 1.5, 2] as const
const BAR_COUNT = 32

function formatVoiceTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${toPersianDigits(mins)}:${toPersianDigits(String(secs).padStart(2, '0'))}`
}

/** Natural speech-like amplitude curve (peaks & valleys) matching Telegram/Signal voice bubbles. */
function buildSpeechWaveform(seed: number): number[] {
  const bars: number[] = []
  for (let i = 0; i < BAR_COUNT; i++) {
    const t = i / (BAR_COUNT - 1)
    const envelope = Math.sin(t * Math.PI) * 0.55 + 0.45
    const wave =
      Math.abs(Math.sin((i + seed) * 0.72) * 0.55 + Math.cos((i * 1.4 + seed) * 0.48) * 0.45)
    const height = Math.round(18 + envelope * wave * 80)
    bars.push(Math.max(16, Math.min(96, height)))
  }
  return bars
}

interface VoiceMessagePlayerProps {
  voice: ChatVoice
  isMe: boolean
}

export function VoiceMessagePlayer({ voice, isMe }: VoiceMessagePlayerProps) {
  const duration = Math.max(1, voice.durationSec)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentSec, setCurrentSec] = useState(0)
  const [speedIdx, setSpeedIdx] = useState(0)

  const sliderRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)
  const speed = PLAYBACK_SPEEDS[speedIdx]

  const bars = useMemo(
    () =>
      voice.waveform && voice.waveform.length > 0
        ? voice.waveform.slice(0, BAR_COUNT)
        : buildSpeechWaveform(duration),
    [duration, voice.waveform],
  )

  useEffect(() => {
    if (!isPlaying) return
    const tickMs = 100
    const id = window.setInterval(() => {
      if (draggingRef.current) return
      setCurrentSec((prev) => {
        const next = prev + (tickMs / 1000) * speed
        if (next >= duration) {
          setIsPlaying(false)
          return 0
        }
        return next
      })
    }, tickMs)
    return () => window.clearInterval(id)
  }, [duration, isPlaying, speed])

  const seekFromClientX = (clientX: number) => {
    const el = sliderRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0) return
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    setCurrentSec(ratio * duration)
  }

  const progressRatio = Math.min(1, currentSec / duration)
  const activeBars = Math.round(progressRatio * bars.length)
  const shownTime = isPlaying || currentSec > 0 ? currentSec : duration

  return (
    <div
      dir="ltr"
      className="flex w-[228px] max-w-full items-center gap-3 py-0.5 sm:w-[252px]"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Telegram / Signal High-Contrast Circular Play/Pause Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setIsPlaying((prev) => !prev)
        }}
        aria-label={isPlaying ? 'توقف پیام صوتی' : 'پخش پیام صوتی'}
        className={cn(
          'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-xs transition-transform duration-150 active:scale-92',
          isMe
            ? 'bg-text-on-brand text-primary hover:bg-text-on-brand/92'
            : 'bg-primary text-text-on-brand hover:bg-primary-hover',
        )}
      >
        <Play
          className={cn(
            'absolute ms-0.5 h-4.5 w-4.5 fill-current transition-all duration-200 ease-out',
            isPlaying ? 'scale-50 opacity-0' : 'scale-100 opacity-100',
          )}
        />
        <Pause
          className={cn(
            'absolute h-4.5 w-4.5 fill-current transition-all duration-200 ease-out',
            isPlaying ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
          )}
        />
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {/* Continuous Interactive Scrubbable Waveform */}
        <div
          ref={sliderRef}
          dir="ltr"
          role="slider"
          tabIndex={0}
          aria-label="نوار پیشرفت پیام صوتی"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={Math.round(currentSec)}
          onPointerDown={(e) => {
            e.stopPropagation()
            draggingRef.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            seekFromClientX(e.clientX)
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return
            e.stopPropagation()
            seekFromClientX(e.clientX)
          }}
          onPointerUp={(e) => {
            if (!draggingRef.current) return
            e.stopPropagation()
            draggingRef.current = false
          }}
          onPointerCancel={() => {
            draggingRef.current = false
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault()
              setCurrentSec((prev) => Math.min(duration, prev + 2))
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault()
              setCurrentSec((prev) => Math.max(0, prev - 2))
            }
          }}
          className="flex h-7 w-full cursor-pointer touch-none items-center justify-between gap-[2px] rounded-lg px-0.5 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          {bars.map((heightPct, idx) => {
            const isFilled = idx < activeBars
            return (
              <span
                key={idx}
                aria-hidden="true"
                className={cn(
                  'w-[2.5px] shrink-0 rounded-full transition-colors duration-150',
                  isMe
                    ? isFilled
                      ? 'bg-text-on-brand'
                      : 'bg-text-on-brand/32'
                    : isFilled
                      ? 'bg-primary'
                      : 'bg-text-muted/32',
                )}
                style={{ height: `${heightPct}%` }}
              />
            )
          })}
        </div>

        {/* Clean Metadata Row: Duration + Silky Fixed-Width Speed Pill */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-extrabold tabular-nums',
              isMe ? 'text-text-on-brand/92' : 'text-text-primary',
            )}
          >
            {isPlaying && (
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 rounded-full motion-safe:animate-pulse motion-reduce:animate-none',
                  isMe ? 'bg-text-on-brand' : 'bg-primary',
                )}
              />
            )}
            <span>{formatVoiceTime(shownTime)}</span>
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setSpeedIdx((prev) => (prev + 1) % PLAYBACK_SPEEDS.length)
            }}
            aria-label="تغییر سرعت پخش"
            className={cn(
              'relative inline-flex h-6 min-w-11 items-center justify-center rounded-full px-2 text-xs font-extrabold tabular-nums transition-all duration-200 before:absolute before:-inset-y-2 before:-inset-x-1 before:content-[""] active:scale-90',
              isMe
                ? speed > 1
                  ? 'bg-text-on-brand/30 text-text-on-brand'
                  : 'bg-text-on-brand/16 text-text-on-brand/92 hover:bg-text-on-brand/24'
                : speed > 1
                  ? 'bg-primary-soft text-primary'
                  : 'bg-surface-elevated text-text-primary hover:text-primary',
            )}
          >
            <span className="inline-flex overflow-hidden">
              <span key={speed} className="vf-speed-pop inline-block leading-none">
                {toPersianDigits(String(speed))}×
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
