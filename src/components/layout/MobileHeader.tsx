import { Infinity as InfinityIcon, Plus } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { GemIcon } from '@/components/icons/GemIcon'
import { DailyGemBar } from '@/components/ui/daily-gem-bar'
import { ThemeToggleButton } from '@/components/ui/theme-toggle'
import { cn } from '@/lib/cn'
import { DAILY_GEM_LIMIT } from '@/lib/gemEconomy'
import { NAV_ITEMS } from '@/lib/navigation'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

/**
 * Unified mobile-only top bar shared across all 5 primary tabs:
 * Logo (right) • Root tab title (center) • Gem pill + Light/Dark toggle (left)
 */
export function MobileHeader() {
  const { pathname } = useLocation()
  const gemsCount = useProfileStore((s) => s.gemsCount)
  const subscriptionDaysLeft = useProfileStore((s) => s.subscriptionDaysLeft)
  const dailyGemsUsed = useProfileStore((s) => s.dailyGemsUsed)
  const setGemDrawerOpen = useProfileStore((s) => s.setGemDrawerOpen)

  const isPremium = subscriptionDaysLeft > 0
  const dailyRemaining = Math.max(0, DAILY_GEM_LIMIT - dailyGemsUsed)

  const activeTab = NAV_ITEMS.find((item) => pathname.startsWith(item.path))
  const title = activeTab?.label ?? 'هم‌گپ'

  return (
    <header
      className="sticky top-0 z-30 border-b border-border/70 bg-bg/90 backdrop-blur-md md:hidden"
      style={{ paddingTop: 'var(--safe-top)' }}
    >
      <div className="mx-auto grid h-14 max-w-lg grid-cols-3 items-center px-3 sm:px-4">
        <div className="justify-self-start">
          <Link to="/explore" className="inline-flex cursor-pointer items-center">
            <HamGapLogo size={30} showWordmark />
          </Link>
        </div>

        <h1 className="justify-self-center whitespace-nowrap text-sm font-extrabold text-text-primary">
          {title}
        </h1>

        <div className="flex items-center gap-1.5 justify-self-end">
          <button
            type="button"
            onClick={() => setGemDrawerOpen(true)}
            aria-label={
              isPremium
                ? `گوهر نامحدود ویژه، ${toPersianDigits(dailyRemaining)} از ${toPersianDigits(DAILY_GEM_LIMIT)} سهمیه روزانه باقی‌مانده`
                : `موجودی ${toPersianDigits(gemsCount)} گوهر، ${toPersianDigits(dailyRemaining)} از ${toPersianDigits(DAILY_GEM_LIMIT)} سهمیه روزانه باقی‌مانده`
            }
            className={cn(
              'relative inline-flex h-9 items-center overflow-hidden rounded-xl border bg-surface pb-1 text-xs font-extrabold leading-none tabular-nums text-text-primary shadow-2xs transition-colors active:scale-95',
              isPremium
                ? 'gap-2.5 border-highlight/45 ps-1.5 pe-2.5 hover:border-highlight'
                : 'gap-2.5 border-border ps-1.5 pe-2.5 hover:border-primary/45',
            )}
          >
            <span
              className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
                isPremium
                  ? 'bg-highlight text-text-on-brand'
                  : 'bg-primary text-text-on-brand',
              )}
            >
              <Plus className="h-3 w-3" strokeWidth={2.8} />
            </span>
            <span className="inline-flex items-center gap-1 leading-none">
              {isPremium ? (
                <InfinityIcon className="h-4 w-4 text-highlight" strokeWidth={2.6} />
              ) : (
                <span>{toPersianDigits(gemsCount)}</span>
              )}
              <GemIcon size={15} className="shrink-0" />
            </span>

            <span className="pointer-events-none absolute inset-x-0 bottom-0">
              <DailyGemBar
                used={dailyGemsUsed}
                limit={DAILY_GEM_LIMIT}
                variant="border"
                size="sm"
              />
            </span>
          </button>

          <ThemeToggleButton variant="icon" />
        </div>
      </div>
    </header>
  )
}
