import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  Ban,
  BellOff,
  CheckCheck,
  CircleCheck,
  Crown,
  Gift,
  Heart,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { GemIcon } from '@/components/icons/GemIcon'
import { cn } from '@/lib/cn'

export type ToastVariant = 'success' | 'info' | 'warning' | 'danger'

interface ToastProps {
  message: string | null
  variant?: ToastVariant
  className?: string
}

function resolveToastVisual(message: string, variant?: ToastVariant) {
  if (variant === 'danger' || message.includes('مسدود شد')) {
    return {
      icon: Ban,
      iconClass: 'bg-danger/15 text-danger',
      borderClass: 'border-danger/30',
    }
  }
  if (variant === 'warning' || message.includes('کافی نیست')) {
    return {
      icon: AlertTriangle,
      iconClass: 'bg-warning/15 text-warning',
      borderClass: 'border-warning/35',
    }
  }
  if (message.includes('بازگشت') || message.includes('لغو')) {
    return {
      icon: RotateCcw,
      iconClass: 'bg-primary-soft text-primary',
      borderClass: 'border-primary/30',
    }
  }
  if (message.includes('پسند شد')) {
    return {
      icon: Heart,
      iconClass: 'bg-accent-soft text-accent',
      borderClass: 'border-accent/30',
      fillIcon: true,
    }
  }
  if (message.includes('هدیه')) {
    return {
      icon: Gift,
      iconClass: 'bg-highlight-soft text-highlight',
      borderClass: 'border-highlight/35',
    }
  }
  if (message.includes('گوهر')) {
    return {
      useGemIcon: true,
      icon: CircleCheck,
      iconClass: 'bg-highlight-soft',
      borderClass: 'border-highlight/35',
    }
  }
  if (message.includes('اشتراک')) {
    return {
      icon: Crown,
      iconClass: 'bg-highlight-soft text-highlight',
      borderClass: 'border-highlight/35',
    }
  }
  if (message.includes('کپی')) {
    return {
      icon: CheckCheck,
      iconClass: 'bg-primary-soft text-primary',
      borderClass: 'border-primary/30',
    }
  }
  if (message.includes('بی‌صدا')) {
    return {
      icon: BellOff,
      iconClass: 'bg-surface-elevated text-text-secondary',
      borderClass: 'border-border',
    }
  }
  if (message.includes('حذف')) {
    return {
      icon: Trash2,
      iconClass: 'bg-surface-elevated text-text-secondary',
      borderClass: 'border-border',
    }
  }
  return {
    icon: CircleCheck,
    iconClass: 'bg-primary-soft text-primary',
    borderClass: 'border-primary/30',
  }
}

export function Toast({ message, variant, className }: ToastProps) {
  if (!message || typeof document === 'undefined') return null

  const {
    icon: Icon,
    iconClass,
    borderClass,
    fillIcon,
    useGemIcon,
  } = resolveToastVisual(message, variant)

  return createPortal(
    <div
      className={cn(
        'pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4 md:top-6 md:ps-[var(--desktop-sidebar-offset)]',
        className,
      )}
    >
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'animate-fade-up inline-flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-2xl border bg-surface/95 ps-2.5 pe-4 py-2 text-xs font-bold text-text-primary shadow-overlay backdrop-blur-md [animation-duration:180ms] sm:text-sm',
          borderClass,
        )}
      >
        <span
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
            iconClass,
          )}
        >
          {useGemIcon ? (
            <GemIcon size={16} />
          ) : (
            <Icon className={cn('h-4 w-4', fillIcon && 'fill-current')} />
          )}
        </span>
        <span className="truncate">{message}</span>
      </div>
    </div>,
    document.body,
  )
}
