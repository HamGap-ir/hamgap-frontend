import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-text-on-brand shadow-xs hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-sm',
        primary:
          'bg-primary text-text-on-brand shadow-xs hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-sm',
        accent:
          'bg-accent text-white shadow-xs hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-sm',
        destructive:
          'bg-danger text-white shadow-xs hover:-translate-y-0.5 hover:opacity-90 hover:shadow-sm',
        secondary:
          'bg-surface-elevated text-text-primary hover:bg-border/60',
        soft: 'bg-primary-soft text-primary hover:bg-primary hover:text-text-on-brand',
        outline:
          'border border-border bg-surface text-text-primary hover:bg-surface-elevated',
        ghost: 'text-text-secondary hover:bg-surface-elevated hover:text-text-primary',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
