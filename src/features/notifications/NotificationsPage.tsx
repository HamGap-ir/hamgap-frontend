import { Bell } from 'lucide-react'

export function NotificationsPage() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-lg font-extrabold text-text-primary">اعلان‌ها</h1>
        <p className="text-xs text-text-secondary">
          پسندها، هدایا و شروع گفتگوهای جدید اینجا نمایش داده می‌شوند.
        </p>
      </header>

      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Bell className="h-6 w-6" />
        </span>
        <p className="text-sm font-bold text-text-primary">صفحه اعلان‌ها (قدم بعدی)</p>
        <p className="text-xs text-text-muted">
          این بخش در گام بعدی مطابق وایرفریم کارت‌های اعلان پیاده‌سازی می‌شود.
        </p>
      </div>
    </div>
  )
}
