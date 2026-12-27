import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { NAV_ITEMS } from '@/lib/navigation'
import { toPersianDigits } from '@/lib/persian'
import { useChatsMetaStore } from '@/stores/useChatsMetaStore'
import { useNotificationsStore } from '@/stores/useNotificationsStore'

interface BottomNavProps {
  locked?: boolean
}

/**
 * Mobile-only 5-tab bottom navigation bar.
 * Always-golden elevated center Subscription button with warm golden halo + snappy GPU transitions.
 * Supports locked state (e.g. under-18 gate / restricted account) where tabs are visibly disabled.
 */
export function BottomNav({ locked = false }: BottomNavProps) {
  const unreadNotifications = useNotificationsStore(
    (state) => state.items.filter((item) => !item.isRead).length,
  )
  const unreadChats = useChatsMetaStore((state) =>
    Object.values(state.unreadByChatId).reduce((sum, count) => sum + count, 0),
  )

  return (
    <nav
      aria-label="ناوبری اصلی موبایل"
      aria-disabled={locked || undefined}
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md md:hidden',
        locked && 'cursor-not-allowed',
      )}
      style={{ paddingBottom: 'var(--safe-bottom)' }}
    >
      <div
        className={cn(
          'relative mx-auto grid h-16 max-w-lg grid-cols-5 items-center transition-opacity',
          locked && 'pointer-events-none select-none opacity-40 grayscale-[45%]',
        )}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const badgeCount =
            item.id === 'notifications'
              ? unreadNotifications
              : item.id === 'chats'
                ? unreadChats
                : item.badgeCount

          if (item.isFeatured) {
            return (
              <NavLink
                key={item.id}
                to={item.path}
                tabIndex={locked ? -1 : undefined}
                aria-disabled={locked || undefined}
                onClick={locked ? (e) => e.preventDefault() : undefined}
                className="group flex flex-col items-center justify-center gap-0.5"
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        '-mt-6 flex h-13 w-13 items-center justify-center rounded-full border-4 text-white transition-all duration-300 ease-out active:scale-95',
                        isActive
                          ? ' scale-105 border-[#FCD34D]/65 bg-gradient-to-br from-[#FCD34D] via-[#F4B942] to-[#D97706] shadow-[0_6px_26px_rgba(244,185,66,0.8)]'
                          : 'border-bg bg-gradient-to-br from-[#F4B942] to-[#D99B26] shadow-[0_4px_18px_rgba(244,185,66,0.55)] group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:shadow-[0_6px_24px_rgba(244,185,66,0.75)]',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-5 w-5 transition-transform duration-200',
                          isActive ? 'scale-110' : 'group-hover:scale-105',
                        )}
                        strokeWidth={2.2}
                      />
                    </span>
                    <span
                      className={cn(
                        'whitespace-nowrap text-[11px] transition-colors',
                        isActive
                          ? 'font-extrabold text-highlight'
                          : 'font-semibold text-highlight/90',
                      )}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            )
          }

          return (
            <NavLink
              key={item.id}
              to={item.path}
              tabIndex={locked ? -1 : undefined}
              aria-disabled={locked || undefined}
              onClick={locked ? (e) => e.preventDefault() : undefined}
              className="relative flex h-full flex-col items-center justify-center gap-1 transition-transform active:scale-95"
            >
              {({ isActive }) => (
                <>
                  <div className="relative flex items-center justify-center">
                    <span
                      className={cn(
                        'flex h-8 w-12 items-center justify-center rounded-full transition-all duration-180 ease-out',
                        isActive
                          ? '-translate-y-0.5 scale-105 bg-primary/15 text-primary'
                          : 'text-text-muted',
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={isActive ? 2.3 : 1.9} />
                    </span>

                    {badgeCount && badgeCount > 0 ? (
                      <span className="absolute -top-0.5 left-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white shadow-xs">
                        {toPersianDigits(badgeCount)}
                      </span>
                    ) : null}
                  </div>

                  <span
                    className={cn(
                      'whitespace-nowrap text-[11px] transition-colors duration-150',
                      isActive ? 'font-bold text-primary' : 'font-medium text-text-muted',
                    )}
                  >
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
