import { Infinity as InfinityIcon, Plus } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { GemIcon } from '@/components/icons/GemIcon'
import { DailyGemBar } from '@/components/ui/daily-gem-bar'
import { ThemeToggleButton } from '@/components/ui/theme-toggle'
import { cn } from '@/lib/cn'
import { DAILY_GEM_LIMIT } from '@/lib/gemEconomy'
import { NAV_ITEMS } from '@/lib/navigation'
import { toPersianDigits } from '@/lib/persian'
import { useChatsMetaStore } from '@/stores/useChatsMetaStore'
import { useNotificationsStore } from '@/stores/useNotificationsStore'
import { useProfileStore } from '@/stores/useProfileStore'

/**
 * Tablet & Desktop RTL right-side navigation rail.
 * Keeps the product feeling like a native app (like Telegram Desktop / X) instead of a classic website.
 */
export function DesktopSidebar() {
  const unreadNotifications = useNotificationsStore(
    (state) => state.items.filter((item) => !item.isRead).length,
  )
  const unreadChats = useChatsMetaStore((state) =>
    Object.values(state.unreadByChatId).reduce((sum, count) => sum + count, 0),
  )
  const gemsCount = useProfileStore((s) => s.gemsCount)
  const subscriptionDaysLeft = useProfileStore((s) => s.subscriptionDaysLeft)
  const dailyGemsUsed = useProfileStore((s) => s.dailyGemsUsed)
  const setGemDrawerOpen = useProfileStore((s) => s.setGemDrawerOpen)

  const isPremium = subscriptionDaysLeft > 0
  const dailyRemaining = Math.max(0, DAILY_GEM_LIMIT - dailyGemsUsed)

  return (
    <aside
      aria-label="ناوبری دسکتاپ"
      className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between border-l border-border bg-surface p-4 md:flex"
    >
      <div className="flex flex-col gap-6">
        <div className="px-2 pt-1">
          <Link to="/explore" className="inline-flex cursor-pointer items-center">
            <HamGapLogo size={46} showWordmark />
          </Link>
        </div>

        <nav className="flex flex-col gap-1.5">
          {[...NAV_ITEMS].reverse().map((item) => {
            const Icon = item.icon
            const badgeCount =
              item.id === 'notifications'
                ? unreadNotifications
                : item.id === 'chats'
                  ? unreadChats
                  : item.badgeCount

            return (
              <NavLink
                key={item.id}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center justify-between overflow-hidden rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150',
                    item.isFeatured
                      ? isActive
                        ? 'bg-gradient-to-l from-[#FCD34D] via-[#F4B942] to-[#D97706] font-extrabold text-[#1C1917] shadow-[0_6px_22px_rgba(244,185,66,0.45)] ring-1 ring-[#FDE68A]/70'
                        : 'border border-highlight/30 bg-highlight-soft/45 font-bold text-highlight hover:bg-highlight-soft/80'
                      : isActive
                        ? 'bg-primary-soft font-bold text-primary'
                        : 'font-medium text-text-secondary hover:bg-surface-elevated hover:text-text-primary',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.isFeatured && isActive && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent motion-safe:animate-[shine_3s_ease-in-out_infinite] motion-reduce:animate-none"
                      />
                    )}
                    <div className="relative flex items-center gap-3">
                      <Icon
                        className={cn(
                          'h-5 w-5 shrink-0',
                          item.isFeatured && (isActive ? 'text-[#1C1917]' : 'text-highlight'),
                        )}
                        strokeWidth={isActive ? 2.3 : 1.9}
                      />
                      <span>{item.label}</span>
                    </div>

                    {badgeCount && badgeCount > 0 ? (
                      <span className="relative flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
                        {toPersianDigits(badgeCount)}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setGemDrawerOpen(true)}
          className={cn(
            'relative flex w-full items-center justify-between gap-2 overflow-hidden rounded-xl border px-3 pt-2.5 pb-3.5 text-xs font-extrabold tabular-nums text-text-primary transition-colors',
            isPremium
              ? 'border-highlight/40 bg-highlight-soft/35 hover:border-highlight/70 hover:bg-highlight-soft/55'
              : 'border-border bg-surface-elevated/60 hover:border-primary/40 hover:bg-surface-elevated',
          )}
        >
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <GemIcon size={17} className="shrink-0" />
            {isPremium ? (
              <>
                <InfinityIcon className="h-4.5 w-4.5 shrink-0 text-highlight" strokeWidth={2.5} />
                <span className="text-highlight">نامحدود</span>
              </>
            ) : (
              <span>{toPersianDigits(gemsCount)} گوهر</span>
            )}
          </span>

          <span className="inline-flex shrink-0 items-center gap-2">
            <span className="text-[11px] font-bold text-text-muted">
              {toPersianDigits(dailyRemaining)}/{toPersianDigits(DAILY_GEM_LIMIT)}
            </span>
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-text-on-brand',
                isPremium ? 'bg-highlight' : 'bg-primary',
              )}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />
            </span>
          </span>

          <span className="pointer-events-none absolute inset-x-0 bottom-0">
            <DailyGemBar
              used={dailyGemsUsed}
              limit={DAILY_GEM_LIMIT}
              variant="border"
              size="md"
            />
          </span>
        </button>

        <ThemeToggleButton variant="sidebar" />
      </div>
    </aside>
  )
}
