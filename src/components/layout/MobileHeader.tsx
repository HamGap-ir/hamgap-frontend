import { Link, useLocation } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { ThemeToggleButton } from '@/components/ui/theme-toggle'
import { NAV_ITEMS } from '@/lib/navigation'

/**
 * Unified mobile-only top bar shared across all 5 primary tabs:
 * Logo (right) • Active tab title (center) • Animated Light/Dark toggle (left)
 */
export function MobileHeader() {
  const { pathname } = useLocation()

  const activeTab = NAV_ITEMS.find((item) => pathname.startsWith(item.path))
  const title = pathname.startsWith('/profile/verify')
    ? 'احراز هویت'
    : (activeTab?.label ?? 'هم‌گپ')

  return (
    <header
      className="sticky top-0 z-30 border-b border-border/70 bg-bg/90 backdrop-blur-md md:hidden"
      style={{ paddingTop: 'var(--safe-top)' }}
    >
      <div className="mx-auto grid h-14 max-w-lg grid-cols-3 items-center px-4">
        <div className="justify-self-start">
          <Link to="/explore" className="inline-flex cursor-pointer items-center">
            <HamGapLogo size={34} showWordmark />
          </Link>
        </div>

        <h1 className="justify-self-center truncate text-sm font-extrabold text-text-primary">
          {title}
        </h1>

        <div className="justify-self-end">
          <ThemeToggleButton variant="icon" />
        </div>
      </div>
    </header>
  )
}
