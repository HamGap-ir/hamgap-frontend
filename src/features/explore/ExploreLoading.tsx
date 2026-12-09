import { useEffect, useState } from 'react'
import { MessageCircleHeart, Sparkles } from 'lucide-react'
import { BoyAvatarIcon, GirlAvatarIcon } from '@/components/icons/GenderIcons'
import { GemIcon } from '@/components/icons/GemIcon'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'

const FUN_MESSAGES = [
  'شاید همین لحظه هم‌مسیر دلت آنلاین باشه...',
  'داریم دنبال کسی می‌گردیم که کنارش حس آرامش کنی...',
  'یک آشنایی واقعی و عمیق می‌تونه از همین‌جا شروع بشه...',
] as const

interface ExploreLoadingProps {
  target: 'boy' | 'girl'
  onCancel: () => void
}

export function ExploreLoading({ target, onCancel }: ExploreLoadingProps) {
  const [msgIdx, setMsgIdx] = useState(0)
  const isBoy = target === 'boy'

  useEffect(() => {
    const id = window.setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % FUN_MESSAGES.length)
    }, 750)
    return () => window.clearInterval(id)
  }, [])

  return (
    <Card
      className={cn(
        'animate-fade-up flex w-full max-w-sm flex-col items-center gap-5 bg-surface p-6 text-center shadow-sm',
        isBoy ? 'border-primary/35' : 'border-accent/35',
      )}
    >
      {/* Animated Concentric Radar + Orbiting HamGap Emblems */}
      <div className="relative flex h-36 w-36 items-center justify-center">
        <span
          aria-hidden="true"
          className={cn(
            'animate-halo-ring absolute inset-2 rounded-full',
            isBoy ? 'bg-primary/25' : 'bg-accent/25',
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            'animate-halo-ring absolute inset-0 rounded-full [animation-delay:600ms]',
            isBoy ? 'bg-primary/15' : 'bg-accent/15',
          )}
        />

        {/* Floating mini emblems */}
        <span
          aria-hidden="true"
          className="absolute -top-1 right-2 flex h-7 w-7 animate-bounce items-center justify-center rounded-full border border-border bg-surface text-primary shadow-xs"
        >
          <MessageCircleHeart className="h-3.5 w-3.5" />
        </span>
        <span
          aria-hidden="true"
          className="absolute top-3 -left-1 flex h-7 w-7 animate-bounce items-center justify-center rounded-full border border-border bg-surface text-highlight shadow-xs [animation-delay:220ms]"
        >
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <span
          aria-hidden="true"
          className="absolute -bottom-1 left-4 flex h-7 w-7 animate-bounce items-center justify-center rounded-full border border-border bg-surface shadow-xs [animation-delay:420ms]"
        >
          <GemIcon size={14} />
        </span>

        <span className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-surface shadow-md">
          {isBoy ? (
            <BoyAvatarIcon className="h-24 w-24" />
          ) : (
            <GirlAvatarIcon className="h-24 w-24" />
          )}
        </span>
      </div>

      <div className="min-h-12">
        <h2 className="text-sm font-extrabold text-text-primary">
          {isBoy ? 'در حال یافتن پروفایل آقایان' : 'در حال یافتن پروفایل خانم‌ها'}
        </h2>
        <p
          key={msgIdx}
          className="animate-fade-up mt-1.5 text-xs font-medium leading-relaxed text-text-secondary [animation-duration:220ms]"
        >
          {FUN_MESSAGES[msgIdx]}
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        className="w-full rounded-full"
      >
        لغو جستجو
      </Button>
    </Card>
  )
}
