import { useEffect, useRef, useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Gift,
  ImagePlus,
  RefreshCw,
  Star,
  X,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { GemIcon } from '@/components/icons/GemIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Toast } from '@/components/ui/toast'
import { BankCardPreview } from '@/features/payment/BankCardPreview'
import { cn } from '@/lib/cn'
import { compressImageToDataUrl } from '@/lib/imageCompress'
import { formatRial, formatToman, numberToPersianWords, toPersianDigits } from '@/lib/persian'
import { useToast } from '@/lib/useToast'

// TODO(owner): card details, unique payable offset & Stars invoice come from backend
const MOCK_BANK_CARD = {
  cardNumber: '6219861945127890',
  ownerName: 'هم‌گپ (حساب پرداخت)',
  bankName: 'بانک سامان',
}

function formatCountdown(totalSecs: number) {
  const mins = Math.floor(totalSecs / 60)
  const secs = totalSecs % 60
  return `${toPersianDigits(String(mins).padStart(2, '0'))}:${toPersianDigits(String(secs).padStart(2, '0'))}`
}

export function PaymentCheckoutPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { toast, showToast } = useToast(2200)

  const method: 'card' | 'stars' = searchParams.get('method') === 'stars' ? 'stars' : 'card'
  const kind = searchParams.get('kind') === 'gems' ? 'gems' : 'subscription'
  const title =
    searchParams.get('title') ??
    (kind === 'gems' ? 'بسته ۱۰۰ گوهر' : 'اشتراک ویژه ۳ ماهه')
  const parsedAmount = Number(searchParams.get('amount'))
  const baseAmount =
    Number.isFinite(parsedAmount) && parsedAmount > 0
      ? parsedAmount
      : kind === 'gems'
        ? 55000
        : 213000
  const parsedStars = Number(searchParams.get('stars'))
  const starsAmount =
    Number.isFinite(parsedStars) && parsedStars > 0
      ? parsedStars
      : kind === 'gems'
        ? 45
        : 165
  const discountLabel = searchParams.get('discount') ?? ''
  const parsedOriginal = Number(searchParams.get('originalAmount'))
  const originalAmount =
    Number.isFinite(parsedOriginal) && parsedOriginal > baseAmount
      ? parsedOriginal
      : null
  const giftTo = searchParams.get('giftTo') ?? ''

  // TODO(owner): unique payable offset comes from backend payment intent
  const [uniqueOffset, setUniqueOffset] = useState(() => 101 + Math.floor(Math.random() * 888))
  const [secondsLeft, setSecondsLeft] = useState(10 * 60)
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null)
  const [receiptName, setReceiptName] = useState<string>('')
  const [isUploadingReceipt, setIsUploadingReceipt] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [amountCopied, setAmountCopied] = useState(false)

  const isExpired = method === 'card' && secondsLeft === 0

  const handleRenewOrder = () => {
    setUniqueOffset(101 + Math.floor(Math.random() * 888))
    setSecondsLeft(10 * 60)
    showToast('مهلت و مبلغ تایید جدید صادر شد')
  }

  const fileInputRef = useRef<HTMLInputElement>(null)
  const submitTimerRef = useRef<number | null>(null)
  const amountCopyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (method !== 'card') return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(id)
  }, [method])

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current)
      if (amountCopyTimerRef.current) window.clearTimeout(amountCopyTimerRef.current)
    }
  }, [])

  const exactPayableAmount = baseAmount + uniqueOffset

  const goToResult = (status: 'success' | 'failed') => {
    const refCode = `HG-${String(100000 + uniqueOffset * 97).slice(0, 6)}`
    const params = new URLSearchParams({
      status,
      kind,
      method,
      ref: refCode,
      title,
      amount: String(method === 'card' ? exactPayableAmount : baseAmount),
      stars: String(starsAmount),
    })
    navigate(`/payment/result?${params.toString()}`)
  }

  const handleConfirmPayment = () => {
    if (isChecking) return
    setIsChecking(true)
    submitTimerRef.current = window.setTimeout(() => {
      setIsChecking(false)
      goToResult('success')
    }, 900)
  }

  return (
    <div className="flex flex-col gap-4 pb-8">
      {/* Top Bar */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="بازگشت"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 justify-self-start rounded-full px-2 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary active:scale-95"
        >
          <ArrowRight className="h-5 w-5 text-text-primary" />
          <span>بازگشت</span>
        </button>

        <h1 className="justify-self-center whitespace-nowrap text-center text-sm font-extrabold text-text-primary">
          {method === 'card' ? 'پرداخت کارت‌به‌کارت' : 'پرداخت با استارز تلگرام'}
        </h1>

        <span aria-hidden="true" />
      </div>

      {/* Order Summary */}
      <Card className="flex items-center justify-between gap-3 p-3.5 sm:p-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              kind === 'gems' ? 'bg-highlight-soft' : 'bg-highlight-soft text-highlight',
            )}
          >
            {kind === 'gems' ? (
              <GemIcon size={20} />
            ) : (
              <Crown className="h-5 w-5 text-highlight" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="truncate text-xs font-extrabold text-text-primary sm:text-sm">
                {title}
              </p>
              {discountLabel && (
                <Badge variant="accent" className="px-2 py-0.5 text-[11px] font-bold">
                  {discountLabel}
                </Badge>
              )}
            </div>
            {giftTo ? (
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                <Gift className="h-3.5 w-3.5" />
                <span>
                  هدیه به <span dir="ltr">@{giftTo}</span>
                </span>
              </p>
            ) : originalAmount ? (
              <p className="mt-0.5 text-xs text-success font-semibold">
                با اعمال تخفیف ویژه
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-text-muted">فعال‌سازی آنی روی حساب</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-0.5">
          {method === 'card' && originalAmount && (
            <span className="text-xs text-text-muted line-through">
              {formatToman(originalAmount)}
            </span>
          )}
          <span className="text-xs font-extrabold text-text-primary sm:text-sm">
            {method === 'card'
              ? formatToman(baseAmount)
              : `${toPersianDigits(starsAmount)} استارز`}
          </span>
        </div>
      </Card>

      {method === 'card' ? (
        <>
          {/* Bank Card */}
          <BankCardPreview
            cardNumber={MOCK_BANK_CARD.cardNumber}
            ownerName={MOCK_BANK_CARD.ownerName}
            bankName={MOCK_BANK_CARD.bankName}
            onCopy={() => {
              void navigator.clipboard?.writeText(MOCK_BANK_CARD.cardNumber)
            }}
          />

          {/* Exact Payable Amount + Countdown */}
          <Card className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-text-secondary">
                مبلغ دقیق برای واریز
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums',
                  isExpired
                    ? 'bg-danger/10 text-danger'
                    : 'bg-surface-elevated text-text-primary',
                )}
              >
                <Clock
                  className={cn('h-3.5 w-3.5', isExpired ? 'text-danger' : 'text-primary')}
                />
                <span>{isExpired ? 'مهلت تمام شد' : `مهلت: ${formatCountdown(secondsLeft)}`}</span>
              </span>
            </div>

            <div
              className={cn(
                'flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 transition-opacity',
                isExpired
                  ? 'border-border bg-surface-elevated/40 opacity-55'
                  : 'border-primary/25 bg-primary-soft/25',
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="text-base font-black tabular-nums text-primary sm:text-lg">
                  {formatRial(exactPayableAmount)}
                </p>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-text-secondary">
                  {numberToPersianWords(exactPayableAmount)} تومان
                </p>
              </div>

              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={isExpired}
                onClick={() => {
                  void navigator.clipboard?.writeText(String(exactPayableAmount * 10))
                  setAmountCopied(true)
                  if (amountCopyTimerRef.current) {
                    window.clearTimeout(amountCopyTimerRef.current)
                  }
                  amountCopyTimerRef.current = window.setTimeout(
                    () => setAmountCopied(false),
                    1800,
                  )
                }}
                className={cn(
                  'h-9 shrink-0 rounded-full px-3 text-xs disabled:cursor-not-allowed',
                  amountCopied &&
                    'bg-primary-soft text-primary ring-1 ring-primary/35 hover:bg-primary-soft',
                )}
              >
                {amountCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>کپی مبلغ</span>
                  </>
                )}
              </Button>
            </div>

            {isExpired ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-danger/45 bg-danger/10 p-3.5 text-center">
                <div className="flex items-center gap-2 text-danger">
                  <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
                  <p className="text-xs font-extrabold sm:text-sm">
                    مهلت پرداخت این مبلغ به پایان رسید.
                  </p>
                </div>
                <p className="text-xs leading-relaxed text-text-secondary">
                  برای تایید خودکار واریز، مهلت را تمدید کنید و مبلغ جدید را واریز نمایید.
                </p>
                <Button
                  type="button"
                  variant="accent"
                  size="sm"
                  onClick={handleRenewOrder}
                  className="h-10 w-full rounded-xl text-xs font-extrabold"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>تمدید مهلت و دریافت مبلغ جدید</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-xl border border-warning/35 bg-warning/10 px-3 py-2.5 text-xs leading-relaxed text-text-primary">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                <span>
                  لطفاً <strong>دقیقاً همین مبلغ</strong> را واریز کنید.
                </span>
              </div>
            )}
          </Card>

          {/* Optional Receipt Upload */}
          <Card className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-text-primary sm:text-sm">
                ارسال تصویر فیش واریزی
              </span>
              <span className="text-xs text-text-muted">اختیاری</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file || !file.type.startsWith('image/')) return
                setReceiptName(file.name)
                setIsUploadingReceipt(true)
                const minDelay = new Promise<void>((resolve) => {
                  window.setTimeout(resolve, 350)
                })
                void Promise.all([compressImageToDataUrl(file, 1080, 0.8), minDelay])
                  .then(([url]) => {
                    if (url) setReceiptUrl(url)
                  })
                  .finally(() => setIsUploadingReceipt(false))
              }}
            />

            {isUploadingReceipt ? (
              <div
                aria-live="polite"
                className="flex items-center justify-center gap-2.5 rounded-2xl border border-dashed border-primary/40 bg-primary-soft/20 px-4 py-4 text-xs font-bold text-primary"
              >
                <Spinner size="sm" />
                <span>در حال بارگذاری تصویر فیش...</span>
              </div>
            ) : receiptUrl ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-elevated/60 p-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={receiptUrl}
                    alt="تصویر فیش واریزی"
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-text-primary">
                      {receiptName || 'فیش واریزی'}
                    </p>
                    <p className="text-xs text-success">آماده ارسال برای بررسی</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setReceiptUrl(null)
                    setReceiptName('')
                  }}
                  aria-label="حذف تصویر فیش"
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-text-muted transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:text-danger"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-surface-elevated/40 px-4 py-4 text-xs font-bold text-text-secondary transition-colors hover:border-primary/50 hover:bg-primary-soft/20 hover:text-primary"
              >
                <ImagePlus className="h-4 w-4" />
                <span>انتخاب تصویر فیش واریزی</span>
              </button>
            )}
          </Card>

          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={isChecking || isExpired}
            onClick={handleConfirmPayment}
            className="h-12 w-full rounded-2xl text-sm font-extrabold"
          >
            {isChecking ? (
              <span className="inline-flex items-center gap-2">
                <Spinner size="sm" />
                <span>در حال بررسی واریز...</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                <span>واریز کردم</span>
              </span>
            )}
          </Button>

          {SHOW_DEMO_TOOLS && (
            <div className="flex flex-wrap justify-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSecondsLeft(0)}
                className="text-xs text-text-muted"
              >
                شبیه‌سازی پایان مهلت (تست)
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => goToResult('failed')}
                className="text-xs text-text-muted"
              >
                شبیه‌سازی پرداخت ناموفق (تست)
              </Button>
            </div>
          )}
        </>
      ) : (
        <Card className="flex flex-col gap-4 p-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-highlight-soft text-highlight">
            <Star className="h-7 w-7 fill-current" />
          </div>

          <div className="space-y-1">
            <h2 className="text-sm font-extrabold text-text-primary">
              پرداخت آنی با استارز تلگرام
            </h2>
            <p className="text-lg font-black tabular-nums text-highlight">
              {toPersianDigits(starsAmount)} استارز
            </p>
          </div>

          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-elevated/50 p-3.5 text-start text-xs leading-relaxed text-text-secondary">
            <p>۱. با زدن دکمه زیر، پنجره رسمی پرداخت تلگرام باز می‌شود.</p>
            <p>۲. پس از تایید، موجودی یا اشتراک شما بلافاصله فعال خواهد شد.</p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={isChecking}
            onClick={handleConfirmPayment}
            className="h-12 w-full rounded-2xl text-sm font-extrabold"
          >
            {isChecking ? (
              <span className="inline-flex items-center gap-2">
                <Spinner size="sm" />
                <span>در حال اتصال به تلگرام...</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4" />
                <span>پرداخت {toPersianDigits(starsAmount)} استارز</span>
              </span>
            )}
          </Button>
        </Card>
      )}

      <Toast message={toast} />
    </div>
  )
}
