import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

interface DailyGemBarProps {
  used: number
  limit: number
  variant?: 'border' | 'bar'
  size?: 'xs' | 'sm' | 'md'
  className?: string
}

const BAR_HEIGHT: Record<NonNullable<DailyGemBarProps['size']>, string> = {
  xs: 'h-1.5',
  sm: 'h-2',
  md: 'h-2.5',
}

const BORDER_HEIGHT: Record<NonNullable<DailyGemBarProps['size']>, string> = {
  xs: 'h-[3.5px]',
  sm: 'h-[4px]',
  md: 'h-[5px]',
}

/**
 * Daily gem consumption bar.
 * - `variant="border"`: clean static flush bottom border for header/sidebar badges (no burning animation).
 * - `variant="bar"`: standalone natural rounded progress bar with glowing ember & subtle sparks (drawer).
 */
export function DailyGemBar({
  used,
  limit,
  variant = 'bar',
  size = 'sm',
  className,
}: DailyGemBarProps) {
  const safeLimit = Math.max(1, limit)
  const clampedUsed = Math.max(0, Math.min(safeLimit, used))
  const remaining = safeLimit - clampedUsed
  const remainingPct = (remaining / safeLimit) * 100
  const isBurning = remaining > 0 && remaining < safeLimit
  const isBorder = variant === 'border'

  return (
    <div
      role="progressbar"
      aria-label={`مصرف روزانه گوهر: ${toPersianDigits(remaining)} از ${toPersianDigits(safeLimit)} باقی‌مانده`}
      aria-valuemin={0}
      aria-valuemax={safeLimit}
      aria-valuenow={remaining}
      className={cn(
        'daily-gem-track relative w-full overflow-visible',
        isBorder
          ? cn('rounded-none', BORDER_HEIGHT[size])
          : cn('rounded-full ring-1 ring-border/60', BAR_HEIGHT[size]),
        className,
      )}
    >
      {remaining > 0 && (
        <div
          className={cn(
            'relative h-full transition-[width] duration-300 ease-out',
            isBorder
              ? 'daily-gem-fill rounded-none'
              : isBurning
                ? 'daily-gem-fill-burning rounded-s-full rounded-e-none'
                : 'daily-gem-fill rounded-full',
          )}
          style={{ width: `${remainingPct}%` }}
        >
          {!isBorder && (
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-white/30 to-transparent',
                isBurning ? 'rounded-ts-full rounded-te-none' : 'rounded-t-full',
              )}
            />
          )}

          {isBurning && !isBorder && (
            <>
              <span
                aria-hidden="true"
                className="daily-gem-char pointer-events-none absolute inset-y-0 end-0 w-3.5 -translate-x-full rounded-s-none rounded-e-full"
              />
              <span
                aria-hidden="true"
                className="daily-gem-ember pointer-events-none absolute inset-y-0 end-0 w-2.5 -translate-x-1/2 rounded-full"
              />
              <span
                aria-hidden="true"
                className="daily-gem-spark pointer-events-none absolute -top-0.5 -end-0.5 h-[2.5px] w-[2.5px] rounded-full"
              />
              <span
                aria-hidden="true"
                className="daily-gem-spark-alt pointer-events-none absolute -top-0.5 -end-1.5 h-[2px] w-[2px] rounded-full"
                style={{ animationDelay: '480ms' }}
              />
              <span
                aria-hidden="true"
                className="daily-gem-spark pointer-events-none absolute -top-0.5 end-0.5 h-[2px] w-[2px] rounded-full"
                style={{ animationDelay: '920ms' }}
              />
            </>
          )}
        </div>
      )}
    </div>
  )
}
