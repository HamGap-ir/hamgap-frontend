import { useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import { AlertTriangle, Clock, RotateCcw, ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toPersianDigits } from '@/lib/persian'

// TODO(owner): restriction duration & reason come from backend
const MOCK_DURATIONS = [
  `${toPersianDigits(24)} ساعت`,
  `${toPersianDigits(7)} روز`,
  `${toPersianDigits(30)} روز`,
] as const

export function AccountRestrictedPage() {
  const navigate = useNavigate()
  const [durationIdx, setDurationIdx] = useState(0)

  const currentDuration = MOCK_DURATIONS[durationIdx] ?? MOCK_DURATIONS[0]

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-5 py-6">
      <HamGapLogo size={48} showWordmark />

      <Card className="w-full max-w-sm space-y-5 p-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-warning/15 text-warning">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-base font-extrabold text-text-primary">
            حساب کاربری شما موقتاً محدود شده است.
          </h1>
          <p className="text-xs leading-relaxed text-text-secondary">
            به‌خاطر گزارش رفتار نامناسب یا نقض قوانین، دسترسی شما به‌صورت موقت محدود شده است.
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-elevated/50 p-3.5 text-start text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">مدت محدودیت فعلی</span>
            <span className="inline-flex items-center gap-1 font-extrabold text-warning">
              <Clock className="h-3.5 w-3.5" />
              <span>{currentDuration}</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">علت ثبت‌شده</span>
            <span className="font-semibold text-text-primary">نقض قوانین گفتگو</span>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-2xl border border-warning/30 bg-warning/10 p-3 text-start text-xs leading-relaxed text-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            در صورت تکرار تخلف پس از پایان این دوره، مدت محدودیت حساب شما بیشتر خواهد شد.
          </span>
        </div>
      </Card>

      {SHOW_DEMO_TOOLS && (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDurationIdx((prev) => (prev + 1) % MOCK_DURATIONS.length)}
            className="text-xs text-text-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>پیش‌نمایش مدت ({currentDuration})</span>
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
