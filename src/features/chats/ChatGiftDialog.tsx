import { useState } from 'react'
import { CreditCard, Crown, Gift, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { GemIcon } from '@/components/icons/GemIcon'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/input'
import type { ChatGift } from '@/features/chats/types'
import { SUBSCRIPTION_PLANS } from '@/features/subscription/subscriptionPlans'
import { cn } from '@/lib/cn'
import { toLatinDigits, toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

const MIN_GIFT_GEMS = 10
const QUICK_GEMS = [10, 25, 50] as const

interface ChatGiftDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  peerName: string
  onSendGift: (gift: ChatGift) => void
}

export function ChatGiftDialog({
  open,
  onOpenChange,
  peerName,
  onSendGift,
}: ChatGiftDialogProps) {
  const navigate = useNavigate()
  const gemsCount = useProfileStore((s) => s.gemsCount)
  const addGems = useProfileStore((s) => s.addGems)

  const [tab, setTab] = useState<'gems' | 'subscription'>('gems')
  const [gemAmountInput, setGemAmountInput] = useState('10')
  const [selectedPlanId, setSelectedPlanId] = useState('1m')
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'stars'>('card')
  const [note, setNote] = useState('')

  const resetForm = () => {
    setGemAmountInput('10')
    setSelectedPlanId('1m')
    setPaymentMethod('card')
    setNote('')
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) resetForm()
    onOpenChange(nextOpen)
  }

  const parsedAmount = Number.parseInt(gemAmountInput, 10)
  const validAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0

  const insufficientGems = validAmount >= MIN_GIFT_GEMS && validAmount > gemsCount
  let gemError: string | undefined
  if (gemAmountInput.trim() !== '' && validAmount < MIN_GIFT_GEMS) {
    gemError = `حداقل مقدار ارسال ${toPersianDigits(MIN_GIFT_GEMS)} گوهر است.`
  }

  const canSubmitGems = validAmount >= MIN_GIFT_GEMS && validAmount <= gemsCount
  const selectedPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ?? SUBSCRIPTION_PLANS[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (tab === 'gems') {
      if (!canSubmitGems) return
      addGems(-validAmount)
      onSendGift({
        kind: 'gems',
        title: `هدیه ${toPersianDigits(validAmount)} گوهر`,
        subtitle: `هدیه ویژه برای ${peerName}`,
        note: note.trim() || undefined,
        giftStatus: 'pending',
      })
      handleOpenChange(false)
      return
    }

    onSendGift({
      kind: 'subscription',
      title: `هدیه اشتراک ویژه ${selectedPlan.duration}`,
      subtitle: `هدیه اشتراک برای ${peerName}`,
      note: note.trim() || undefined,
      giftStatus: 'pending',
    })
    handleOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      className="max-w-sm"
      title={`ارسال هدیه به ${peerName}`}
      description="می‌توانی از موجودی‌ات گوهر بفرستی یا اشتراک ویژه هدیه بدهی."
    >
      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3.5">
        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-border bg-surface-elevated/50 p-1">
          <button
            type="button"
            onClick={() => setTab('gems')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-colors',
              tab === 'gems'
                ? 'bg-surface text-primary shadow-2xs'
                : 'text-text-secondary hover:text-text-primary',
            )}
          >
            <GemIcon size={14} />
            <span>هدیه گوهر</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('subscription')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-colors',
              tab === 'subscription'
                ? 'bg-surface text-highlight shadow-2xs'
                : 'text-text-secondary hover:text-text-primary',
            )}
          >
            <Crown className="h-3.5 w-3.5" />
            <span>هدیه اشتراک</span>
          </button>
        </div>

        {tab === 'gems' ? (
          <>
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface-elevated/60 px-3 py-2 text-xs">
              <span className="text-text-secondary">موجودی فعلی شما:</span>
              <span className="inline-flex items-center gap-1 font-extrabold text-primary">
                {toPersianDigits(gemsCount)} گوهر
                <GemIcon size={14} />
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-text-secondary">
                تعداد گوهر (حداقل {toPersianDigits(MIN_GIFT_GEMS)})
              </span>
              <div className="grid grid-cols-3 gap-2">
                {QUICK_GEMS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setGemAmountInput(String(amt))}
                    className={cn(
                      'flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-bold transition-colors',
                      validAmount === amt
                        ? 'border-primary bg-primary-soft text-primary'
                        : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                    )}
                  >
                    <span>{toPersianDigits(amt)}</span>
                    <GemIcon size={13} />
                  </button>
                ))}
              </div>

              <Input
                dir="ltr"
                inputMode="numeric"
                value={toPersianDigits(gemAmountInput)}
                onChange={(e) =>
                  setGemAmountInput(toLatinDigits(e.target.value).replace(/[^0-9]/g, ''))
                }
                placeholder={toPersianDigits(MIN_GIFT_GEMS)}
                error={gemError}
                endAddon={<GemIcon size={15} />}
              />

              {insufficientGems && (
                <div className="animate-fade-up flex items-center justify-between gap-2 rounded-xl border border-warning/35 bg-warning/10 px-3 py-2 text-xs">
                  <span className="font-medium text-text-primary">
                    موجودی شما {toPersianDigits(validAmount - gemsCount)} گوهر کم دارد
                  </span>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => {
                      onOpenChange(false)
                      navigate('/subscription#gems')
                    }}
                    className="h-7 shrink-0 rounded-lg bg-highlight-soft px-2.5 text-[11px] font-extrabold text-highlight"
                  >
                    افزایش موجودی گوهر
                  </Button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const selected = plan.id === selectedPlan.id
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={cn(
                      'relative flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors',
                      selected
                        ? 'border-highlight bg-highlight-soft/55 text-text-primary ring-1 ring-highlight/40'
                        : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                    )}
                  >
                    {plan.tag && (
                      <span className="absolute -top-2 rounded-full bg-highlight px-1.5 py-0 text-[9px] font-extrabold text-[#1C1917]">
                        {plan.tag}
                      </span>
                    )}
                    <span className="text-xs font-extrabold">{plan.duration}</span>
                    <span className="mt-0.5 text-[11px] font-bold text-primary">
                      {plan.priceLabel}
                    </span>
                    {plan.discount && (
                      <span className="mt-0.5 text-[9px] font-bold text-accent">
                        {plan.discount}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-colors',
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
                  'flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-colors',
                  paymentMethod === 'stars'
                    ? 'border-highlight bg-highlight-soft text-highlight'
                    : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                )}
              >
                <Star className="h-3.5 w-3.5" />
                <span>استارز تلگرام</span>
              </button>
            </div>
          </>
        )}

        <Field label="پیام همراه هدیه (اختیاری)" htmlFor="chat-gift-note">
          <Input
            id="chat-gift-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={80}
            placeholder="مثلاً امیدوارم خوشت بیاد!"
          />
        </Field>

        <div className="mt-1 flex items-center justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            انصراف
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={tab === 'gems' && !canSubmitGems}
          >
            <Gift className="h-4 w-4" />
            <span>ارسال هدیه</span>
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
