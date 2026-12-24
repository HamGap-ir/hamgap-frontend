import { useRef, useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import {
  Check,
  ChevronDown,
  CreditCard,
  Crown,
  Flame,
  Infinity as InfinityIcon,
  RotateCcw,
  Send,
  Sparkles,
  Star,
} from 'lucide-react'
import { PublicIdInput } from '@/components/PublicIdInput'
import { GemIcon } from '@/components/icons/GemIcon'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DailyGemBar } from '@/components/ui/daily-gem-bar'
import { Field, Input } from '@/components/ui/input'
import { GEM_BOXES } from '@/features/gems/gemPacks'
import { GemPackCarousel } from '@/features/gems/GemPackCarousel'
import { findPublicUserExact } from '@/features/gems/mockRecipients'
import { cn } from '@/lib/cn'
import { DAILY_GEM_LIMIT } from '@/lib/gemEconomy'
import { toLatinDigits, toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

const SEND_PRESETS = [10, 25, 50] as const
const MIN_SEND_GEMS = 10

function getHoursUntilMidnight(): number {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  return Math.max(1, Math.ceil((midnight.getTime() - now.getTime()) / 3_600_000))
}

interface GemWalletContentProps {
  mode: 'drawer' | 'page'
  onNavigateSubscription: () => void
  onStartCheckout?: (params: URLSearchParams) => void
  onNotify?: (msg: string) => void
}

export function GemWalletContent({
  mode,
  onNavigateSubscription,
  onStartCheckout,
  onNotify,
}: GemWalletContentProps) {
  const gemsCount = useProfileStore((s) => s.gemsCount)
  const subscriptionDaysLeft = useProfileStore((s) => s.subscriptionDaysLeft)
  const dailyGemsUsed = useProfileStore((s) => s.dailyGemsUsed)
  const [hoursUntilMidnight] = useState(getHoursUntilMidnight)
  const addGems = useProfileStore((s) => s.addGems)
  const toggleMockSubscription = useProfileStore((s) => s.toggleMockSubscription)
  const setDailyGemsUsed = useProfileStore((s) => s.setDailyGemsUsed)
  const buySectionRef = useRef<HTMLFormElement | null>(null)

  const isPremium = subscriptionDaysLeft > 0
  const dailyRemaining = Math.max(0, DAILY_GEM_LIMIT - dailyGemsUsed)

  // Buy state
  const [selectedGemId, setSelectedGemId] = useState<string>('g100')
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'stars'>('card')

  // Collapsible Send state
  const [sendOpen, setSendOpen] = useState(false)
  const [publicId, setPublicId] = useState('')
  const [sendAmountInput, setSendAmountInput] = useState('10')
  const [note, setNote] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)

  const selectedGem = GEM_BOXES.find((g) => g.id === selectedGemId) ?? GEM_BOXES[1]

  const cleanedId = publicId.trim().replace(/^@+/, '').replace(/\s+/g, '')
  const matchedRecipient = findPublicUserExact(publicId)

  const parsedSend = Number.parseInt(sendAmountInput, 10)
  const validSendAmount = Number.isFinite(parsedSend) && parsedSend > 0 ? parsedSend : 0

  const insufficientSend = validSendAmount >= MIN_SEND_GEMS && validSendAmount > gemsCount
  let sendError: string | undefined
  if (sendAmountInput.trim() !== '' && validSendAmount < MIN_SEND_GEMS) {
    sendError = `حداقل مقدار ارسال ${toPersianDigits(MIN_SEND_GEMS)} گوهر است.`
  }

  const canSend =
    Boolean(matchedRecipient) &&
    validSendAmount >= MIN_SEND_GEMS &&
    validSendAmount <= gemsCount

  const emitFeedback = (msg: string) => {
    if (mode === 'page' && onNotify) {
      onNotify(msg)
    } else {
      setFeedback(msg)
    }
  }

  const handleBuy = (e: React.FormEvent) => {
    e.preventDefault()
    if (onStartCheckout) {
      const params = new URLSearchParams({
        method: paymentMethod,
        kind: 'gems',
        title: `بسته ${toPersianDigits(selectedGem.amount)} گوهر`,
        amount: String(selectedGem.priceToman),
        stars: String(selectedGem.starsPrice),
      })
      if (selectedGem.bonus) {
        params.set('discount', `+${toPersianDigits(selectedGem.bonus)} گوهر هدیه`)
      }
      onStartCheckout(params)
      return
    }
    const totalGems = selectedGem.amount + (selectedGem.bonus ?? 0)
    addGems(totalGems)
    const bonusText = selectedGem.bonus
      ? ` (+${toPersianDigits(selectedGem.bonus)} هدیه)`
      : ''
    emitFeedback(
      `${toPersianDigits(selectedGem.amount)} گوهر${bonusText} با ${paymentMethod === 'card' ? 'کارت به کارت' : 'استارز تلگرام'} به موجودی‌ات اضافه شد!`,
    )
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSend || !matchedRecipient) return
    addGems(-validSendAmount)
    emitFeedback(
      `${toPersianDigits(validSendAmount)} گوهر برای ${matchedRecipient.name} (@${matchedRecipient.publicId}) ارسال شد!`,
    )
    setPublicId('')
    setNote('')
  }

  const buyForm = (
    <form
      ref={buySectionRef}
      id="gem-buy-section"
      onSubmit={handleBuy}
      className="flex flex-col gap-4"
    >
      {/* Preset Packs Horizontal Slider */}
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-text-secondary">
          انتخاب بسته گوهر
        </span>
        <GemPackCarousel
          packs={GEM_BOXES}
          selectedId={selectedGem.id}
          onSelect={setSelectedGemId}
        />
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

      <Button
        type="submit"
        variant="accent"
        className="h-11 w-full rounded-2xl text-xs font-extrabold sm:text-sm"
      >
        <span>
          {`خرید ${toPersianDigits(selectedGem.amount)} گوهر${selectedGem.bonus ? ` (+${toPersianDigits(selectedGem.bonus)} هدیه)` : ''} — ${selectedGem.priceLabel}`}
        </span>
      </Button>
    </form>
  )

  const promoBanner = (
    <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-highlight/35 bg-gradient-to-l from-highlight-soft/80 via-highlight-soft/45 to-surface p-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FCD34D] to-[#D97706] text-white shadow-2xs">
          <Crown className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-text-primary">اشتراک ویژه هم‌گپ</p>
          <p className="mt-0.5 text-xs leading-snug text-text-secondary">
            با خرید اشتراک ویژه، بدون محدودیت گوهر داشته باش!
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant="soft"
        size="sm"
        onClick={onNavigateSubscription}
        className="shrink-0 rounded-xl border border-highlight/30 bg-highlight-soft text-xs font-extrabold text-highlight"
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span>اشتراک</span>
      </Button>
    </div>
  )

  const sendAccordion = (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => setSendOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2.5 text-right transition-colors"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Send className="h-4 w-4 rotate-180" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-text-primary">
              ارسال گوهر به کاربر دیگر
            </p>
            <p className="mt-0.5 text-xs text-text-secondary">
              {isPremium
                ? `ارسال از گوهرهای شما (${toPersianDigits(gemsCount)} گوهر)`
                : 'انتقال از موجودی فعلی با نام کاربری'}
            </p>
          </div>
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-text-muted transition-transform duration-200',
            sendOpen && 'rotate-180 text-primary',
          )}
        />
      </button>

      {sendOpen && (
        <form
          onSubmit={handleSend}
          className="animate-fade-up mt-3.5 flex flex-col gap-3.5 border-t border-border/70 pt-3.5 [animation-duration:160ms]"
        >
          <PublicIdInput
            id={`send-id-${mode}`}
            autoFocus
            label="نام کاربری عمومی (Public ID)"
            value={publicId}
            onChange={setPublicId}
            matchedUser={matchedRecipient}
            notFound={cleanedId.length >= 3 && !matchedRecipient}
            placeholder="amir_mahdi"
          />

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-text-secondary">مقدار ارسال</span>
            <div className="grid grid-cols-3 gap-2">
              {SEND_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSendAmountInput(String(amt))}
                  className={cn(
                    'flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-bold transition-colors',
                    validSendAmount === amt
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
              value={toPersianDigits(sendAmountInput)}
              onChange={(e) =>
                setSendAmountInput(toLatinDigits(e.target.value).replace(/[^0-9]/g, ''))
              }
              placeholder={toPersianDigits(MIN_SEND_GEMS)}
              error={sendError}
              endAddon={<GemIcon size={15} />}
            />

            {insufficientSend && (
              <div className="animate-fade-up flex items-center justify-between gap-2 rounded-xl border border-warning/35 bg-warning/10 px-3 py-2 text-xs">
                <span className="font-medium text-text-primary">
                  موجودی شما {toPersianDigits(validSendAmount - gemsCount)} گوهر کم دارد
                </span>
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => {
                    const shortfall = validSendAmount - gemsCount
                    const targetPack =
                      GEM_BOXES.find((p) => p.amount + (p.bonus ?? 0) >= shortfall) ??
                      GEM_BOXES[GEM_BOXES.length - 1]
                    setSelectedGemId(targetPack.id)
                    setSendOpen(false)
                    buySectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'nearest',
                    })
                  }}
                  className="h-7 shrink-0 rounded-lg bg-highlight-soft px-2.5 text-xs font-extrabold text-highlight"
                >
                  افزایش موجودی گوهر
                </Button>
              </div>
            )}
          </div>

          <Field label="یادداشت کوتاه (اختیاری)" htmlFor={`send-note-${mode}`}>
            <Input
              id={`send-note-${mode}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={80}
              placeholder="یه هدیه از طرف من..."
            />
          </Field>

          <Button
            type="submit"
            variant="primary"
            disabled={!canSend}
            className="h-11 w-full rounded-2xl text-xs font-extrabold sm:text-sm"
          >
            <Send className="h-3.5 w-3.5 rotate-180" />
            <span>ارسال گوهر</span>
          </Button>
        </form>
      )}
    </div>
  )

  const balanceSummaryCard = (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface-elevated/55 p-3">
      {isPremium ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-highlight sm:text-sm">
              <InfinityIcon className="h-4.5 w-4.5" strokeWidth={2.5} />
              <span>گوهر ویژه</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-highlight-soft px-2 py-0.5 text-[11px] font-bold tabular-nums text-highlight">
              <Crown className="h-3 w-3" />
              <span>{toPersianDigits(subscriptionDaysLeft)} روز مانده</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-text-primary">گوهرهای شما</p>
              <p className="text-[11px] text-text-muted">
                برای ارسال و هدیه به کاربران دیگر
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-extrabold tabular-nums text-primary">
              {toPersianDigits(gemsCount)}
              <GemIcon size={14} />
            </span>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-text-secondary">موجودی فعلی:</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-extrabold tabular-nums text-primary">
            {toPersianDigits(gemsCount)} گوهر
            <GemIcon size={15} />
          </span>
        </div>
      )}

      <div className="flex flex-col gap-2 border-t border-border/60 pt-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-bold text-text-primary">
            <Flame className="h-3.5 w-3.5 text-highlight" />
            <span>مصرف روزانه</span>
          </span>
          <span
            className={cn(
              'text-xs font-extrabold tabular-nums',
              dailyRemaining === 0 ? 'text-danger' : 'text-text-secondary',
            )}
          >
            {dailyRemaining === 0
              ? 'تکمیل شد'
              : `${toPersianDigits(dailyRemaining)} از ${toPersianDigits(DAILY_GEM_LIMIT)} باقی‌مانده`}
          </span>
        </div>

        <DailyGemBar
          used={dailyGemsUsed}
          limit={DAILY_GEM_LIMIT}
          variant="bar"
          size="md"
        />

        <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
          <span>بازنشانی تا {toPersianDigits(hoursUntilMidnight)} ساعت دیگر</span>
          {dailyGemsUsed > 0 && (
            <span className="shrink-0 tabular-nums">
              {toPersianDigits(dailyGemsUsed)} گوهر مصرف شده
            </span>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-3 pb-2">
      {balanceSummaryCard}

      {mode === 'drawer' && feedback && (
        <div className="animate-fade-up flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-xs font-semibold text-success">
          <Check className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {mode === 'page' ? <Card className="p-4">{buyForm}</Card> : buyForm}

      {!isPremium && promoBanner}

      {mode === 'page' ? (
        <Card className="p-4">{sendAccordion}</Card>
      ) : (
        <div className="rounded-2xl border border-border bg-surface-elevated/40 p-3">
          {sendAccordion}
        </div>
      )}

      {SHOW_DEMO_TOOLS && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border bg-surface-elevated/40 p-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleMockSubscription}
            className="h-8 rounded-xl px-2.5 text-xs"
          >
            <Crown className="h-3.5 w-3.5 text-highlight" />
            <span>{isPremium ? 'حالت رایگان (تست)' : 'حالت ویژه (تست)'}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDailyGemsUsed(dailyGemsUsed + 10)}
            disabled={dailyGemsUsed >= DAILY_GEM_LIMIT}
            className="h-8 rounded-xl px-2.5 text-xs"
          >
            <Flame className="h-3.5 w-3.5 text-warning" />
            <span>+۱۰ مصرف تستی</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDailyGemsUsed(0)}
            disabled={dailyGemsUsed === 0}
            className="h-8 rounded-xl px-2.5 text-xs text-text-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>ریست مصرف</span>
          </Button>
        </div>
      )}
    </div>
  )
}
