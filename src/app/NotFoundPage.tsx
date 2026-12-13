import { Compass } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm space-y-4 p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-lg font-black tabular-nums text-primary">
          ۴۰۴
        </div>
        <div className="space-y-1.5">
          <h1 className="text-base font-extrabold text-text-primary">صفحه مورد نظر پیدا نشد</h1>
          <p className="text-xs leading-relaxed text-text-secondary">
            نشانی که باز کرده‌اید در هم‌گپ وجود ندارد. می‌توانید به بخش کاوش یا حساب کاربری برگردید.
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <Button
            type="button"
            variant="primary"
            className="w-full"
            onClick={() => navigate('/explore')}
          >
            <Compass className="h-4 w-4" />
            <span>رفتن به کاوش</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => navigate('/profile')}
          >
            بازگشت به حساب کاربری
          </Button>
        </div>
      </Card>
    </div>
  )
}
