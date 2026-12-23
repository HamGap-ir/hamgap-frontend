import * as React from 'react'
import { cn } from '@/lib/cn'

export interface RippleButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  rippleColor?: string
}

interface RippleItem {
  id: number
  x: number
  y: number
  size: number
}

export const RippleButton = React.forwardRef<HTMLButtonElement, RippleButtonProps>(
  (
    {
      children,
      className,
      rippleColor = 'rgba(255, 255, 255, 0.45)',
      onClick,
      disabled,
      ...props
    },
    ref,
  ) => {
    const [ripples, setRipples] = React.useState<RippleItem[]>([])
    const timersRef = React.useRef<number[]>([])
    const nextIdRef = React.useRef(0)

    React.useEffect(() => {
      return () => {
        for (const t of timersRef.current) {
          window.clearTimeout(t)
        }
      }
    }, [])

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (!disabled && !prefersReducedMotion) {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX ? e.clientX - rect.left : rect.width / 2
        const y = e.clientY ? e.clientY - rect.top : rect.height / 2
        const size = Math.max(rect.width, rect.height)
        const id = nextIdRef.current++

        setRipples((prev) => [...prev, { id, x, y, size }])
        const timer = window.setTimeout(() => {
          setRipples((prev) => prev.filter((item) => item.id !== id))
          timersRef.current = timersRef.current.filter((t) => t !== timer)
        }, 560)
        timersRef.current.push(timer)
      }

      onClick?.(e)
    }

    return (
      <button
        ref={ref}
        disabled={disabled}
        onClick={handleClick}
        className={cn('relative overflow-hidden', className)}
        {...props}
      >
        {children}
        {ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden
            className="pointer-events-none absolute rounded-full"
            style={{
              left: r.x,
              top: r.y,
              width: r.size,
              height: r.size,
              backgroundColor: rippleColor,
              animation: 'vf-ripple 540ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
        ))}
      </button>
    )
  },
)

RippleButton.displayName = 'RippleButton'
