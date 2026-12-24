import { useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import { Copy, Crown, RotateCcw } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorCross } from '@/components/animations/error-cross'
import { SuccessCheck } from '@/components/animations/success-check'
import { GemIcon } from '@/components/icons/GemIcon'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Toast } from '@/components/ui/toast'
import { formatJalali } from '@/lib/jalali'
import { formatToman } from '@/lib/persian'
import { useToast } from '@/lib/useToast'

type PreviewState = {
  status: 'success' | 'failed'
  kind: 'subscription' | 'gems'
  method: 'card' | 'stars'
}

export function PaymentResultPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [today] = useState(() => new Date())
  const { toast, showToast } = useToast(2200)

  const initialStatus = searchParams.get('status') === 'failed' ? 'failed' : 'success'
  const initialKind = searchParams.get('kind') === 'gems' ? 'gems' : 'subscription'
  const initialMethod = searchParams.get('method') === 'stars' ? 'stars' : 'card'

  const [devPreview, setDevPreview] = useState<PreviewState | null>(null)

  const status = devPreview?.status ?? initialStatus
  const kind = devPreview?.kind ?? initialKind
  const method = devPreview?.method ?? initialMethod
  const refCode = searchParams.get('ref') ?? 'HG-849201'

  const defaultTitle =
    kind === 'gems' ? 'بسته ۱۰۰ گوهر' : 'اشتراک ویژه ۳ ماهه'
  const defaultAmount = kind === 'gems' ? 55000 : 213000

  const title = searchParams.get('title') ?? defaultTitle
  const parsedAmount = Number(searchParams.get('amount'))
  const amount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : defaultAmount
  const formattedAmount = formatToman(amount)

  const isSuccess = status === 'success'
  const isCardRequest = isSuccess && method === 'card'

  return (
    <div className="flex min-h-[calc(100dvh-10rem)] flex-col items-center justify-center gap-4 py-6">
      <Card className="w-full max-w-sm space-y-5 p-6 text-center">
        {isSuccess ? (
          <SuccessCheck
            key={`${status}-${method}-${kind}`}
            size="lg"
            className="mx-auto"
          />
        ) : (
          <ErrorCross
            key={`${status}-${method}-${kind}`}
            size="lg"
            className="mx-auto"
          />
        )}

        <div className="space-y-1.5">
          <h1 className="text-base font-extrabold text-text-primary">
            {isCardRequest
              ? 'درخواست پرداخت با موفقیت ثبت شد'
              : isSuccess
                ? 'پرداخت با موفقیت انجام شد'
                : 'پرداخت ناموفق بود'}
          </h1>
          <p className="text-xs leading-relaxed text-text-secondary">
            {isCardRequest
              ? kind === 'gems'
                ? 'اطلاعات واریز شما ثبت شد. پس از بررسی و تایید، گوهرهای خریداری‌شده به کیف پول شما اضافه شده و نتیجه اطلاع داده می‌شود.'
                : 'اطلاعات واریز شما ثبت شد. پس از بررسی و تایید، اشتراک ویژه شما فعال شده و نتیجه از طریق اعلان اطلاع داده می‌شود.'
              : isSuccess
                ? kind === 'gems'
                  ? 'گوهرهای خریداری‌شده به موجودی کیف پول شما اضافه شد.'
                  : 'اشتراک ویژه شما هم‌اکنون فعال است.'
                : 'در صورت کسر وجه از حساب بانکی، مبلغ حداکثر تا ۷۲ ساعت به‌صورت خودکار بازگردانده می‌شود.'}
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-elevated/50 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">شرح سفارش</span>
            <span className="inline-flex items-center gap-1.5 font-bold text-text-primary">
              {kind === 'gems' ? (
                <GemIcon size={14} />
              ) : (
                <Crown className="h-3.5 w-3.5 text-highlight" />
              )}
              <span>{title}</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">مبلغ</span>
            <span className="font-bold tabular-nums text-text-primary">
              {formattedAmount}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">تاریخ</span>
            <span className="font-semibold text-text-primary">
              {formatJalali(today)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">کد پیگیری</span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(refCode)
                showToast('کد پیگیری کپی شد')
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-surface px-2 py-0.5 font-mono text-xs font-bold text-primary transition-colors hover:bg-primary-soft"
            >
              <span dir="ltr">{refCode}</span>
              <Copy className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          {isSuccess ? (
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={() => navigate('/profile')}
            >
              بازگشت به حساب کاربری
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="primary"
                className="w-full"
                onClick={() => navigate('/subscription')}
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
            </>
          )}
        </div>
      </Card>

      {SHOW_DEMO_TOOLS && (
        <div className="flex flex-wrap justify-center gap-1.5">
          <Button
            type="button"
            variant={isCardRequest ? 'primary' : 'ghost'}
            size="sm"
            onClick={() =>
              setDevPreview({ status: 'success', kind: 'subscription', method: 'card' })
            }
            className="text-xs"
          >
            درخواست کارت‌به‌کارت
          </Button>
          <Button
            type="button"
            variant={isSuccess && method === 'stars' && kind === 'subscription' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() =>
              setDevPreview({ status: 'success', kind: 'subscription', method: 'stars' })
            }
            className="text-xs"
          >
            موفق آنی (اشتراک)
          </Button>
          <Button
            type="button"
            variant={isSuccess && method === 'stars' && kind === 'gems' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() =>
              setDevPreview({ status: 'success', kind: 'gems', method: 'stars' })
            }
            className="text-xs"
          >
            موفق آنی (گوهر)
          </Button>
          <Button
            type="button"
            variant={!isSuccess ? 'destructive' : 'ghost'}
            size="sm"
            onClick={() =>
              setDevPreview({ status: 'failed', kind: 'subscription', method: 'card' })
            }
            className="text-xs"
          >
            ناموفق
          </Button>
        </div>
      )}

      <Toast message={toast} />
    </div>
  )
}
