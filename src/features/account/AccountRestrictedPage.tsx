import { useState } from 'react'
import { Clock, RotateCcw, ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

// TODO(owner): escalation durations come from backend
const RESTRICTION_TIERS = [
  { step: 1, label: 'مرحله ۱', duration: `${toPersianDigits(24)} ساعت` },
  { step: 2, label: 'مرحله ۲', duration: `${toPersianDigits(7)} روز` },
  { step: 3, label: 'مرحله ۳', duration: `${toPersianDigits(30)} روز` },
] as const

export function AccountRestrictedPage() {
  const navigate = useNavigate()
  const [tierIndex, setTierIndex] = useState(0)

  const currentTier = RESTRICTION_TIERS[tierIndex] ?? RESTRICTION_TIERS[0]

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-5 py-6">
      <HamGapLogo size={48} showWordmark />

      <Card className="w-full max-w-sm space-y-5 p-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-warning/15 text-warning">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-base font-extrabold text-text-primary">
            حساب کاربری شما موقتاً محدود شده است
          </h1>
          <p className="text-xs leading-relaxed text-text-secondary">
            به‌خاطر تکرار تخلف یا گزارش رفتار نامناسب، دسترسی شما به‌صورت موقت محدود شده است. در صورت تکرار مجدد، مدت محدودیت در هر مرحله افزایش پیدا می‌کند.
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-elevated/50 p-3.5 text-start text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">مدت محدودیت فعلی</span>
            <span className="inline-flex items-center gap-1 font-extrabold text-warning">
              <Clock className="h-3.5 w-3.5" />
              <span>{currentTier.duration}</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">سطح محدودیت</span>
            <span className="font-bold text-text-primary">{currentTier.label}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">علت ثبت‌شده</span>
            <span className="font-semibold text-text-primary">نقض قوانین گفتگو</span>
          </div>
        </div>

        {/* Progressive Escalation Strip */}
        <div className="grid grid-cols-3 gap-1.5">
          {RESTRICTION_TIERS.map((tier, idx) => {
            const active = idx === tierIndex
            return (
              <div
                key={tier.step}
                className={cn(
                  'rounded-xl border px-2 py-2 text-center text-xs transition-colors',
                  active
                    ? 'border-warning/50 bg-warning/15 font-extrabold text-warning'
                    : 'border-border bg-surface-elevated/40 text-text-muted',
                )}
              >
                <p className="text-xs">{tier.label}</p>
                <p className="mt-0.5 text-xs">{tier.duration}</p>
              </div>
            )
          })}
        </div>
      </Card>

      {import.meta.env.DEV && (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              setTierIndex((prev) => (prev + 1) % RESTRICTION_TIERS.length)
            }
            className="text-xs text-text-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>پیش‌نمایش: تغییر مرحله ({currentTier.label})</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigate('/profile')}
            className="text-xs text-text-muted"
          >
            بازگشت به حساب کاربری (تست)
          </Button>
        </div>
      )}
    </div>
  )
}
