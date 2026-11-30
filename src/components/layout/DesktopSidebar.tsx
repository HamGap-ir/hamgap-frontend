import { Moon, Sun } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { NAV_ITEMS } from '@/lib/navigation'
import { toPersianDigits } from '@/lib/persian'
import { useThemeStore } from '@/stores/useThemeStore'

/**
 * Tablet & Desktop RTL right-side navigation rail.
 * Keeps the product feeling like a native app (like Telegram Desktop / X) instead of a classic website.
 */
export function DesktopSidebar() {
  const { theme, toggleTheme } = useThemeStore()

  return (
    <aside
      aria-label="ناوبری دسکتاپ"
      className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between border-l border-border bg-surface p-4 md:flex"
    >
      <div className="flex flex-col gap-6">
        <div className="px-2 pt-1">
          <HamGapLogo size={46} showWordmark />
        </div>

        <nav className="flex flex-col gap-1.5">
          {[...NAV_ITEMS].reverse().map((item) => {
            const Icon = item.icon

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

                    {item.badgeCount && item.badgeCount > 0 ? (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
                        {toPersianDigits(item.badgeCount)}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <Button
        variant="outline"
        onClick={toggleTheme}
        className="w-full justify-between bg-surface-elevated/70 px-3.5 text-xs"
      >
        <span>{theme === 'dark' ? 'حالت روز (روشن)' : 'حالت شب (تیره)'}</span>
        {theme === 'dark' ? (
          <Sun className="h-4 w-4 text-highlight" />
        ) : (
          <Moon className="h-4 w-4 text-primary" />
        )}
      </Button>
    </aside>
  )
}
