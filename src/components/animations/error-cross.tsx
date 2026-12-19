import { cn } from '@/lib/cn'

interface ErrorCrossProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

const SIZE_MAP: Record<NonNullable<ErrorCrossProps['size']>, string> = {
  sm: 'h-12 w-12',
  md: 'h-16 w-16',
  lg: 'h-20 w-20',
}

/**
 * Animated SVG error cross matching VibeFarsi `SuccessCheck`.
 * Draws circle + two staggered cross strokes and respects `prefers-reduced-motion`.
 */
export function ErrorCross({
  size = 'lg',
  label,
  className,
}: ErrorCrossProps) {
  return (
    <div className={cn('inline-flex flex-col items-center gap-2', className)}>
      <div
        aria-hidden="true"
        className={cn(
          'vf-cross-pop relative flex items-center justify-center rounded-full bg-danger/12 text-danger',
          SIZE_MAP[size],
        )}
      >
        <span className="vf-cross-ring pointer-events-none absolute inset-0 rounded-full border-2 border-danger/45" />
        <svg viewBox="0 0 64 64" fill="none" className="h-[84%] w-[84%]">
          <circle
            cx="32"
            cy="32"
            r="26"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="vf-cross-circle"
          />
          <path
            d="M22.5 22.5L41.5 41.5"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="vf-cross-line-1"
          />
          <path
            d="M41.5 22.5L22.5 41.5"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="vf-cross-line-2"
          />
        </svg>
      </div>
      {label && (
        <span className="text-xs font-extrabold text-danger">{label}</span>
      )}
    </div>
  )
}
