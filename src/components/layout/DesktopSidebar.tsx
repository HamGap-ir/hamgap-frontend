import {
  Infinity as InfinityIcon,
  PanelRightClose,
  PanelRightOpen,
  Plus,
} from 'lucide-react'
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
import { useUiStore } from '@/stores/useUiStore'

interface DesktopSidebarProps {
  locked?: boolean
}

/**
 * Tablet & Desktop RTL right-side collapsible navigation rail.
 * Keeps the product feeling like a native app (like Telegram Desktop / X) instead of a classic website.
 * Supports locked state (e.g. under-18 gate / restricted account) where navigation is visibly disabled.
 */
export function DesktopSidebar({ locked = false }: DesktopSidebarProps) {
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
  const collapsed = useUiStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)

  const isPremium = subscriptionDaysLeft > 0
  const dailyRemaining = Math.max(0, DAILY_GEM_LIMIT - dailyGemsUsed)

  return (
    <aside
      aria-label="ناوبری دسکتاپ"
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col justify-between overflow-hidden border-l border-border bg-surface transition-[width,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:flex',
        collapsed ? 'w-19 px-3 py-4' : 'w-64 p-4',
      )}
    >
      <div className="flex flex-col gap-6">
        <div
          className={cn(
            'flex items-center pt-1',
            collapsed ? 'flex-col gap-3' : 'justify-between gap-2 px-1',
          )}
        >
          <span className={cn('inline-flex', locked && 'cursor-not-allowed')}>
            <Link
              to="/explore"
              aria-label="صفحه اصلی هم‌گپ"
              tabIndex={locked ? -1 : undefined}
              aria-disabled={locked || undefined}
              onClick={locked ? (e) => e.preventDefault() : undefined}
              className={cn(
                'inline-flex cursor-pointer items-center justify-center',
                locked && 'pointer-events-none select-none opacity-45 grayscale-[35%]',
              )}
            >
              {collapsed ? (
                <img
                  src="/favicon.svg"
                  alt="هم‌گپ"
                  className="h-9 w-9 shrink-0 rounded-xl shadow-2xs"
                />
              ) : (
                <HamGapLogo size={42} showWordmark />
              )}
            </Link>
          </span>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
            title={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated/85 text-text-secondary shadow-2xs transition-colors before:absolute before:-inset-1 before:content-[''] hover:border-primary/45 hover:bg-primary-soft/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {collapsed ? (
              <PanelRightOpen className="h-4.5 w-4.5" />
            ) : (
              <PanelRightClose className="h-4.5 w-4.5" />
            )}
          </button>
        </div>

        <div className={cn(locked && 'cursor-not-allowed')}>
          <nav
            aria-disabled={locked || undefined}
            className={cn(
              'flex flex-col gap-1.5 transition-opacity',
              locked && 'pointer-events-none select-none opacity-45 grayscale-[35%]',
            )}
          >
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
                aria-label={item.label}
                aria-disabled={locked || undefined}
                tabIndex={locked ? -1 : undefined}
                onClick={locked ? (e) => e.preventDefault() : undefined}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center justify-between overflow-hidden rounded-xl px-4 py-2.5 text-sm transition-colors duration-150',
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
                    <div
                      className={cn(
                        'relative flex min-w-0 items-center transition-[gap] duration-250 ease-out motion-reduce:transition-none',
                        collapsed ? 'gap-0' : 'gap-3',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-5 w-5 shrink-0',
                          item.isFeatured && (isActive ? 'text-[#1C1917]' : 'text-highlight'),
                        )}
                        strokeWidth={isActive ? 2.3 : 1.9}
                      />
                      <span
                        aria-hidden={collapsed}
                        className={cn(
                          'overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-250 ease-out motion-reduce:transition-none',
                          collapsed ? 'max-w-0 opacity-0' : 'max-w-[140px] opacity-100',
                        )}
                      >
                        {item.label}
                      </span>
                    </div>

                    {badgeCount && badgeCount > 0 ? (
                      collapsed ? (
                        <span className="absolute top-1 end-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[11px] leading-none font-bold text-white ring-2 ring-surface">
                          {toPersianDigits(badgeCount)}
                        </span>
                      ) : (
                        <span className="relative flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
                          {toPersianDigits(badgeCount)}
                        </span>
                      )
                    ) : null}
                  </>
                )}
              </NavLink>
            )
          })}
          </nav>
        </div>
      </div>

      <div className={cn('flex flex-col gap-2', collapsed && 'items-center')}>
        <div className={cn('w-full', locked && 'cursor-not-allowed')}>
          <button
            type="button"
            disabled={locked}
            onClick={() => setGemDrawerOpen(true)}
            aria-label="کیف گوهر"
            title={collapsed ? 'کیف گوهر' : undefined}
            className={cn(
              'relative flex w-full overflow-hidden rounded-xl border text-xs font-extrabold tabular-nums text-text-primary transition-colors',
              locked && 'pointer-events-none select-none opacity-45 grayscale-[35%]',
            collapsed
              ? 'flex-col items-center justify-center gap-0.5 px-1 pt-2 pb-2.5'
              : 'items-center justify-between gap-2 px-3 pt-2.5 pb-3.5',
            isPremium
              ? 'border-highlight/40 bg-highlight-soft/35 hover:border-highlight/70 hover:bg-highlight-soft/55'
              : 'border-border bg-surface-elevated/60 hover:border-primary/40 hover:bg-surface-elevated',
          )}
        >
          {collapsed ? (
            <>
              <GemIcon size={16} className="shrink-0" />
              {isPremium ? (
                <InfinityIcon className="h-4 w-4 text-highlight" strokeWidth={2.5} />
              ) : (
                <span className="text-[11px] leading-none">{toPersianDigits(gemsCount)}</span>
              )}
            </>
          ) : (
            <>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <GemIcon size={17} className="shrink-0" />
                {isPremium ? (
                  <>
                    <InfinityIcon className="h-4.5 w-4.5 shrink-0 text-highlight" strokeWidth={2.5} />
                    <span className="text-highlight">نامحدود</span>
                  </>
                ) : (
                  <span className="whitespace-nowrap">{toPersianDigits(gemsCount)} گوهر</span>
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
            </>
          )}

          <span className="pointer-events-none absolute inset-x-0 bottom-0">
            <DailyGemBar
              used={dailyGemsUsed}
              limit={DAILY_GEM_LIMIT}
              variant="border"
              size="md"
            />
          </span>
        </button>
        </div>

        <ThemeToggleButton variant={collapsed ? 'icon' : 'sidebar'} />
      </div>
    </aside>
  )
}
