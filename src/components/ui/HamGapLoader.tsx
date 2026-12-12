import { UserRound } from 'lucide-react'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { cn } from '@/lib/cn'

export type LoaderVariant = 'cards' | 'chat-orbit'

interface HamGapLoaderProps {
  label?: string
  compact?: boolean
  variant?: LoaderVariant
  className?: string
}

export function HamGapLoader({
  label = 'در حال بارگذاری...',
  compact = false,
  variant = 'cards',
  className,
}: HamGapLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'gap-3 py-3' : 'gap-4 py-8',
        className,
      )}
    >
      {variant === 'cards' && (
        <div
          className={cn(
            'relative flex items-center justify-center',
            compact ? 'h-20 w-24' : 'h-24 w-28',
          )}
        >
          {[
            { delay: '0ms', accent: 'bg-primary/20 border-primary/40', dot: 'bg-primary' },
            { delay: '600ms', accent: 'bg-accent/15 border-accent/40', dot: 'bg-accent' },
            { delay: '1200ms', accent: 'bg-highlight/20 border-highlight/45', dot: 'bg-highlight' },
          ].map((card) => (
            <div
              key={card.delay}
              aria-hidden="true"
              style={{ animationDelay: card.delay }}
              className={cn(
                'animate-loader-card absolute flex flex-col items-center justify-center gap-1.5 rounded-2xl border bg-surface/95 shadow-sm',
                compact ? 'h-16 w-13 p-2' : 'h-20 w-16 p-2.5',
                card.accent,
              )}
            >
              <span
                className={cn(
                  'flex items-center justify-center rounded-full text-white',
                  compact ? 'h-6 w-6' : 'h-7 w-7',
                  card.dot,
                )}
              >
                <UserRound className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
              </span>
              <span className="h-1 w-8 rounded-full bg-border" />
              <span className="h-1 w-5 rounded-full bg-border/70" />
            </div>
          ))}
        </div>
      )}

      {variant === 'chat-orbit' && (
        <div
          className={cn(
            'relative flex items-center justify-center',
            compact ? 'h-20 w-20' : 'h-24 w-24',
          )}
        >
          <span
            aria-hidden="true"
            className="absolute inset-1 rounded-full border border-dashed border-primary/30"
          />

          <span
            aria-hidden="true"
            className={cn(
              'relative z-10 flex items-center justify-center rounded-full bg-surface shadow-xs ring-1 ring-border/70',
              compact ? 'h-9 w-9' : 'h-11 w-11',
            )}
          >
            <HamGapLogo size={compact ? 26 : 32} />
          </span>

          <span
            aria-hidden="true"
            className="absolute inset-0 animate-[spin_2.6s_linear_infinite] will-change-transform motion-reduce:animate-none"
          >
            <span className="absolute -top-1.5 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-white shadow-sm">
              <UserRound className="h-3.5 w-3.5" />
            </span>
            <span className="absolute -bottom-1.5 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full bg-accent text-white shadow-sm">
              <UserRound className="h-3.5 w-3.5" />
            </span>
          </span>
        </div>
      )}

      {label && (
        <p className="text-xs font-semibold text-text-secondary sm:text-sm">{label}</p>
      )}
    </div>
  )
}
