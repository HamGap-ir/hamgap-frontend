import { useEffect, useRef, useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import { Check, Copy, Crown } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorCross } from '@/components/animations/error-cross'
import { SuccessCheck } from '@/components/animations/success-check'
import { GemIcon } from '@/components/icons/GemIcon'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'
import { formatJalali } from '@/lib/jalali'
import { formatToman, toPersianDigits } from '@/lib/persian'

type PreviewState = {
  status: 'success' | 'failed'
  kind: 'subscription' | 'gems'
  method: 'card' | 'stars'
}

export function PaymentResultPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [today] = useState(() => new Date())
  const [refCopied, setRefCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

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
  const defaultStars = kind === 'gems' ? 45 : 165

  const title = searchParams.get('title') ?? defaultTitle
  const parsedAmount = Number(searchParams.get('amount'))
  const amount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : defaultAmount
  const parsedStars = Number(searchParams.get('stars'))
  const starsAmount = Number.isFinite(parsedStars) && parsedStars > 0 ? parsedStars : defaultStars
  const formattedAmount =
    method === 'stars' ? `${toPersianDigits(starsAmount)} استارز` : formatToman(amount)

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
              ? 'پرداخت شما با موفقیت ثبت شد.'
              : isSuccess
                ? 'پرداخت با موفقیت انجام شد.'
                : 'پرداخت ناموفق بود.'}
          </h1>
          <p className="text-xs leading-relaxed text-text-secondary">
            {isCardRequest
              ? kind === 'gems'
                ? 'اطلاعات واریز شما ثبت شد. پس از بررسی و تایید، مقدار گوهرهای خریداری‌شده به کیف پول شما اضافه می‌شود.'
                : 'اطلاعات واریز شما ثبت شد. پس از بررسی و تایید، اشتراک ویژه شما فعال می‌شود.'
              : isSuccess
                ? kind === 'gems'
                  ? 'مقدار گوهرهای خریداری‌شده به موجودی کیف پول شما اضافه شد.'
                  : 'اشتراک شما با موفقیت فعال گردید.'
                : 'در صورت کسر وجه از حساب بانکی، مبلغ حداکثر تا ۷۲ ساعت به‌صورت خودکار بازگردانده می‌شود.'}
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-elevated/50 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-muted">سفارش</span>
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
                setRefCopied(true)
                if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
                copyTimerRef.current = window.setTimeout(() => setRefCopied(false), 1800)
              }}
              aria-label="کپی کد پیگیری"
              className={cn(
                'inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-xs font-bold transition-colors',
                refCopied
                  ? 'bg-primary-soft text-success'
                  : 'bg-surface text-primary hover:bg-primary-soft',
              )}
            >
              <span dir="ltr">{refCode}</span>
              {refCopied ? (
                <Check className="h-3 w-3 text-success" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <Button
            type="button"
            variant="primary"
            className="w-full"
            onClick={() => navigate('/profile')}
          >
            بازگشت به حساب کاربری
          </Button>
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
    </div>
  )
}
