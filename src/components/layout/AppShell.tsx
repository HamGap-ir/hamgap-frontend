import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from '@/components/layout/BottomNav'
import { DesktopSidebar } from '@/components/layout/DesktopSidebar'
import { MobileHeader } from '@/components/layout/MobileHeader'
import { OfflineBanner } from '@/components/ui/offline-banner'
import { GemDrawer } from '@/features/gems/GemDrawer'
import { cn } from '@/lib/cn'
import { NAV_ITEMS } from '@/lib/navigation'

/**
 * Adaptive App Shell:
 * - Mobile (< 768px): unified sticky MobileHeader + single column + fixed BottomNav
 * - Tablet / Desktop (>= 768px): RTL right-side DesktopSidebar + centered app viewport
 */
export function AppShell() {
  const { pathname } = useLocation()
  const isChatRoom = /^\/chats\/[^/]+$/.test(pathname)
  const hideMobileHeader =
    /^\/chats\/.+/.test(pathname) ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/account')
  const isRootTab = NAV_ITEMS.some((item) => item.path === pathname)

  return (
    <div
      className={
        isChatRoom
          ? 'flex h-dvh w-full overflow-hidden bg-bg text-text-primary'
          : 'flex min-h-dvh w-full overflow-x-clip bg-bg text-text-primary md:h-dvh md:overflow-hidden'
      }
    >
      <DesktopSidebar />

      <div className="flex min-w-0 flex-1 flex-col md:min-h-0">
        <OfflineBanner />
        {!hideMobileHeader && <MobileHeader />}

        {isChatRoom ? (
          <main className="fixed inset-0 z-30 flex flex-col overflow-hidden bg-bg md:static md:h-dvh md:flex-1">
            <div
              key={pathname}
              className="mx-auto flex h-full min-h-0 w-full max-w-2xl flex-col md:border-x md:border-border/60"
            >
              <Outlet />
            </div>
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto">
            <div
              key={pathname}
              className={cn(
                'animate-page-enter mx-auto w-full max-w-lg px-3 py-4 sm:px-4 md:max-w-xl md:py-6 md:pb-8',
                isRootTab ? 'pb-28' : 'pb-8',
              )}
            >
              <Outlet />
            </div>
          </main>
        )}
      </div>

      {isRootTab && <BottomNav />}
      <GemDrawer />
    </div>
  )
}
