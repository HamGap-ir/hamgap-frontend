/**
 * From Uiverse.io by devAaus - https://uiverse.io/devAaus/funny-catfish-94
 * MIT License, Copyright (c) devAaus (Aaus)
 */
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

const outerRingVariants = cva(
  'flex animate-spin items-center justify-center rounded-full border-transparent border-t-primary motion-reduce:animate-none',
  {
    variants: {
      size: {
        sm: 'h-7 w-7 border-2',
        md: 'h-12 w-12 border-[3px]',
        lg: 'h-16 w-16 border-4',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

const innerRingVariants = cva(
  'flex animate-spin items-center justify-center rounded-full border-transparent border-t-accent motion-reduce:animate-none',
  {
    variants: {
      size: {
        sm: 'h-5 w-5 border-2',
        md: 'h-9 w-9 border-[3px]',
        lg: 'h-12 w-12 border-4',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

export interface SpinnerProps extends VariantProps<typeof outerRingVariants> {
  label?: string
  className?: string
}

export function Spinner({ size = 'md', label, className }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label ?? 'در حال بارگذاری'}
      className={cn('flex w-full flex-col items-center justify-center gap-3', className)}
    >
      <div className={outerRingVariants({ size })} aria-hidden="true">
        <div className={innerRingVariants({ size })} />
      </div>
      {label && (
        <p className="text-xs font-semibold text-text-secondary">{label}</p>
      )}
    </div>
  )
}
