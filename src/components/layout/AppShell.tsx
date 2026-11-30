import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from '@/components/layout/BottomNav'
import { DesktopSidebar } from '@/components/layout/DesktopSidebar'

/**
 * Adaptive App Shell:
 * - Mobile (< 768px): full-bleed single column + fixed notched BottomNav
 * - Tablet / Desktop (>= 768px): RTL right-side DesktopSidebar + centered app viewport
 */
export function AppShell() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-dvh w-full bg-bg text-text-primary">
      <DesktopSidebar />

      <main className="flex-1 overflow-y-auto">
        <div
          key={pathname}
          className="animate-page-enter mx-auto w-full max-w-lg px-4 py-4 pb-28 md:max-w-xl md:py-6 md:pb-8"
        >
          <Outlet />
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
