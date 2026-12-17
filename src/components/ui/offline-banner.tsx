import { useSyncExternalStore } from 'react'
import { WifiOff } from 'lucide-react'

function subscribe(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

function getSnapshot() {
  return typeof navigator !== 'undefined' ? navigator.onLine : true
}

function getServerSnapshot() {
  return true
}

export function OfflineBanner() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  if (isOnline) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-1.5 border-b border-warning/30 bg-warning/15 px-3 py-1.5 text-center text-xs font-bold text-warning"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>اتصال اینترنت قطع شده است — پس از برقراری دوباره تلاش کنید</span>
    </div>
  )
}
