import { Plus } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { GemIcon } from '@/components/icons/GemIcon'
import { ThemeToggleButton } from '@/components/ui/theme-toggle'
import { cn } from '@/lib/cn'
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
  const setGemDrawerOpen = useProfileStore((s) => s.setGemDrawerOpen)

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
                    'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150',
                    isActive
                      ? item.isFeatured
                        ? 'bg-highlight-soft font-bold text-highlight'
                        : 'bg-primary-soft font-bold text-primary'
                      : 'font-medium text-text-secondary hover:bg-surface-elevated hover:text-text-primary',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon
                        className={cn(
                          'h-5 w-5 shrink-0',
                          item.isFeatured && 'text-highlight',
                        )}
                        strokeWidth={isActive ? 2.3 : 1.9}
                      />
                      <span>{item.label}</span>
                    </div>

                    {badgeCount && badgeCount > 0 ? (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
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
          className="flex h-10 w-full items-center justify-between rounded-xl border border-border bg-surface-elevated/60 px-3 text-xs font-extrabold tabular-nums text-text-primary transition-colors hover:border-primary/40 hover:bg-surface-elevated"
        >
          <span className="inline-flex items-center gap-2">
            <GemIcon size={17} className="shrink-0" />
            <span>{toPersianDigits(gemsCount)} گوهر</span>
          </span>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-text-on-brand">
            <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />
          </span>
        </button>

        <ThemeToggleButton variant="sidebar" />
      </div>
    </aside>
  )
}
