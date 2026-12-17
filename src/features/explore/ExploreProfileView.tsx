import { useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowRight,
  BrainCircuit,
  Briefcase,
  Cake,
  GraduationCap,
  Heart,
  HeartHandshake,
  HeartPlus,
  Leaf,
  MapPin,
  MoonStar,
  Ruler,
  Scale,
  ShieldAlert,
  Target,
} from 'lucide-react'
import { RippleButton } from '@/components/animations/ripple-button'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { PhotoLightbox } from '@/components/ui/photo-lightbox'
import { PremiumAvatarRing } from '@/components/ui/premium-avatar-ring'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import type { ExploreCandidate } from '@/features/explore/mockExploreUsers'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

interface ExploreProfileViewProps {
  candidate: ExploreCandidate
  isLiked: boolean
  likeCost: number
  onBack: () => void
  onLike: () => void
  onNotify: (msg: string) => void
}

const PERSONALITY_ROWS = [
  { key: 'openness', label: 'گشودگی به تجربه' },
  { key: 'conscientiousness', label: 'وظیفه‌شناسی' },
  { key: 'extraversion', label: 'برون‌گرایی' },
  { key: 'agreeableness', label: 'توافق‌پذیری' },
  { key: 'emotionality', label: 'واکنش‌پذیری هیجانی' },
] as const

const REPORT_REASONS = ['رفتار نامناسب', 'نمایه نامناسب'] as const

export function ExploreProfileView({
  candidate,
  isLiked,
  likeCost,
  onBack,
  onLike,
  onNotify,
}: ExploreProfileViewProps) {
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0])
  const [reportNote, setReportNote] = useState('')
  const [galleryOpen, setGalleryOpen] = useState(false)

  const candidatePhotos =
    candidate.photos && candidate.photos.length > 0
      ? candidate.photos
      : [candidate.gender === 'boy' ? '/avatar-male.jpg' : '/avatar-female.jpg']

  const isBoy = candidate.gender === 'boy'
  const attrs = candidate.attributes

  const attributeList = [
    { label: 'هدف', value: attrs.goal ?? '', icon: Target },
    { label: 'گرایش جنسی', value: attrs.orientation ?? '', icon: HeartHandshake },
    {
      label: 'قد',
      value: attrs.height ? `${toPersianDigits(attrs.height)} سانتی‌متر` : '',
      icon: Ruler,
    },
    {
      label: 'وزن',
      value: attrs.weight ? `${toPersianDigits(attrs.weight)} کیلوگرم` : '',
      icon: Scale,
    },
    { label: 'دین', value: attrs.religion ?? '', icon: MoonStar },
    { label: 'گیاه‌خواری', value: attrs.diet ?? '', icon: Leaf },
    { label: 'تحصیلات', value: attrs.education ?? '', icon: GraduationCap },
    { label: 'حرفه / شغل', value: attrs.job ?? '', icon: Briefcase },
  ].filter((item) => item.value.trim().length > 0)

  const handleReportSubmit = () => {
    setReportOpen(false)
    setReportNote('')
    onNotify('گزارش شما با موفقیت ثبت شد')
  }

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-md flex-col gap-4 pb-6 [animation-duration:180ms]">
      {/* Top Bar */}
      <div className="flex items-center justify-start">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-bold text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary active:scale-95"
        >
          <ArrowRight className="h-5 w-5 text-text-primary" />
          <span>بازگشت</span>
        </button>
      </div>

      {/* Centered Identity Header (VIP Golden Card when subscribed) */}
      {(() => {
        const identityInner = (
          <>
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              aria-label={`مشاهده تصاویر ${candidate.name}`}
              className="rounded-[26px] transition-transform active:scale-95"
            >
              <PremiumAvatarRing
                isPremium={candidate.isPremium}
                isVerified={candidate.isVerified}
                roundedClass="rounded-[26px]"
                innerBgClass={candidate.isPremium ? 'bg-surface' : 'bg-bg'}
                badgeClassName="h-6 w-6 -bottom-1.5 -left-1.5 ring-bg"
              >
                <div
                  className={cn(
                    'flex h-24 w-24 items-center justify-center rounded-3xl text-2xl font-extrabold text-white shadow-md',
                    isBoy
                      ? 'bg-gradient-to-br from-primary to-primary-hover'
                      : 'bg-gradient-to-br from-accent to-accent-hover',
                  )}
                >
                  {candidate.initials}
                </div>
              </PremiumAvatarRing>
            </button>

            <h2 className="text-base font-extrabold text-text-primary sm:text-lg">
              {candidate.name}
            </h2>

            <div className="flex flex-col items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-semibold text-text-primary shadow-2xs">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{candidate.city}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-semibold text-text-primary shadow-2xs">
                <Cake className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span>
                  تاریخ تولد: {candidate.birthDateLabel} ({toPersianDigits(candidate.daysUntilBirthday)} روز مانده به زادروز)
                </span>
              </span>
            </div>
          </>
        )

        if (candidate.isPremium) {
          return (
            <Card className="relative flex flex-col items-center gap-2.5 overflow-hidden border-highlight/45 bg-gradient-to-b from-highlight-soft/40 via-surface to-surface p-5 text-center shadow-[0_8px_24px_rgba(244,185,66,0.16)]">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-l from-transparent via-[#F4B942] to-transparent"
              />
              {identityInner}
            </Card>
          )
        }

        return (
          <div className="flex flex-col items-center gap-2.5 text-center">
            {identityInner}
          </div>
        )
      })()}

      {/* User Attributes Grid */}
      {attributeList.length > 0 && (
        <Card className="p-3.5 sm:p-4">
          <CardHeader>
            <CardTitle>ویژگی‌های کاربر</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            {attributeList.map((attr) => {
              const Icon = attr.icon
              return (
                <div
                  key={attr.label}
                  className="flex min-w-0 items-center gap-2 rounded-xl bg-surface-elevated/70 px-2.5 py-2 sm:py-2.5"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-primary sm:h-4 sm:w-4" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-text-muted">
                      {attr.label}
                    </p>
                    <p className="truncate text-xs font-semibold text-text-primary sm:text-xs">
                      {attr.value}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Personality Profile Card */}
      <Card className="flex flex-col gap-3 p-3.5 sm:p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <BrainCircuit className="h-4 w-4" />
          </span>
          <h3 className="text-xs font-extrabold text-text-primary sm:text-sm">
            نمایه شخصیتی
          </h3>
        </div>

        <div className="flex flex-col gap-2.5">
          {PERSONALITY_ROWS.map((row) => {
            const score = candidate.personality[row.key]
            return (
              <div key={row.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">{row.label}</span>
                  <span className="font-bold tabular-nums text-primary">
                    {toPersianDigits(score)}٪
                  </span>
                </div>
                <Progress value={score} />
              </div>
            )
          })}
        </div>
      </Card>

      {/* Bio Card */}
      <Card className="p-4">
        <h3 className="mb-2 text-center text-xs font-extrabold text-text-primary sm:text-sm">
          درباره من
        </h3>
        <p className="text-xs leading-relaxed text-text-secondary sm:text-[13px]">
          {candidate.bio}
        </p>
      </Card>

      {/* Fixed Bottom-Left Floating Like Button (portaled to body, aligned inside profile column on desktop) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 md:bottom-8 md:pr-64">
            <div className="mx-auto flex w-full max-w-md justify-end px-4">
              <RippleButton
                type="button"
                onClick={onLike}
                rippleColor={
                  isLiked ? 'rgba(255, 255, 255, 0.45)' : 'rgba(217, 56, 90, 0.35)'
                }
                aria-label={isLiked ? 'لغو پسند' : 'ارسال پسند'}
                title={
                  isLiked
                    ? 'کلیک برای لغو پسند و بازگشت گوهر'
                    : `پسندیدن (${toPersianDigits(likeCost)} گوهر)`
                }
                className={cn(
                  'pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-all active:scale-90',
                  isLiked
                    ? 'bg-accent shadow-[0_6px_22px_rgba(217,56,90,0.45)]'
                    : 'bg-primary hover:bg-primary-hover',
                )}
              >
                {isLiked ? (
                  <Heart className="animate-reaction-pop h-6 w-6 fill-current" strokeWidth={2.2} />
                ) : (
                  <HeartPlus className="h-6 w-6" strokeWidth={2.2} />
                )}
              </RippleButton>
            </div>
          </div>,
          document.body,
        )}

      {/* Report Button */}
      <div className="flex justify-center pt-1">
        <Button
          type="button"
          variant="accent"
          size="sm"
          onClick={() => setReportOpen(true)}
          className="rounded-full px-5 text-xs font-extrabold shadow-sm"
        >
          <ShieldAlert className="h-4 w-4" />
          <span>گزارش کردن</span>
        </Button>
      </div>

      {/* Report Dialog */}
      <Dialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        className="max-w-sm"
        title="گزارش کاربر"
        description={`دلیل گزارش ${candidate.name} را انتخاب کنید:`}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setReportOpen(false)}>
              انصراف
            </Button>
            <Button type="button" variant="accent" onClick={handleReportSubmit}>
              ثبت گزارش
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-2.5">
          {REPORT_REASONS.map((reason) => {
            const active = reportReason === reason
            return (
              <button
                key={reason}
                type="button"
                onClick={() => setReportReason(reason)}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-right text-xs font-semibold transition-colors',
                  active
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                )}
              >
                {reason}
              </button>
            )
          })}

          <Textarea
            rows={2}
            maxLength={240}
            showCount
            value={reportNote}
            onChange={(e) => setReportNote(e.target.value)}
            placeholder="توضیحات بیشتر (اختیاری)..."
          />
        </div>
      </Dialog>

      <PhotoLightbox
        open={galleryOpen}
        photos={candidatePhotos}
        title={candidate.name}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  )
}
