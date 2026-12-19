import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  Camera,
  Check,
  CreditCard,
  Crown,
  Gift,
  Image,
  Infinity as InfinityIcon,
  Mic,
  Star,
  User,
} from 'lucide-react'
import { ShineButton } from '@/components/animations/shine-button'
import { PublicIdInput } from '@/components/PublicIdInput'
import { GemIcon } from '@/components/icons/GemIcon'
import { GEM_BOXES, type GemBox } from '@/features/gems/gemPacks'
import { SUBSCRIPTION_PLANS, type PlanBox } from '@/features/subscription/subscriptionPlans'
import { GemPackCarousel } from '@/features/gems/GemPackCarousel'
import { findPublicUserExact } from '@/features/gems/mockRecipients'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { cn } from '@/lib/cn'
import { DAILY_GEM_LIMIT } from '@/lib/gemEconomy'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

type CheckoutItem =
  | { kind: 'plan'; plan: PlanBox }
  | { kind: 'gem'; pack: GemBox }

// TODO(owner): load plan limits & VIP benefits from backend
const VIP_BENEFITS = [
  {
    icon: BadgeCheck,
    text: 'دریافت تیک طلایی اختصاصی و ظاهر ویژه‌تر در نمایه و کاوش',
  },
  {
    icon: Crown,
    text: `گوهر نامحدود با مصرف منصفانه تا ${toPersianDigits(DAILY_GEM_LIMIT)} گوهر در روز`,
  },
] as const

const PLAN_LIMITS_COMPARISON = [
  {
    icon: Image,
    label: 'ارسال عکس در هر گفتگو',
    free: `${toPersianDigits(1)} عکس`,
    paid: `${toPersianDigits(5)} عکس`,
  },
  {
    icon: Mic,
    label: 'سقف هر پیام صوتی',
    free: `${toPersianDigits(10)} دقیقه`,
    paid: `${toPersianDigits(30)} دقیقه`,
  },
  {
    icon: Camera,
    label: 'تصاویر نمایه',
    free: `${toPersianDigits(2)} تصویر`,
    paid: `${toPersianDigits(6)} تصویر`,
  },
] as const

export function SubscriptionPage() {
  const navigate = useNavigate()
  const subscriptionDaysLeft = useProfileStore((s) => s.subscriptionDaysLeft)

  const [selectedPlanId, setSelectedPlanId] = useState('3m')
  const [selectedGemId, setSelectedGemId] = useState('g100')
  const [checkout, setCheckout] = useState<CheckoutItem | null>(null)
  const [giftMode, setGiftMode] = useState<'self' | 'other'>('self')
  const [giftPublicId, setGiftPublicId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'stars'>('card')

  const { hash } = useLocation()

  useEffect(() => {
    if (hash !== '#gems') return
    const timer = window.setTimeout(() => {
      document.getElementById('gems')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 180)
    return () => window.clearTimeout(timer)
  }, [hash])

  const selectedPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[1]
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
    const params = new URLSearchParams({
      method: paymentMethod,
      kind: checkout.kind === 'plan' ? 'subscription' : 'gems',
      title:
        checkout.kind === 'plan'
          ? `اشتراک ویژه ${checkout.plan.duration}`
          : `بسته ${toPersianDigits(checkout.pack.amount)} گوهر`,
      amount: String(
        checkout.kind === 'plan'
          ? checkout.plan.priceToman
          : checkout.pack.priceToman,
      ),
      stars: String(
        checkout.kind === 'plan'
          ? checkout.plan.starsPrice
          : checkout.pack.starsPrice,
      ),
    })
    if (checkout.kind === 'plan') {
      if (checkout.plan.discount) {
        params.set('discount', checkout.plan.discount)
      }
      if (checkout.plan.originalPriceToman) {
        params.set('originalAmount', String(checkout.plan.originalPriceToman))
      }
    } else if (checkout.pack.bonus) {
      params.set('discount', `+${toPersianDigits(checkout.pack.bonus)} گوهر هدیه`)
    }
    if (giftMode === 'other' && cleanedGiftId) {
      params.set('giftTo', cleanedGiftId)
    }
    setCheckout(null)
    navigate(`/payment/checkout?${params.toString()}`)
  }

  return (
    <div className="relative flex flex-col gap-5">
      {/* Status Pill */}
      <div className="flex items-center justify-start">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-highlight/30 bg-highlight-soft/60 px-2.5 py-1 text-xs font-bold text-text-primary">
          <Crown className="h-3.5 w-3.5 text-highlight" />
          <span>{toPersianDigits(subscriptionDaysLeft)} روز اشتراک مانده</span>
        </span>
      </div>

      {/* Emotional Hero Hook */}
      <Card className="relative overflow-hidden border-highlight/35 bg-gradient-to-b from-highlight-soft/75 via-surface to-surface p-4 text-center">
        <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCD34D] via-[#F4B942] to-[#D97706] text-white shadow-[0_6px_20px_rgba(244,185,66,0.5)]">
          <InfinityIcon className="h-7 w-7" strokeWidth={2.5} />
        </div>
        <h2 className="text-base font-extrabold text-text-primary sm:text-lg">
          فراتر از محدودیت‌های عادی برو!
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-text-secondary">
          تا ۳ برابر فضای بیشتر برای عکس و پیام صوتی، تیک طلایی اختصاصی و شارژ روزانه گوهر برای تجربه‌ای روان و حرفه‌ای در هم‌گپ.
        </p>
      </Card>

      {/* 4 Selectable Boxy Plan Cards (2x2 Grid) + Single Unified CTA */}
      <section className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2.5 pt-2 sm:gap-3">
          {SUBSCRIPTION_PLANS.map((plan) => {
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
                      'absolute -top-2.5 rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white shadow-xs',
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
                  <p className="text-xs text-text-muted">تومان</p>
                </div>

                {plan.discount ? (
                  <Badge variant="accent" className="px-2 py-0 text-[11px]">
                    {plan.discount}
                  </Badge>
                ) : (
                  <span className="text-xs text-text-muted">{plan.perMonth}</span>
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

        <p className="text-center text-xs text-text-muted">
          فعالسازی آنی • پرداخت امن • بدون تمدید خودکار
        </p>
      </section>

      {/* VIP Benefits & Free vs Paid Comparison */}
      <Card className="flex flex-col gap-3.5 p-3.5 sm:p-4">
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-extrabold text-text-primary sm:text-sm">
            مزایای اشتراک ویژه
          </h3>
          <ul className="space-y-2.5">
            {VIP_BENEFITS.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.text} className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-highlight-soft text-highlight">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs leading-snug text-text-secondary">
                    {item.text}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="border-t border-border/70 pt-3">
          <div className="mb-2 grid grid-cols-[1fr_auto_auto] items-center gap-3 px-2 text-xs font-bold text-text-muted">
            <span>مقایسه امکانات</span>
            <span className="w-16 text-center">رایگان</span>
            <span className="w-16 text-center text-highlight">ویژه</span>
          </div>

          <div className="flex flex-col gap-1.5">
            {PLAN_LIMITS_COMPARISON.map((row) => {
              const Icon = row.icon
              return (
                <div
                  key={row.label}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-xl bg-surface-elevated/55 px-2.5 py-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2 font-medium text-text-primary">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">{row.label}</span>
                  </span>
                  <span className="w-16 text-center font-semibold text-text-muted tabular-nums">
                    {row.free}
                  </span>
                  <span className="w-16 rounded-full bg-highlight-soft px-2 py-0.5 text-center font-extrabold text-highlight tabular-nums">
                    {row.paid}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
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
          {`خرید ${toPersianDigits(selectedGem.amount)} گوهر${selectedGem.bonus ? ` (+${toPersianDigits(selectedGem.bonus)} هدیه)` : ''} — ${selectedGem.priceLabel}`}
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
              ? `خرید بسته ${toPersianDigits(checkout.pack.amount)} گوهری${checkout.pack.bonus ? ` (+${toPersianDigits(checkout.pack.bonus)} هدیه)` : ''}`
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
                <PublicIdInput
                  id="subscription-gift-public-id"
                  autoFocus
                  value={giftPublicId}
                  onChange={setGiftPublicId}
                  matchedUser={findPublicUserExact(giftPublicId)}
                  notFound={cleanedGiftId.length >= 3 && !findPublicUserExact(giftPublicId)}
                  placeholder="ali_bayat"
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
