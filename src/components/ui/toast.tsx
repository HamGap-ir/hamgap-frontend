import { createPortal } from 'react-dom'
import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

interface ToastProps {
  message: string | null
  className?: string
}

export function Toast({ message, className }: ToastProps) {
  if (!message || typeof document === 'undefined') return null

  return createPortal(
    <div
      className={cn(
        'pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4 md:top-6 md:pr-64',
        className,
      )}
    >
      <div className="animate-fade-up inline-flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-2xl border border-border bg-surface/95 px-4 py-2 text-xs font-bold whitespace-nowrap text-text-primary shadow-overlay backdrop-blur-md [animation-duration:160ms]">
        <CircleCheck className="h-4 w-4 shrink-0 text-primary" />
        <span className="truncate">{message}</span>
      </div>
    </div>,
    document.body,
  )
}
