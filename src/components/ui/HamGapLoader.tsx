import { UserRound } from 'lucide-react'
import { cn } from '@/lib/cn'

interface HamGapLoaderProps {
  label?: string
  compact?: boolean
  className?: string
}

const RADAR_BLIPS = [
  { pos: 'top-3 left-4', delay: '0ms' },
  { pos: 'top-4 right-3', delay: '600ms' },
  { pos: 'bottom-3 right-4', delay: '1200ms' },
  { pos: 'bottom-4 left-3', delay: '1800ms' },
] as const

export function HamGapLoader({
  label = 'در حال بارگذاری...',
  compact = false,
  className,
}: HamGapLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'gap-3 py-4' : 'gap-4 py-8',
        className,
      )}
    >
      <div
        className={cn(
          'relative flex items-center justify-center',
          compact ? 'h-20 w-20' : 'h-28 w-28',
        )}
      >
        {/* Outer expanding pulse aura */}
        <span
          aria-hidden="true"
          className="animate-halo-ring absolute inset-0 rounded-full bg-primary/18"
        />

        {/* Concentric radar circles */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-primary/25 bg-primary-soft/20"
        />
        <span
          aria-hidden="true"
          className="absolute inset-4 rounded-full border border-dashed border-primary/30"
        />
        <span
          aria-hidden="true"
          className="absolute inset-8 rounded-full border border-primary/20"
        />

        {/* Subtle radar crosshairs */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-primary/15"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-primary/15"
        />

        {/* Rotating radar sweep cone */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0.5 rounded-full animate-[spin_2.4s_linear_infinite] will-change-transform motion-reduce:animate-none"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, transparent 245deg, color-mix(in srgb, var(--color-primary) 32%, transparent) 360deg)',
          }}
        />

        {/* Center radar origin dot */}
        <span
          aria-hidden="true"
          className="relative z-10 h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_10px_var(--color-primary)]"
        />

        {/* Detected person blips */}
        {RADAR_BLIPS.map((blip) => (
          <span
            key={blip.pos}
            aria-hidden="true"
            style={{ animationDelay: blip.delay }}
            className={cn(
              'animate-radar-blip absolute z-10 flex items-center justify-center rounded-full border border-primary/45 bg-surface/95 text-primary shadow-xs',
              compact ? 'h-4.5 w-4.5' : 'h-5.5 w-5.5',
              blip.pos,
            )}
          >
            <UserRound className={compact ? 'h-2.5 w-2.5' : 'h-3 w-3'} strokeWidth={2.3} />
          </span>
        ))}
      </div>

      {label && (
        <p className="text-xs font-semibold text-text-secondary sm:text-sm">{label}</p>
      )}
    </div>
  )
}
