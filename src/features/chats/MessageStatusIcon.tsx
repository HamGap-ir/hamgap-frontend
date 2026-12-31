import { AlertCircle, Check, CircleCheck, Loader2 } from 'lucide-react'
import type { ChatMessage } from '@/features/chats/types'
import { cn } from '@/lib/cn'

export function MessageStatusIcon({
  status,
  tone = 'on-brand',
}: {
  status?: ChatMessage['status']
  tone?: 'on-brand' | 'surface'
}) {
  if (status === 'sending') {
    return (
      <span
        title="در حال ارسال..."
        aria-label="در حال ارسال"
        className={cn(
          'inline-flex items-center',
          tone === 'surface' ? 'text-text-muted' : 'opacity-85',
        )}
      >
        <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" strokeWidth={2.3} />
      </span>
    )
  }

  if (status === 'failed') {
    return (
      <span
        title="خطا در ارسال"
        aria-label="خطا در ارسال"
        className="inline-flex items-center text-danger"
      >
        <AlertCircle className="h-3.5 w-3.5" strokeWidth={2.2} />
      </span>
    )
  }

  if (status === 'read') {
    return (
      <span
        title="خوانده شده"
        aria-label="خوانده شده"
        className={cn(
          'inline-flex h-3.5 w-3.5 items-center justify-center rounded-full',
          tone === 'surface'
            ? 'bg-primary text-text-on-brand'
            : 'bg-text-on-brand text-primary',
        )}
      >
        <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
      </span>
    )
  }

  return (
    <span
      title="ارسال شده"
      aria-label="ارسال شده"
      className={cn(
        'inline-flex items-center',
        tone === 'surface' ? 'text-text-muted' : 'opacity-80',
      )}
    >
      <CircleCheck className="h-3.5 w-3.5" strokeWidth={2} />
    </span>
  )
}
