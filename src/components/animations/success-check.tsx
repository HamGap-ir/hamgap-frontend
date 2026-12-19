import { cn } from '@/lib/cn'

interface SuccessCheckProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

const SIZE_MAP: Record<NonNullable<SuccessCheckProps['size']>, string> = {
  sm: 'h-12 w-12',
  md: 'h-16 w-16',
  lg: 'h-20 w-20',
}

/**
 * Animated SVG success checkmark inspired by VibeFarsi `success-check`.
 * Draws circle + checkmark smoothly and respects `prefers-reduced-motion`.
 */
export function SuccessCheck({
  size = 'lg',
  label,
  className,
}: SuccessCheckProps) {
  return (
    <div className={cn('inline-flex flex-col items-center gap-2', className)}>
      <div
        aria-hidden="true"
        className={cn(
          'vf-check-pop relative flex items-center justify-center rounded-full bg-success/12 text-success',
          SIZE_MAP[size],
        )}
      >
        <span className="vf-check-ring pointer-events-none absolute inset-0 rounded-full border-2 border-success/45" />
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className="h-[84%] w-[84%]"
        >
          <circle
            cx="32"
            cy="32"
            r="26"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="vf-check-circle"
          />
          <path
            d="M20.5 33.5L28.5 41.5L44 24.5"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="vf-check-mark"
          />
        </svg>
      </div>
      {label && (
        <span className="text-xs font-extrabold text-success">{label}</span>
      )}
    </div>
  )
}
