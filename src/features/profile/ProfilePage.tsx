import { useEffect, useRef, useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import {
  BadgeCheck,
  BrainCircuit,
  Briefcase,
  Cake,
  Check,
  ChevronLeft,
  Clock,
  Copy,
  Crown,
  Edit3,
  ExternalLink,
  Eye,
  GraduationCap,
  Heart,
  HeartHandshake,
  Leaf,
  MapPin,
  MoonStar,
  Receipt,
  Ruler,
  Scale,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Target,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { BorderBeam } from '@/components/animations/border-beam'
import { GemIcon } from '@/components/icons/GemIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { PhotoLightbox } from '@/components/ui/photo-lightbox'
import { PremiumAvatarRing } from '@/components/ui/premium-avatar-ring'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Toast } from '@/components/ui/toast'
import { DOMAIN_META, type BfiDomain } from '@/features/personality/bfi2xs'
import { toLatinDigits, toPersianDigits } from '@/lib/persian'
import { FULL_TERMS_URL, TERMS_SECTIONS } from '@/lib/terms'
import { useToast } from '@/lib/useToast'
import { useLikesStore } from '@/stores/useLikesStore'
import { useProfileStore } from '@/stores/useProfileStore'

interface ProfileAttribute {
  label: string
  value: string
  icon: typeof Target
}

const MOCK_PROFILE = {
  completionPercent: 25,
  completionRewardGems: 30, // TODO(owner): finalize profile completion reward on backend
  verificationRewardGems: 50,
  personalityRewardGems: 20,
}

export function ProfilePage() {
  const navigate = useNavigate()
  const likesCount = useLikesStore((s) => s.likes.length)
  const [previewVerified, setPreviewVerified] = useState(true)
  const [editingBio, setEditingBio] = useState(false)
  const [bioDraft, setBioDraft] = useState('')
  const [editingPublicId, setEditingPublicId] = useState(false)
  const [publicIdDraft, setPublicIdDraft] = useState('')
  const [publicIdError, setPublicIdError] = useState<string | undefined>()
  const [copiedPublicId, setCopiedPublicId] = useState(false)
  const copyTimerRef = useRef<number | null>(null)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [termsOpen, setTermsOpen] = useState(false)
  const { toast, showToast } = useToast(2200)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyPublicId = () => {
    if (!publicId) return
    void navigator.clipboard?.writeText(`@${publicId}`)
    setCopiedPublicId(true)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopiedPublicId(false), 1800)
  }
  const {
    isProfileComplete,
    gemsCount,
    verificationStatus,
    subscriptionDaysLeft,
    personalityResult,
    fullName,
    publicId,
    photos,
    gender,
    age,
    province,
    city,
    bio,
    attributes,
    saveProfile,
    setGemDrawerOpen,
    toggleProfileComplete,
    resetTermsGate,
  } = useProfileStore(
    useShallow((s) => ({
      isProfileComplete: s.isProfileComplete,
      gemsCount: s.gemsCount,
      verificationStatus: s.verificationStatus,
      subscriptionDaysLeft: s.subscriptionDaysLeft,
      personalityResult: s.personalityResult,
      fullName: s.fullName,
      publicId: s.publicId,
      photos: s.photos,
      gender: s.gender,
      age: s.age,
      province: s.province,
      city: s.city,
      bio: s.bio,
      attributes: s.attributes,
      saveProfile: s.saveProfile,
      setGemDrawerOpen: s.setGemDrawerOpen,
      toggleProfileComplete: s.toggleProfileComplete,
      resetTermsGate: s.resetTermsGate,
    })),
  )

  const attributeList: ProfileAttribute[] = [
    { label: 'هدف', value: attributes.goal, icon: Target },
    { label: 'گرایش جنسی', value: attributes.orientation, icon: HeartHandshake },
    {
      label: 'قد',
      value: attributes.height ? `${toPersianDigits(attributes.height)} سانتی‌متر` : '',
      icon: Ruler,
    },
    {
      label: 'وزن',
      value: attributes.weight ? `${toPersianDigits(attributes.weight)} کیلوگرم` : '',
      icon: Scale,
    },
    { label: 'دین و باور مذهبی', value: attributes.religion, icon: MoonStar },
    { label: 'وضعیت گیاه‌خواری', value: attributes.diet, icon: Leaf },
    { label: 'تحصیلات', value: attributes.education, icon: GraduationCap },
    { label: 'حرفه / شغل', value: attributes.job, icon: Briefcase },
  ].filter((item) => item.value.trim().length > 0)

  const isPremium = subscriptionDaysLeft > 0
  const locationLabel =
    province && city && province !== city ? `${province}، ${city}` : city || province

  return (
    <div className="flex flex-col gap-4">
      <header className="hidden items-center justify-between md:flex">
        <div>
          <h1 className="text-lg font-extrabold text-text-primary">حساب کاربری</h1>
          <p className="text-xs text-text-secondary">مدیریت نمایه و اطلاعات شما در هم‌گپ</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="soft"
            size="icon"
            onClick={() => navigate('/settings')}
            aria-label="تنظیمات"
            className="h-9 w-9 rounded-xl"
          >
            <Settings className="h-4 w-4" />
          </Button>
          {isProfileComplete && (
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/profile/edit')}
              className="group text-xs"
            >
              <Edit3 className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-12" />
              <span>ویرایش نمایه</span>
            </Button>
          )}
        </div>
      </header>

      <Card className="relative p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-3.5">
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              aria-label="مشاهده تصاویر نمایه"
              className="shrink-0 rounded-full transition-transform active:scale-95"
            >
              <PremiumAvatarRing isPremium={isPremium} isVerified={previewVerified}>
                <img
                  src={photos[0] ?? (gender === 'male' ? '/avatar-male.jpg' : '/avatar-female.jpg')}
                  alt={fullName}
                  className={
                    isPremium
                      ? 'h-13 w-13 rounded-full object-cover sm:h-16 sm:w-16'
                      : 'h-13 w-13 rounded-full border-2 border-primary object-cover sm:h-16 sm:w-16'
                  }
                />
              </PremiumAvatarRing>
            </button>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-sm font-extrabold text-text-primary sm:text-base">
                  {fullName}
                </h2>
                {isPremium && (
                  <span className="relative inline-flex items-center gap-1 overflow-hidden rounded-full bg-gradient-to-l from-[#FDE68A] via-[#F4B942] to-[#D97706] px-2 py-0.5 text-xs font-extrabold text-[#1C1917] shadow-[0_2px_10px_rgba(244,185,66,0.35)]">
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                      style={{ animation: 'shine 2.8s ease-in-out infinite' }}
                    />
                    <Crown className="relative h-3 w-3 shrink-0" />
                    <span className="relative">
                     ویژه • {toPersianDigits(subscriptionDaysLeft)} روز مانده
                    </span>
                  </span>
                )}
              </div>

              {isProfileComplete ? (
                <div className="flex flex-col items-start gap-1.5">
                  {age !== null && (
                    <Badge variant="muted" className="px-2 text-[11px]">
                      {toPersianDigits(age)} ساله
                    </Badge>
                  )}
                  {locationLabel && (
                    <div className="flex items-center gap-1 text-xs text-text-secondary sm:text-xs">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="truncate">{locationLabel}</span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-text-muted sm:text-xs">
                  سن و سایر اطلاعات پس از تکمیل نمایه نمایش داده می‌شود
                </p>
              )}
            </div>
          </div>

          {isProfileComplete && (
            <Button
              variant="soft"
              size="icon"
              onClick={() => navigate('/profile/edit')}
              aria-label="ویرایش نمایه"
              className="group h-8 w-8 shrink-0 rounded-lg md:hidden"
            >
              <Edit3 className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-12" />
            </Button>
          )}
        </div>
      </Card>

      {!isProfileComplete ? (
        <Card className="border-primary/30 bg-primary-soft/25">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-text-primary">تکمیل نمایه</span>
              <Badge variant="highlight" className="gap-1 px-2 py-0.5 text-xs">
                <span>{toPersianDigits(MOCK_PROFILE.completionRewardGems)}+</span>
                <GemIcon size={13} />
              </Badge>
            </div>

            <div className="flex items-center gap-2.5">
              <Progress value={MOCK_PROFILE.completionPercent} className="flex-1" />
              <span className="shrink-0 text-xs font-extrabold tabular-nums text-primary">
                {toPersianDigits(MOCK_PROFILE.completionPercent)}٪
              </span>
            </div>

            <p className="text-xs leading-relaxed text-text-secondary">
              {`برای باز شدن بخش کاوش، گفتگو و دریافت ${toPersianDigits(MOCK_PROFILE.completionRewardGems)} گوهر هدیه، ابتدا نمایه‌ات را تکمیل کن.`}
            </p>

            <Button
              variant="primary"
              size="sm"
              className="w-full justify-between"
              onClick={() => navigate('/profile/edit')}
            >
              <span>تکمیل نمایه و شروع</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card className="p-3.5 sm:p-4">
            {editingPublicId ? (
              <div className="flex flex-col gap-2.5">
                <div className="relative flex items-center">
                  <span
                    dir="ltr"
                    className="pointer-events-none absolute start-3 text-xs font-bold text-text-muted"
                  >
                    @
                  </span>
                  <Input
                    dir="ltr"
                    value={publicIdDraft}
                    error={publicIdError}
                    onChange={(e) => {
                      const cleaned = toLatinDigits(e.target.value)
                        .replace(/^@+/, '')
                        .replace(/\s+/g, '')
                      setPublicIdDraft(cleaned)
                      if (publicIdError) setPublicIdError(undefined)
                    }}
                    maxLength={24}
                    autoFocus
                    placeholder="ali_bayat"
                    className="ps-7 text-start font-mono text-xs"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingPublicId(false)
                      setPublicIdError(undefined)
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>انصراف</span>
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const cleaned = toLatinDigits(publicIdDraft)
                        .trim()
                        .replace(/^@+/, '')
                        .replace(/\s+/g, '')
                      if (cleaned !== '' && !/^[a-zA-Z0-9_]{4,24}$/.test(cleaned)) {
                        setPublicIdError('فقط حروف انگلیسی، عدد و _ بین ۴ تا ۲۴ کاراکتر مجاز است.')
                        return
                      }
                      saveProfile({ publicId: cleaned.toLowerCase() })
                      setEditingPublicId(false)
                      showToast(cleaned ? 'شناسه عمومی ذخیره شد' : 'شناسه عمومی حذف شد')
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>ذخیره</span>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (publicId) {
                      handleCopyPublicId()
                    } else {
                      setPublicIdDraft('')
                      setPublicIdError(undefined)
                      setEditingPublicId(true)
                    }
                  }}
                  className="min-w-0 flex-1 text-start"
                >
                  <p
                    className={
                      publicId
                        ? 'truncate text-start text-sm font-extrabold text-text-primary'
                        : 'truncate text-start text-sm font-bold text-text-muted'
                    }
                  >
                    {publicId ? (
                      <span dir="ltr" className="inline-block">
                        @{publicId}
                      </span>
                    ) : (
                      'تنظیم نشده'
                    )}
                  </p>
                  <p className="mt-0.5 text-start text-xs text-text-muted">شناسه عمومی</p>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  {publicId && (
                    <Button
                      type="button"
                      variant="soft"
                      size="icon"
                      aria-label={copiedPublicId ? 'کپی شد' : 'کپی شناسه عمومی'}
                      onClick={handleCopyPublicId}
                      className={
                        copiedPublicId
                          ? 'h-9 w-9 rounded-xl bg-success/15 text-success hover:bg-success/20'
                          : 'h-9 w-9 rounded-xl'
                      }
                    >
                      {copiedPublicId ? (
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="soft"
                    size="icon"
                    aria-label="ویرایش شناسه عمومی"
                    onClick={() => {
                      setPublicIdDraft(publicId)
                      setPublicIdError(undefined)
                      setEditingPublicId(true)
                    }}
                    className="h-9 w-9 rounded-xl"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {!previewVerified &&
            (verificationStatus === 'pending' ? (
              <button
                type="button"
                onClick={() => navigate('/profile/verify')}
                className="w-full text-right transition active:scale-[0.99]"
              >
                <Card className="flex items-center justify-between gap-2.5 border-primary/30 bg-primary-soft/20 p-3 shadow-xs transition hover:bg-primary-soft/35 sm:gap-3 sm:p-4">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary sm:h-10 sm:w-10">
                      <Clock className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-text-primary sm:text-sm">
                        احراز هویت در حال بررسی
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                        تصویر شما ارسال شده و پس از تایید پشتیبانی، تیک آبی فعال می‌شود.
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                    <Badge variant="primary" className="px-2 py-0.5 text-[11px]">
                      در حال بررسی
                    </Badge>
                    <ChevronLeft className="h-4 w-4 text-text-muted" />
                  </div>
                </Card>
              </button>
            ) : verificationStatus === 'rejected' ? (
              <button
                type="button"
                onClick={() => navigate('/profile/verify')}
                className="w-full text-right transition active:scale-[0.99]"
              >
                <Card className="flex items-center justify-between gap-2.5 border-danger/35 bg-danger/5 p-3 shadow-xs transition hover:bg-danger/10 sm:gap-3 sm:p-4">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-danger/12 text-danger sm:h-10 sm:w-10">
                      <ShieldAlert className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-danger sm:text-sm">
                        احراز هویت رد شد
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                        برای مشاهده دلیل و ارسال مجدد تصویر ضربه بزنید.
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                    <Badge variant="accent" className="px-2 py-0.5 text-[11px]">
                      ارسال مجدد
                    </Badge>
                    <ChevronLeft className="h-4 w-4 text-danger/70" />
                  </div>
                </Card>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/profile/verify')}
                className="w-full text-right transition active:scale-[0.99]"
              >
                <BorderBeam
                  color="var(--color-highlight)"
                  duration={4}
                  className="bg-border/70 shadow-xs"
                >
                  <Card className="flex items-center justify-between gap-2.5 border-0 p-3 shadow-none transition hover:bg-surface-elevated/60 sm:gap-3 sm:p-4">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-highlight-soft text-highlight sm:h-10 sm:w-10">
                        <ShieldCheck className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-text-primary sm:text-sm">احراز هویت</p>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-text-secondary sm:text-xs">
                          {`با تایید عکس یا ویدیوی واقعی خود، تیک آبی تایید هویت بگیرید و ${toPersianDigits(MOCK_PROFILE.verificationRewardGems)} گوهر جایزه دریافت کنید!`}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                      <Badge variant="highlight" className="px-2 py-0.5 text-[11px] sm:px-2.5 sm:py-1 sm:text-xs">
                        <span>{toPersianDigits(MOCK_PROFILE.verificationRewardGems)}+</span>
                        <GemIcon size={13} />
                      </Badge>
                      <ChevronLeft className="h-4 w-4 text-text-muted" />
                    </div>
                  </Card>
                </BorderBeam>
              </button>
            ))}

          {!personalityResult ? (
            <button
              type="button"
              onClick={() => navigate('/profile/personality-test')}
              className="w-full text-right transition active:scale-[0.99]"
            >
              {previewVerified ? (
                <BorderBeam
                  color="#0EA5E9"
                  duration={4}
                  className="bg-border/70 shadow-xs"
                >
                  <Card className="flex items-center justify-between gap-2.5 border-0 p-3 shadow-none transition hover:bg-surface-elevated/60 sm:gap-3 sm:p-4">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary sm:h-10 sm:w-10">
                        <BrainCircuit className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-xs font-bold text-text-primary sm:text-sm">آزمون تیپ شخصیتی</p>
                          <Badge variant="primary" className="text-[11px]">
                            {toPersianDigits(15)} سوال
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-text-secondary sm:text-xs">
                          {`هم‌فکرهایت را دقیق‌تر پیدا کن و ${toPersianDigits(MOCK_PROFILE.personalityRewardGems)} گوهر جایزه بگیر!`}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                      <Badge variant="highlight" className="px-2 py-0.5 text-[11px] sm:px-2.5 sm:py-1 sm:text-xs">
                        <span>{toPersianDigits(MOCK_PROFILE.personalityRewardGems)}+</span>
                        <GemIcon size={13} />
                      </Badge>
                      <ChevronLeft className="h-4 w-4 text-text-muted" />
                    </div>
                  </Card>
                </BorderBeam>
              ) : (
                <Card className="flex items-center justify-between gap-2.5 p-3 transition hover:border-primary/40 hover:bg-surface-elevated/60 sm:gap-3 sm:p-4">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary sm:h-10 sm:w-10">
                      <BrainCircuit className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-xs font-bold text-text-primary sm:text-sm">آزمون تیپ شخصیتی</p>
                        <Badge variant="primary" className="text-[11px]">
                          {toPersianDigits(15)} سوال
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-text-secondary sm:text-xs">
                        {`هم‌فکرهایت را دقیق‌تر پیدا کن و ${toPersianDigits(MOCK_PROFILE.personalityRewardGems)} گوهر جایزه بگیر!`}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                    <Badge variant="highlight" className="px-2 py-0.5 text-[11px] sm:px-2.5 sm:py-1 sm:text-xs">
                      <span>{toPersianDigits(MOCK_PROFILE.personalityRewardGems)}+</span>
                      <GemIcon size={13} />
                    </Badge>
                    <ChevronLeft className="h-4 w-4 text-text-muted" />
                  </div>
                </Card>
              )}
            </button>
          ) : (
            <Card className="flex flex-col gap-3">
              <CardHeader className="mb-0 flex items-center justify-start gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <BrainCircuit className="h-4 w-4" />
                </span>
                <CardTitle>نمایه شخصیتی</CardTitle>
              </CardHeader>

              <div className="flex flex-col gap-2.5">
                {(Object.keys(DOMAIN_META) as BfiDomain[]).map((domain) => {
                  const score = personalityResult.scores[domain]
                  return (
                    <div key={domain} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-text-primary">
                          {DOMAIN_META[domain].label}
                        </span>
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
          )}

          <section className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setGemDrawerOpen(true)}
              className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-3 text-start shadow-xs transition-colors hover:border-primary/40 hover:bg-surface-elevated/50 active:scale-[0.98] sm:p-3.5"
            >
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft sm:h-10 sm:w-10">
                  <GemIcon size={22} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-text-muted">گوهرهای شخصی</p>
                  <p className="text-sm font-extrabold tabular-nums text-text-primary sm:text-base">
                    {toPersianDigits(gemsCount)}
                  </p>
                </div>
              </div>
              <ChevronLeft className="h-4 w-4 shrink-0 text-text-muted" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/likes')}
              className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-3 text-start shadow-xs transition-colors hover:border-accent/40 hover:bg-surface-elevated/50 active:scale-[0.98] sm:p-3.5"
            >
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent sm:h-10 sm:w-10">
                  <Heart className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-text-muted sm:text-xs">پسندها</p>
                  <p className="text-sm font-extrabold tabular-nums text-text-primary sm:text-base">
                    {toPersianDigits(likesCount)}
                  </p>
                </div>
              </div>
              <ChevronLeft className="h-4 w-4 shrink-0 text-text-muted" />
            </button>
          </section>

          <Card>
            <CardHeader className="mb-2 flex items-center justify-between gap-2">
              <CardTitle>درباره کاربر</CardTitle>
              {!editingBio && (
                <Button
                  type="button"
                  variant="soft"
                  size="icon"
                  aria-label="ویرایش سریع درباره کاربر"
                  onClick={() => {
                    setBioDraft(bio)
                    setEditingBio(true)
                  }}
                  className="h-7 w-7 rounded-lg"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
              )}
            </CardHeader>

            {editingBio ? (
              <div className="flex flex-col gap-2.5">
                <Textarea
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value)}
                  maxLength={250}
                  showCount
                  rows={3}
                  autoFocus
                  placeholder="درباره خودت بنویس..."
                />
                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingBio(false)}
                    className="h-8 text-xs"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>انصراف</span>
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      saveProfile({ bio: bioDraft.trim() })
                      setEditingBio(false)
                    }}
                    className="h-8 text-xs"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>ذخیره</span>
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-text-secondary">
                {bio || 'هنوز توضیحی ثبت نشده است.'}
              </p>
            )}
          </Card>

          <Card className="p-3.5 sm:p-4">
            <CardHeader>
              <CardTitle>ویژگی‌های کاربر</CardTitle>
            </CardHeader>
            {attributeList.length > 0 ? (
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
            ) : (
              <p className="text-xs text-text-muted">
                هنوز ویژگی فردی ثبت نشده است؛ از بخش ویرایش نمایه می‌توانید اضافه کنید.
              </p>
            )}
          </Card>
        </>
      )}

      {/* Mobile Settings Row */}
      <button
        type="button"
        onClick={() => navigate('/settings')}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-start shadow-xs transition-colors hover:bg-surface-elevated/70 active:scale-[0.99] md:hidden"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-elevated text-text-secondary">
            <Settings className="h-4 w-4" />
          </span>
          <span className="font-bold text-text-primary text-sm">
            تنظیمات
          </span>
        </div>
        <ChevronLeft className="h-4 w-4 shrink-0 text-text-muted" />
      </button>

      {/* Subtle Terms & Privacy Footer Link */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => setTermsOpen(true)}
          className="inline-flex min-h-11 items-center gap-1.5 px-3 text-xs font-medium text-text-muted underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
        >
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>قوانین و شرایط استفاده</span>
        </button>
      </div>

      {SHOW_DEMO_TOOLS && (
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleProfileComplete}
            className="text-xs text-text-muted"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {isProfileComplete
                ? 'پیش‌نمایش حالت: قبل از تکمیل نمایه'
                : 'پیش‌نمایش حالت: بعد از تکمیل نمایه'}
            </span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPreviewVerified((v) => !v)}
            className="text-xs text-text-muted"
          >
            <BadgeCheck className="h-3.5 w-3.5 text-sky-500" />
            <span>
              {previewVerified ? 'پیش‌نمایش تیک آبی: فعال' : 'پیش‌نمایش تیک آبی: غیرفعال'}
            </span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/onboarding/birthday')}
            className="text-xs text-text-muted"
          >
            <Cake className="h-3.5 w-3.5" />
            <span>پیش‌نمایش گیت تاریخ تولد</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/payment/result?status=success&kind=subscription')}
            className="text-xs text-text-muted"
          >
            <Receipt className="h-3.5 w-3.5" />
            <span>پیش‌نمایش نتیجه پرداخت</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/account/restricted')}
            className="text-xs text-text-muted"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>پیش‌نمایش مسدودیت حساب</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => resetTermsGate()}
            className="text-xs text-text-muted"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>پیش‌نمایش قوانین ورود (تست)</span>
          </Button>
        </div>
      )}
      <Dialog
        open={termsOpen}
        onOpenChange={setTermsOpen}
        title="قوانین و شرایط استفاده"
        description="مرور قوانین و شرایط استفاده از خدمات هم‌گپ."
        className="max-w-md"
      >
        <div className="mt-3 flex flex-col gap-3">
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-surface-elevated/35 p-1.5">
            <div className="flex max-h-[50dvh] flex-col gap-2.5 overflow-y-auto rounded-xl p-1.5 text-xs leading-relaxed text-text-secondary">
              {TERMS_SECTIONS.map((section) => (
                <div
                  key={section.title}
                  className="rounded-xl border border-border bg-surface p-3"
                >
                  <p className="font-bold text-text-primary">{section.title}</p>
                  <p className="mt-1">{section.body}</p>
                </div>
              ))}
            </div>
          </div>

          <a
            href={FULL_TERMS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 self-center text-xs font-semibold text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:text-primary-hover"
          >
            <span>مطالعه سند کامل قوانین و مقررات</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <Button
            type="button"
            variant="primary"
            className="w-full"
            onClick={() => setTermsOpen(false)}
          >
            متوجه شدم
          </Button>
        </div>
      </Dialog>

      <Toast message={toast} />
      <PhotoLightbox
        open={galleryOpen}
        photos={photos.length > 0 ? photos : [gender === 'male' ? '/avatar-male.jpg' : '/avatar-female.jpg']}
        title={fullName}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  )
}
