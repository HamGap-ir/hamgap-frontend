import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from '@/components/layout/BottomNav'
import { DesktopSidebar } from '@/components/layout/DesktopSidebar'
import { MobileHeader } from '@/components/layout/MobileHeader'
import { OfflineBanner } from '@/components/ui/offline-banner'
import { GemDrawer } from '@/features/gems/GemDrawer'
import { cn } from '@/lib/cn'
import { NAV_ITEMS } from '@/lib/navigation'
import { useUiStore } from '@/stores/useUiStore'

/**
 * Adaptive App Shell:
 * - Mobile (< 768px): unified sticky MobileHeader + single column + fixed BottomNav
 * - Tablet / Desktop (>= 768px): RTL right-side collapsible DesktopSidebar + centered app viewport
 */
export function AppShell() {
  const { pathname } = useLocation()
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed)

  useEffect(() => {
    document.documentElement.dataset.sidebarCollapsed = sidebarCollapsed
      ? 'true'
      : 'false'
  }, [sidebarCollapsed])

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
              className="mx-auto flex h-full min-h-0 w-full max-w-2xl flex-col md:max-w-3xl md:border-x md:border-border/60 lg:max-w-4xl"
            >
              <Outlet />
            </div>
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto">
            <div
              key={pathname}
              className={cn(
                'animate-page-enter mx-auto w-full max-w-lg px-3 py-4 sm:px-4 md:max-w-2xl md:py-6 md:pb-8',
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
