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
 * Burning golden-to-ash daily gem consumption bar.
 * - `variant="border"`: flush bottom border with subtle rising micro-sparks.
 * - `variant="bar"`: standalone natural rounded progress bar with glowing ember & subtle sparks.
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
            isBurning ? 'daily-gem-fill-burning' : 'daily-gem-fill',
            isBorder ? 'rounded-none' : 'rounded-full',
          )}
          style={{ width: `${remainingPct}%` }}
        >
          {!isBorder && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[45%] rounded-t-full bg-gradient-to-b from-white/30 to-transparent"
            />
          )}

          {isBurning && isBorder && (
            <>
              <span
                aria-hidden="true"
                className="daily-gem-char pointer-events-none absolute inset-y-0 -end-3 w-3"
              />
              <span
                aria-hidden="true"
                className="daily-gem-ember pointer-events-none absolute inset-y-0 -end-[1px] w-[3px]"
              />
              <span
                aria-hidden="true"
                className="daily-gem-border-spark pointer-events-none absolute -top-0.5 -end-0.5 h-[2px] w-[2px] rounded-full"
              />
              <span
                aria-hidden="true"
                className="daily-gem-border-spark pointer-events-none absolute -top-0.5 end-1 h-[1.5px] w-[1.5px] rounded-full"
                style={{ animationDelay: '650ms' }}
              />
            </>
          )}

          {isBurning && !isBorder && (
            <>
              <span
                aria-hidden="true"
                className="daily-gem-char pointer-events-none absolute inset-y-0 -end-4 w-4 rounded-full"
              />
              <span
                aria-hidden="true"
                className="daily-gem-ember pointer-events-none absolute inset-y-0 -end-0.5 w-2 rounded-full"
              />
              <span
                aria-hidden="true"
                className="daily-gem-spark pointer-events-none absolute -top-0.5 -end-0.5 h-[2.5px] w-[2.5px] rounded-full"
              />
              <span
                aria-hidden="true"
                className="daily-gem-spark-alt pointer-events-none absolute -top-0.5 -end-2 h-[2px] w-[2px] rounded-full"
                style={{ animationDelay: '480ms' }}
              />
              <span
                aria-hidden="true"
                className="daily-gem-spark pointer-events-none absolute -top-0.5 end-1 h-[2px] w-[2px] rounded-full"
                style={{ animationDelay: '920ms' }}
              />
            </>
          )}
        </div>
      )}
    </div>
  )
}
