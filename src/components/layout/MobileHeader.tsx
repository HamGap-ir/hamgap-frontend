import { Plus } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { GemIcon } from '@/components/icons/GemIcon'
import { ThemeToggleButton } from '@/components/ui/theme-toggle'
import { NAV_ITEMS } from '@/lib/navigation'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

/**
 * Unified mobile-only top bar shared across all 5 primary tabs:
 * Logo (right) • Root tab title (center) • Gem pill + Light/Dark toggle (left)
 */
export function MobileHeader() {
  const { pathname } = useLocation()
  const { gemsCount, setGemDrawerOpen } = useProfileStore()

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
            aria-label="کیف پول گوهر"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface ps-2.5 pe-1 text-xs font-extrabold leading-none tabular-nums text-text-primary shadow-2xs transition-colors hover:border-primary/40 active:scale-95"
          >
            <GemIcon size={15} className="shrink-0" />
            <span>{toPersianDigits(gemsCount)}</span>
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-text-on-brand">
              <Plus className="h-3 w-3" strokeWidth={2.8} />
            </span>
          </button>

          <ThemeToggleButton variant="icon" />
        </div>
      </div>
    </header>
  )
}
