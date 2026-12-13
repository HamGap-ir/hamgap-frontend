import { AlertTriangle, RotateCcw } from 'lucide-react'
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function RouteErrorPage() {
  const error = useRouteError()
  const navigate = useNavigate()

  let title = 'خطایی رخ داد'
  let description = 'متأسفانه در بارگذاری این بخش مشکلی پیش آمد. لطفاً دوباره تلاش کنید.'

  if (isRouteErrorResponse(error) && error.status === 404) {
    title = 'صفحه پیدا نشد'
    description = 'نشانی مورد نظر وجود ندارد یا ممکن است جابه‌جا شده باشد.'
  }

  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm space-y-4 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-base font-extrabold text-text-primary">{title}</h1>
          <p className="text-xs leading-relaxed text-text-secondary">{description}</p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <Button
            type="button"
            variant="primary"
            className="w-full"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="h-4 w-4" />
            <span>تلاش مجدد</span>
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
