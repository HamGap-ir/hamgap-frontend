import type { ReactNode } from 'react'
import { BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

interface PremiumAvatarRingProps {
  isPremium?: boolean
  isVerified?: boolean
  roundedClass?: string
  innerBgClass?: string
  badgeClassName?: string
  iconClassName?: string
  children: ReactNode
}

export function PremiumAvatarRing({
  isPremium = false,
  isVerified = false,
  roundedClass = 'rounded-full',
  innerBgClass = 'bg-surface',
  badgeClassName,
  iconClassName,
  children,
}: PremiumAvatarRingProps) {
  const showTick = isPremium || isVerified

  if (!isPremium && !showTick) {
    return <>{children}</>
  }

  return (
    <div className="relative inline-flex shrink-0">
      {isPremium ? (
        <div
          className={cn(
            'bg-gradient-to-tr from-[#FDE68A] via-[#F4B942] to-[#D97706] p-[2.5px] shadow-[0_0_16px_rgba(244,185,66,0.28)]',
            roundedClass,
          )}
        >
          <div className={cn('overflow-hidden p-[2px]', roundedClass, innerBgClass)}>
            {children}
          </div>
        </div>
      ) : (
        children
      )}

      {showTick && (
        <span
          aria-label={isPremium ? 'کاربر ویژه' : 'حساب تاییدشده'}
          title={isPremium ? 'کاربر ویژه' : 'حساب تاییدشده'}
          className={cn(
            'absolute bottom-0 left-0 z-10 flex items-center justify-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]',
            badgeClassName,
          )}
        >
          <BadgeCheck
            className={cn(
              'h-6 w-6',
              isPremium ? 'fill-[#F4B942] text-white' : 'fill-sky-500 text-white',
              iconClassName,
            )}
          />
        </span>
      )}
    </div>
  )
}
