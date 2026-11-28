import { useEffect, useState } from 'react'
import { BadgeCheck, Heart, MessageCircle, Moon, ShieldCheck, Sun } from 'lucide-react'
import { HamGapLogo } from '@/components/brand/HamGapLogo'

const SWATCHES = [
  { name: 'فیروزه نیشابور', token: 'Primary', bgClass: 'bg-primary' },
  { name: 'یاقوت انار', token: 'Accent', bgClass: 'bg-accent' },
  { name: 'زعفران طلایی', token: 'Highlight', bgClass: 'bg-highlight' },
  { name: 'پس‌زمینه', token: 'Background', bgClass: 'bg-bg border border-border' },
  { name: 'سطح کارت', token: 'Surface', bgClass: 'bg-surface border border-border' },
] as const

const FONT_WEIGHTS = [
  { weight: 300, label: 'نازک (300)', className: 'font-light' },
  { weight: 400, label: 'معمولی (400)', className: 'font-normal' },
  { weight: 500, label: 'متوسط (500)', className: 'font-medium' },
  { weight: 700, label: 'ضخیم (700)', className: 'font-bold' },
  { weight: 800, label: 'بسیار ضخیم (800)', className: 'font-extrabold' },
] as const

export function App() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-4 py-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <HamGapLogo size={42} showWordmark />

        <button
          type="button"
          onClick={() => setIsDark((prev) => !prev)}
          className="flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text-primary transition hover:bg-surface-elevated active:scale-95"
        >
          {isDark ? (
            <>
              <Sun className="h-4 w-4 text-highlight" />
              <span>حالت روشن</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-primary" />
              <span>حالت شب</span>
            </>
          )}
        </button>
      </header>

      {/* Brand Logo & Favicon Preview */}
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-text-primary">لوگو و آیکون اپ (App Icon & Favicon)</h2>
        <div className="flex items-center justify-around rounded-xl bg-surface-elevated p-4">
          <div className="flex flex-col items-center gap-2">
            <img src="/favicon.svg" alt="HamGap App Icon" className="h-12 w-12 rounded-xl shadow-sm" />
            <span className="text-[11px] text-text-secondary">آیکون اپ (48px)</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <img src="/favicon.svg" alt="HamGap Favicon" className="h-6 w-6 rounded-md shadow-xs" />
            <span className="text-[11px] text-text-secondary">تب مرورگر (24px)</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <HamGapLogo size={48} showWordmark={false} />
            <span className="text-[11px] text-text-secondary">لوگوی هم‌رنگ تم</span>
          </div>
        </div>
      </section>

      {/* Color Swatches */}
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-text-primary">پالت رنگ برند</h2>
        <div className="grid grid-cols-5 gap-2">
          {SWATCHES.map((swatch) => (
            <div key={swatch.token} className="flex flex-col items-center gap-1.5 text-center">
              <div className={`h-11 w-full rounded-xl ${swatch.bgClass}`} />
              <span className="text-[11px] font-medium text-text-primary">{swatch.name}</span>
              <span className="text-[10px] text-text-muted">{swatch.token}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Profile Card */}
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <div className="mb-3 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-lg font-extrabold text-primary">
              س
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-bold text-text-primary">سارا، ۲۵</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-highlight-soft px-2 py-0.5 text-[11px] font-semibold text-highlight">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  تایید شده
                </span>
              </div>
              <p className="text-xs text-text-secondary">تهران • علاقه‌مند به کافه‌گردی و کتاب</p>
            </div>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-2 rounded-xl bg-surface-elevated px-3 py-2 text-xs text-text-secondary">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
          <span>چت این گفتگو با رمزنگاری انتها به انتها (E2EE) محافظت می‌شود.</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-text-on-brand transition hover:bg-primary-hover active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>شروع گفتگو</span>
          </button>

          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98]"
          >
            <Heart className="h-4 w-4" />
            <span>پسندیدن</span>
          </button>
        </div>
      </section>

      {/* Typography Scale */}
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-text-primary">وزن‌های فونت وزیرمتن (Vazirmatn)</h2>
        <div className="flex flex-col gap-2">
          {FONT_WEIGHTS.map((item) => (
            <div
              key={item.weight}
              className="flex items-center justify-between border-b border-border/60 pb-1.5 last:border-none last:pb-0"
            >
              <span className={`text-sm text-text-primary ${item.className}`}>
                سلام هم‌گپ! ۱۲۳۴۵۶۷۸۹۰
              </span>
              <span className="text-xs text-text-muted">{item.label}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

export default App
