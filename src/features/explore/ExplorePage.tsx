import { Compass } from 'lucide-react'

export function ExplorePage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="hidden md:block">
        <h1 className="text-lg font-extrabold text-text-primary">کاوش</h1>
        <p className="text-xs text-text-secondary">
          پیدا کردن افراد هم‌فکر و هم‌مسیر در هم‌گپ.
        </p>
      </header>

      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Compass className="h-6 w-6" />
        </span>
        <p className="text-sm font-bold text-text-primary">کارت‌های کاوش و مچ</p>
        <p className="text-xs text-text-muted">
          کارت‌های کشف افراد و انیمیشن Match در فاز بعدی اضافه می‌شوند.
        </p>
      </div>
    </div>
  )
}
