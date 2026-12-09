import type { ReactNode } from 'react'
import { BadgeCheck, Crown } from 'lucide-react'
import { cn } from '@/lib/cn'

interface PremiumAvatarRingProps {
  isPremium?: boolean
  isVerified?: boolean
  showTopRightCrown?: boolean
  roundedClass?: string
  innerBgClass?: string
  badgeClassName?: string
  children: ReactNode
}

/**
 * Lightweight GPU-only rotating golden light ring for Premium subscribers,
 * plus an optional borderless verified tick badge anchored on the avatar border
 * (golden tick when subscribed, blue tick when verified without subscription).
 */
export function PremiumAvatarRing({
  isPremium = false,
  isVerified = false,
  showTopRightCrown = false,
  roundedClass = 'rounded-full',
  innerBgClass = 'bg-surface',
  badgeClassName,
  children,
}: PremiumAvatarRingProps) {
  if (!isPremium && !isVerified) {
    return <>{children}</>
  }

  return (
    <div className="relative inline-flex shrink-0">
      {isPremium ? (
        <div
          className={cn(
            'relative overflow-hidden bg-[#F4B942]/35 p-[2.5px] shadow-[0_0_20px_rgba(244,185,66,0.36)]',
            roundedClass,
          )}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-1/2 animate-[spin_3.6s_linear_infinite] will-change-transform motion-reduce:animate-none"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, transparent 210deg, #FDE68A 265deg, #F4B942 300deg, #FFFBEB 330deg, transparent 360deg)',
            }}
          />
          <div className={cn('relative overflow-hidden p-[2px]', roundedClass, innerBgClass)}>
            {children}
          </div>
        </div>
      ) : (
        children
      )}

      {showTopRightCrown && isPremium && (
        <span
          aria-label="اشتراک ویژه"
          title="دارای اشتراک ویژه"
          className="absolute -top-1 -right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#FCD34D] to-[#D97706] text-white shadow-sm ring-2 ring-surface"
        >
          <Crown className="h-3 w-3" />
        </span>
      )}

      {isVerified && (
        <span
          aria-label={isPremium ? 'حساب ویژه و تاییدشده' : 'حساب تاییدشده'}
          title={isPremium ? 'اشتراک ویژه • تاییدشده' : 'حساب تاییدشده'}
          className={cn(
            'absolute bottom-0 left-0 z-10 flex items-center justify-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]',
            badgeClassName,
          )}
        >
          <BadgeCheck
            className={cn(
              'h-6 w-6',
              isPremium ? 'fill-[#F4B942] text-white' : 'fill-sky-500 text-white',
            )}
          />
        </span>
      )}
    </div>
  )
}
