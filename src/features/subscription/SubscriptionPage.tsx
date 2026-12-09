import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AtSign,
  Check,
  CreditCard,
  Crown,
  Gift,
  Heart,
  SlidersHorizontal,
  Sparkles,
  Star,
  User,
  Zap,
} from 'lucide-react'
import { ShineButton } from '@/components/animations/shine-button'
import { GemIcon } from '@/components/icons/GemIcon'
import { GEM_BOXES, type GemBox } from '@/features/gems/gemPacks'
import { GemPackCarousel } from '@/features/gems/GemPackCarousel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

interface PlanBox {
  id: string
  duration: string
  days: number
  priceShort: string
  priceLabel: string
  perMonth: string
  tag?: string
  discount?: string
}

type CheckoutItem =
  | { kind: 'plan'; plan: PlanBox }
  | { kind: 'gem'; pack: GemBox }

const PLANS: readonly PlanBox[] = [
  {
    id: '1m',
    duration: '۱ ماهه',
    days: 30,
    priceShort: '۲۹۰ هزار',
    priceLabel: '۲۹۰,۰۰۰ تومان',
    perMonth: 'ماهی ۲۹۰ هزار',
  },
  {
    id: '3m',
    duration: '۳ ماهه',
    days: 90,
    priceShort: '۶۹۰ هزار',
    priceLabel: '۶۹۰,۰۰۰ تومان',
    perMonth: 'ماهی ۲۳۰ هزار',
    tag: 'محبوب‌ترین',
    discount: '۲۰٪ تخفیف',
  },
  {
    id: '6m',
    duration: '۶ ماهه',
    days: 180,
    priceShort: '۱,۱۲۰ هزار',
    priceLabel: '۱,۱۲۰,۰۰۰ تومان',
    perMonth: 'ماهی ۱۸۶ هزار',
    discount: '۳۵٪ تخفیف',
  },
  {
    id: '1y',
    duration: '۱ ساله',
    days: 365,
    priceShort: '۱,۷۹۰ هزار',
    priceLabel: '۱,۷۹۰,۰۰۰ تومان',
    perMonth: 'ماهی ۱۴۹ هزار',
    tag: 'به‌صرفه‌ترین',
    discount: '۴۸٪ تخفیف',
  },
] as const

const PERKS = [
  { icon: Heart, text: 'مشاهده افرادی که شما را پسندیده‌اند قبل از مچ شدن' },
  { icon: SlidersHorizontal, text: 'فیلترهای پیشرفته شهر، سن، تحصیلات و تیپ شخصیتی' },
  { icon: Zap, text: 'پسندهای روزانه نامحدود و اولویت نمایش در کاوش' },
  { icon: Sparkles, text: 'نشان طلایی اشتراک ویژه و هدیه به دوستان' },
] as const

export function SubscriptionPage() {
  const { gemsCount, subscriptionDaysLeft, addGems, extendSubscription } = useProfileStore()

  const [selectedPlanId, setSelectedPlanId] = useState('3m')
  const [selectedGemId, setSelectedGemId] = useState('g100')
  const [checkout, setCheckout] = useState<CheckoutItem | null>(null)
  const [giftMode, setGiftMode] = useState<'self' | 'other'>('self')
  const [giftPublicId, setGiftPublicId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'stars'>('card')
  const [toast, setToast] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const { hash } = useLocation()

  useEffect(() => {
    if (hash !== '#gems') return
    const timer = window.setTimeout(() => {
      document.getElementById('gems')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 180)
    return () => window.clearTimeout(timer)
  }, [hash])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }

  const selectedPlan = PLANS.find((p) => p.id === selectedPlanId) ?? PLANS[1]
  const selectedGem = GEM_BOXES.find((g) => g.id === selectedGemId) ?? GEM_BOXES[1]

  const cleanedGiftId = giftPublicId.trim().replace(/^@+/, '').replace(/\s+/g, '')
  const canConfirmCheckout = giftMode === 'self' || cleanedGiftId.length > 0

  const openCheckout = (item: CheckoutItem) => {
    setGiftMode('self')
    setGiftPublicId('')
    setPaymentMethod('card')
    setCheckout(item)
  }

  const handleConfirmPurchase = () => {
    if (!checkout || !canConfirmCheckout) return
    const methodLabel = paymentMethod === 'card' ? 'کارت به کارت' : 'استارز تلگرام'
    if (giftMode === 'other') {
      showToast(
        checkout.kind === 'plan'
          ? `هدیه اشتراک ${checkout.plan.duration} برای @${cleanedGiftId} (${methodLabel}) ثبت شد`
          : `هدیه ${toPersianDigits(checkout.pack.amount)} گوهر برای @${cleanedGiftId} (${methodLabel}) ثبت شد`,
      )
    } else if (checkout.kind === 'plan') {
      extendSubscription(checkout.plan.days)
      showToast(`اشتراک ${checkout.plan.duration} با ${methodLabel} فعال شد`)
    } else {
      addGems(checkout.pack.amount + (checkout.pack.bonus ?? 0))
      showToast(`بسته ${toPersianDigits(checkout.pack.amount)} گوهری اضافه شد`)
    }
    setCheckout(null)
  }

  return (
    <div className="relative flex flex-col gap-5">
      {/* Toast Pill */}
      <Toast message={toast} />
      {/* Status Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-highlight/30 bg-highlight-soft/60 px-2.5 py-1 text-[11px] font-bold text-text-primary">
          <Crown className="h-3.5 w-3.5 text-highlight" />
          <span>{toPersianDigits(subscriptionDaysLeft)} روز اشتراک مانده</span>
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-bold text-text-primary">
          <GemIcon size={14} />
          <span>موجودی: {toPersianDigits(gemsCount)} گوهر</span>
        </span>
      </div>

      {/* Emotional Hero Hook */}
      <Card className="relative overflow-hidden border-highlight/35 bg-gradient-to-b from-highlight-soft/75 via-surface to-surface p-4 text-center">
        <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCD34D] via-[#F4B942] to-[#D97706] text-white shadow-[0_6px_20px_rgba(244,185,66,0.5)]">
          <Crown className="h-6 w-6" />
        </div>
        <h2 className="text-base font-extrabold text-text-primary sm:text-lg">
          با اشتراک ویژه، هیچ محدودیتی نداری!
        </h2>
        <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-text-secondary">
          با اشتراک ویژه هم‌گپ، بدون محدودیت کاوش کن و زودتر به مچ‌های واقعی برس.
        </p>

        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-highlight/35 bg-surface px-3 py-1 text-[11px] font-bold text-highlight shadow-2xs">
          <Gift className="h-3.5 w-3.5" />
          <span>هدیه اولین خرید: {toPersianDigits(25)}+ گوهر رایگان</span>
          <GemIcon size={13} />
        </div>
      </Card>

      {/* 4 Selectable Boxy Plan Cards (2x2 Grid) + Single Unified CTA */}
      <section className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2.5 pt-2 sm:gap-3">
          {PLANS.map((plan) => {
            const isSelected = plan.id === selectedPlan.id
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlanId(plan.id)}
                className={cn(
                  'relative flex flex-col items-center justify-between rounded-2xl border p-3 text-center transition-all duration-200 active:scale-[0.97] sm:p-4',
                  isSelected
                    ? '-translate-y-0.5 border-highlight bg-highlight-soft/45 shadow-[0_6px_20px_rgba(244,185,66,0.22)] ring-2 ring-highlight/35'
                    : 'border-border bg-surface hover:border-border/80 hover:bg-surface-elevated/50',
                )}
              >
                {plan.tag && (
                  <span
                    className={cn(
                      'absolute -top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs',
                      isSelected ? 'bg-highlight' : 'bg-primary',
                    )}
                  >
                    {plan.tag}
                  </span>
                )}

                <span className="mt-1 text-xs font-extrabold text-text-primary sm:text-sm">
                  {plan.duration}
                </span>

                <div className="my-2">
                  <p className="text-sm font-extrabold text-primary sm:text-base">
                    {plan.priceShort}
                  </p>
                  <p className="text-[10px] text-text-muted">تومان</p>
                </div>

                {plan.discount ? (
                  <Badge variant="accent" className="px-2 py-0 text-[10px]">
                    {plan.discount}
                  </Badge>
                ) : (
                  <span className="text-[10px] text-text-muted">{plan.perMonth}</span>
                )}
              </button>
            )
          })}
        </div>

        <ShineButton
          variant="primary"
          onClick={() => openCheckout({ kind: 'plan', plan: selectedPlan })}
          className="h-12 w-full rounded-2xl text-xs font-extrabold shadow-sm sm:text-sm"
        >
          {`فعالسازی اشتراک ${selectedPlan.duration} — ${selectedPlan.priceLabel}`}
        </ShineButton>

        <p className="text-center text-[11px] text-text-muted">
          فعالسازی آنی • پرداخت امن • بدون تمدید خودکار
        </p>
      </section>

      {/* Benefits */}
      <Card className="flex flex-col gap-2.5 p-3.5 sm:p-4">
        <h3 className="text-xs font-extrabold text-text-primary sm:text-sm">
          امکانات اشتراک ویژه هم‌گپ
        </h3>
        <ul className="space-y-2">
          {PERKS.map((perk) => {
            const Icon = perk.icon
            return (
              <li key={perk.text} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                  <Icon className="h-3 w-3" />
                </span>
                <span className="text-[11px] leading-relaxed text-text-secondary sm:text-xs">
                  {perk.text}
                </span>
              </li>
            )
          })}
        </ul>
      </Card>

      {/* Divider + Boxy Gem Store */}
      <div id="gems" className="flex scroll-mt-16 items-center gap-3 pt-1">
        <div className="h-px flex-1 bg-border" />
        <div className="flex items-center gap-1.5">
          <GemIcon size={18} />
          <h2 className="text-sm font-extrabold text-text-primary">فروشگاه گوهر</h2>
        </div>
        <div className="h-px flex-1 bg-border" />
      </div>

      <section className="flex flex-col gap-3">
        <GemPackCarousel
          packs={GEM_BOXES}
          selectedId={selectedGem.id}
          onSelect={setSelectedGemId}
        />

        <Button
          variant="accent"
          onClick={() => openCheckout({ kind: 'gem', pack: selectedGem })}
          className="h-11 w-full rounded-2xl text-xs font-extrabold sm:text-sm"
        >
          {`خرید ${toPersianDigits(selectedGem.amount)} گوهر — ${selectedGem.priceLabel}`}
        </Button>
      </section>

      {/* Checkout Preview Dialog */}
      <Dialog
        open={checkout !== null}
        onOpenChange={(open) => {
          if (!open) setCheckout(null)
        }}
        className="max-w-sm"
        title={
          checkout?.kind === 'plan'
            ? `خرید اشتراک ویژه ${checkout.plan.duration}`
            : checkout?.kind === 'gem'
              ? `خرید بسته ${toPersianDigits(checkout.pack.amount)} گوهری`
              : undefined
        }
        description="انتخاب گیرنده و روش پرداخت"
        footer={
          <>
            <Button
              variant="primary"
              disabled={!canConfirmCheckout}
              onClick={handleConfirmPurchase}
            >
              <Check className="h-4 w-4" />
              <span>تایید و ادامه پرداخت</span>
            </Button>
            <Button variant="outline" onClick={() => setCheckout(null)}>
              انصراف
            </Button>
          </>
        }
      >
        {checkout && (
          <div className="flex flex-col gap-3.5">
            {/* Recipient Toggle */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-text-secondary">برای چه کسی؟</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGiftMode('self')}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-colors',
                    giftMode === 'self'
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                  )}
                >
                  <User className="h-3.5 w-3.5" />
                  <span>برای خودم</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGiftMode('other')}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-colors',
                    giftMode === 'other'
                      ? 'border-highlight bg-highlight-soft text-highlight'
                      : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                  )}
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>هدیه به دیگری</span>
                </button>
              </div>

              {giftMode === 'other' && (
                <Input
                  dir="ltr"
                  value={giftPublicId}
                  onChange={(e) => setGiftPublicId(e.target.value)}
                  placeholder="ali_bayat"
                  startAddon={<AtSign className="h-4 w-4 text-primary" />}
                />
              )}
            </div>

            {/* Payment Method */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-text-secondary">روش پرداخت</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition-colors',
                    paymentMethod === 'card'
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                  )}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>کارت به کارت</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('stars')}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition-colors',
                    paymentMethod === 'stars'
                      ? 'border-highlight bg-highlight-soft text-highlight'
                      : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                  )}
                >
                  <Star className="h-3.5 w-3.5" />
                  <span>استارز تلگرام</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-surface-elevated p-3 text-xs">
              <span className="text-text-secondary">مبلغ قابل پرداخت</span>
              <span className="text-sm font-extrabold text-primary">
                {checkout.kind === 'plan' ? checkout.plan.priceLabel : checkout.pack.priceLabel}
              </span>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
