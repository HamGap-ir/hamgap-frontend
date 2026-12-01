import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from '@/components/layout/BottomNav'
import { DesktopSidebar } from '@/components/layout/DesktopSidebar'
import { MobileHeader } from '@/components/layout/MobileHeader'

/**
 * Adaptive App Shell:
 * - Mobile (< 768px): unified sticky MobileHeader + single column + fixed BottomNav
 * - Tablet / Desktop (>= 768px): RTL right-side DesktopSidebar + centered app viewport
 */
export function AppShell() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-dvh w-full overflow-x-hidden bg-bg text-text-primary">
      <DesktopSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />

        <main className="flex-1 overflow-y-auto">
          <div
            key={pathname}
            className="animate-page-enter mx-auto w-full max-w-lg px-3 py-4 pb-28 sm:px-4 md:max-w-xl md:py-6 md:pb-8"
          >
            <Outlet />
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  )
}
