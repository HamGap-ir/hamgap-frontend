import { useState } from 'react'
import {
  Check,
  Crown,
  Gift,
  Heart,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from 'lucide-react'
import { ShineButton } from '@/components/animations/shine-button'
import { GemIcon } from '@/components/icons/GemIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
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

interface GemBox {
  id: string
  amount: number
  bonus?: number
  priceShort: string
  priceLabel: string
  tag?: string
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

const GEM_BOXES: readonly GemBox[] = [
  {
    id: 'g50',
    amount: 50,
    priceShort: '۹۵ هزار',
    priceLabel: '۹۵,۰۰۰ تومان',
  },
  {
    id: 'g100',
    amount: 100,
    bonus: 15,
    priceShort: '۱۷۵ هزار',
    priceLabel: '۱۷۵,۰۰۰ تومان',
    tag: 'پرفروش',
  },
  {
    id: 'g300',
    amount: 300,
    bonus: 60,
    priceShort: '۴۵۰ هزار',
    priceLabel: '۴۵۰,۰۰۰ تومان',
    tag: 'ویژه',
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

  const selectedPlan = PLANS.find((p) => p.id === selectedPlanId) ?? PLANS[1]
  const selectedGem = GEM_BOXES.find((g) => g.id === selectedGemId) ?? GEM_BOXES[1]

  const handleConfirmPurchase = () => {
    if (!checkout) return
    if (checkout.kind === 'plan') {
      extendSubscription(checkout.plan.days)
    } else {
      addGems(checkout.pack.amount + (checkout.pack.bonus ?? 0))
    }
    setCheckout(null)
  }

  return (
    <div className="flex flex-col gap-5">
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
          ببین چه کسانی تو را پسندیده‌اند!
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
          onClick={() => setCheckout({ kind: 'plan', plan: selectedPlan })}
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
      <div className="flex items-center gap-3 pt-1">
        <div className="h-px flex-1 bg-border" />
        <div className="flex items-center gap-1.5">
          <GemIcon size={18} />
          <h2 className="text-sm font-extrabold text-text-primary">فروشگاه گوهر</h2>
        </div>
        <div className="h-px flex-1 bg-border" />
      </div>

      <section className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2 pt-1 sm:gap-2.5">
          {GEM_BOXES.map((pack) => {
            const isSelected = pack.id === selectedGem.id
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => setSelectedGemId(pack.id)}
                className={cn(
                  'relative flex flex-col items-center justify-between gap-1.5 rounded-2xl border p-2.5 text-center transition-all duration-200 active:scale-[0.97] sm:p-3.5',
                  isSelected
                    ? '-translate-y-0.5 border-accent bg-accent-soft/35 shadow-[0_6px_18px_rgba(217,56,90,0.18)] ring-2 ring-accent/30'
                    : 'border-border bg-surface hover:bg-surface-elevated/50',
                )}
              >
                {pack.tag && (
                  <span className="absolute -top-2.5 rounded-full bg-accent px-2 py-0.5 text-[9px] font-extrabold text-white shadow-xs sm:text-[10px]">
                    {pack.tag}
                  </span>
                )}

                <GemIcon size={28} className="mt-1" />

                <div>
                  <p className="text-sm font-extrabold text-text-primary sm:text-base">
                    {toPersianDigits(pack.amount)}
                  </p>
                  <p className="text-[10px] text-text-muted">گوهر</p>
                </div>

                {pack.bonus ? (
                  <Badge variant="highlight" className="px-1.5 py-0 text-[9px] sm:text-[10px]">
                    {toPersianDigits(pack.bonus)}+ هدیه
                  </Badge>
                ) : (
                  <span className="text-[10px] text-text-muted">استاندارد</span>
                )}

                <span className="text-[11px] font-bold text-primary sm:text-xs">
                  {pack.priceShort} ت
                </span>
              </button>
            )
          })}
        </div>

        <Button
          variant="accent"
          onClick={() => setCheckout({ kind: 'gem', pack: selectedGem })}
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
        title={
          checkout?.kind === 'plan'
            ? `خرید اشتراک ویژه ${checkout.plan.duration}`
            : checkout?.kind === 'gem'
              ? `خرید بسته ${toPersianDigits(checkout.pack.amount)} گوهری`
              : undefined
        }
        description="پیش‌نمایش درگاه پرداخت آزمایشی"
        footer={
          <>
            <Button variant="primary" onClick={handleConfirmPurchase}>
              <Check className="h-4 w-4" />
              <span>تایید و پرداخت آزمایشی</span>
            </Button>
            <Button variant="outline" onClick={() => setCheckout(null)}>
              انصراف
            </Button>
          </>
        }
      >
        {checkout && (
          <div className="flex items-center justify-between rounded-xl bg-surface-elevated p-3 text-xs">
            <span className="text-text-secondary">مبلغ قابل پرداخت</span>
            <span className="text-sm font-extrabold text-primary">
              {checkout.kind === 'plan' ? checkout.plan.priceLabel : checkout.pack.priceLabel}
            </span>
          </div>
        )}
      </Dialog>
    </div>
  )
}
