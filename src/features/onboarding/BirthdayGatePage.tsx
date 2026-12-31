import { useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import { ArrowRight, Cake, Check, Lock, RotateCcw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { WheelDatePicker } from '@/components/ui/wheel-date-picker'
import { jalaliAge, toGregorian, toJalali } from '@/lib/jalali'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

// Default neutral starting point (~20 years ago in Jalali)
const DEFAULT_BIRTHDAY = toGregorian(toJalali(new Date()).jy - 20, 3, 15)

export function BirthdayGatePage() {
  const navigate = useNavigate()
  const isUnderageLocked = useProfileStore((s) => s.isUnderageLocked)
  const setUnderageLocked = useProfileStore((s) => s.setUnderageLocked)
  const resetBirthdayGate = useProfileStore((s) => s.resetBirthdayGate)
  const saveProfile = useProfileStore((s) => s.saveProfile)

  const [today] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState<Date>(DEFAULT_BIRTHDAY)

  const currentJalaliYear = toJalali(today).jy
  const calculatedAge = jalaliAge(selectedDate, today)

  const handleConfirm = () => {
    if (calculatedAge < 18) {
      setUnderageLocked(true)
      return
    }
    saveProfile({ birthDate: selectedDate })
    useProfileStore.setState({ isProfileComplete: false })
    navigate('/profile/edit')
  }

  if (isUnderageLocked) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center px-2 pb-24 md:pb-0">
        <Card className="animate-fade-up flex w-full max-w-sm flex-col items-center gap-4 border-accent/35 p-6 text-center shadow-sm">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Lock className="h-8 w-8" />
          </span>

          <div>
            <h1 className="text-base font-extrabold text-text-primary">
              دسترسی موقتاً محدود شد.
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-text-secondary">
              استفاده از هم‌گپ فقط برای افراد بالای {toPersianDigits(18)} سال مجاز است. حساب شما تا زمان رسیدن به سن قانونی قفل می‌ماند و پس از آن به‌صورت خودکار باز می‌شود.
            </p>
          </div>

          {SHOW_DEMO_TOOLS && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => resetBirthdayGate()}
              className="mt-2 text-xs text-text-muted"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>بازنشانی پیش‌نمایش (تست)</span>
            </Button>
          )}
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-5 py-4">
      <div className="flex w-full items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
        >
          <ArrowRight className="h-5 w-5 text-text-primary" />
          <span>بازگشت</span>
        </button>

        <HamGapLogo size={34} showWordmark />

        <span className="w-14" aria-hidden="true" />
      </div>

      <Card className="flex w-full max-w-md flex-col items-center gap-4 p-4 sm:p-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Cake className="h-6 w-6" />
        </span>

        <div className="text-center">
          <h1 className="text-base font-extrabold text-text-primary sm:text-lg">
            تاریخ تولد خودت رو وارد کن
          </h1>
          <p className="mt-1 text-xs text-text-secondary">
            با کشیدن چرخ‌ها به بالا و پایین، روز، ماه و سال تولدت را تنظیم کن.
          </p>
        </div>

        <WheelDatePicker
          value={selectedDate}
          minYear={currentJalaliYear - 99}
          maxYear={currentJalaliYear - 5}
          onChange={setSelectedDate}
          className="mx-auto"
        />

        <div className="flex w-full items-center justify-between rounded-xl border border-primary/25 bg-primary-soft/45 px-3.5 py-2.5 text-xs">
          <span className="text-text-secondary">سن محاسبه‌شده:</span>
          <span className="font-extrabold text-primary">
            {toPersianDigits(Math.max(0, calculatedAge))} سال
          </span>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={handleConfirm}
          className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-sm"
        >
          <Check className="h-4 w-4" strokeWidth={2.5} />
          <span>تایید و ادامه</span>
        </Button>
      </Card>
    </div>
  )
}
