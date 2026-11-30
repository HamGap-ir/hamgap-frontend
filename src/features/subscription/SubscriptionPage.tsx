import { Gem } from 'lucide-react'

export function SubscriptionPage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="hidden md:block">
        <h1 className="text-lg font-extrabold text-text-primary">اشتراک و گوهرها</h1>
        <p className="text-xs text-text-secondary">
          ارتقای حساب کاربری و امکانات ویژه هم‌گپ.
        </p>
      </header>

      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-highlight-soft text-highlight">
          <Gem className="h-6 w-6" />
        </span>
        <p className="text-sm font-bold text-text-primary">بخش اشتراک ویژه</p>
        <p className="text-xs text-text-muted">
          کارت‌های اشتراک و خرید گوهر در گام‌های بعدی طراحی و اضافه می‌شوند.
        </p>
      </div>
    </div>
  )
}
