import { useState } from 'react'
import {
  BadgeCheck,
  BrainCircuit,
  Briefcase,
  Cake,
  Check,
  ChevronLeft,
  Copy,
  Crown,
  Edit3,
  Eye,
  GraduationCap,
  Heart,
  HeartHandshake,
  Leaf,
  MapPin,
  MoonStar,
  Ruler,
  Scale,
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
import { Input } from '@/components/ui/input'
import { PremiumAvatarRing } from '@/components/ui/premium-avatar-ring'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Toast } from '@/components/ui/toast'
import { DOMAIN_META, type BfiDomain } from '@/features/personality/bfi2xs'
import { toLatinDigits, toPersianDigits } from '@/lib/persian'
import { useToast } from '@/lib/useToast'
import { useProfileStore } from '@/stores/useProfileStore'

interface ProfileAttribute {
  label: string
  value: string
  icon: typeof Target
}

const MOCK_PROFILE = {
  completionPercent: 25,
  verificationRewardGems: 50,
  personalityRewardGems: 20,
  likesCount: 0,
}

export function ProfilePage() {
  const navigate = useNavigate()
  const [previewVerified, setPreviewVerified] = useState(true)
  const [editingBio, setEditingBio] = useState(false)
  const [bioDraft, setBioDraft] = useState('')
  const [editingPublicId, setEditingPublicId] = useState(false)
  const [publicIdDraft, setPublicIdDraft] = useState('')
  const [publicIdError, setPublicIdError] = useState<string | undefined>()
  const { toast, showToast } = useToast(2200)
  const {
    isProfileComplete,
    gemsCount,
    subscriptionDaysLeft,
    personalityResult,
    fullName,
    publicId,
    gender,
    age,
    province,
    city,
    bio,
    attributes,
    saveProfile,
    toggleProfileComplete,
  } = useProfileStore(
    useShallow((s) => ({
      isProfileComplete: s.isProfileComplete,
      gemsCount: s.gemsCount,
      subscriptionDaysLeft: s.subscriptionDaysLeft,
      personalityResult: s.personalityResult,
      fullName: s.fullName,
      publicId: s.publicId,
      gender: s.gender,
      age: s.age,
      province: s.province,
      city: s.city,
      bio: s.bio,
      attributes: s.attributes,
      saveProfile: s.saveProfile,
      toggleProfileComplete: s.toggleProfileComplete,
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
    { label: 'دین', value: attributes.religion, icon: MoonStar },
    { label: 'گیاه‌خواری', value: attributes.diet, icon: Leaf },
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
          <p className="text-xs text-text-secondary">مدیریت پروفایل و اطلاعات شما در هم‌گپ</p>
        </div>
        {isProfileComplete && (
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/profile/edit')}
            className="group text-xs"
          >
            <Edit3 className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-12" />
            <span>ویرایش پروفایل</span>
          </Button>
        )}
      </header>

      <Card className="relative p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-3.5">
            <PremiumAvatarRing isPremium={isPremium} isVerified={previewVerified}>
              <img
                src={gender === 'male' ? '/avatar-male.jpg' : '/avatar-female.jpg'}
                alt={fullName}
                className={
                  isPremium
                    ? 'h-13 w-13 rounded-full object-cover sm:h-16 sm:w-16'
                    : 'h-13 w-13 rounded-full border-2 border-primary object-cover sm:h-16 sm:w-16'
                }
              />
            </PremiumAvatarRing>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-sm font-extrabold text-text-primary sm:text-base">
                  {fullName}
                </h2>
                {isPremium && (
                  <span className="relative inline-flex items-center gap-1 overflow-hidden rounded-full bg-gradient-to-l from-[#FDE68A] via-[#F4B942] to-[#D97706] px-2 py-0.5 text-[10px] font-extrabold text-[#1C1917] shadow-[0_2px_10px_rgba(244,185,66,0.35)]">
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
                    <div className="flex items-center gap-1 text-[11px] text-text-secondary sm:text-xs">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="truncate">{locationLabel}</span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[11px] leading-relaxed text-text-muted sm:text-xs">
                  سن و سایر اطلاعات پس از تکمیل پروفایل نمایش داده می‌شود
                </p>
              )}
            </div>
          </div>

          {isProfileComplete && (
            <Button
              variant="soft"
              size="icon"
              onClick={() => navigate('/profile/edit')}
              aria-label="ویرایش پروفایل"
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
              <span className="text-sm font-extrabold text-text-primary">تکمیل پروفایل</span>
              <Badge variant="primary">{toPersianDigits(MOCK_PROFILE.completionPercent)}٪</Badge>
            </div>

            <Progress value={MOCK_PROFILE.completionPercent} />

            <p className="text-xs leading-relaxed text-text-secondary">
              برای باز شدن بخش کاوش، دریافت گوهرها و گفتگو با افراد هم‌فکر، ابتدا پروفایلت را تکمیل کن.
            </p>

            <Button
              variant="primary"
              size="sm"
              className="w-full justify-between"
              onClick={() => navigate('/profile/edit')}
            >
              <span>تکمیل پروفایل و شروع</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader className="mb-2 flex items-center justify-between gap-2">
              <CardTitle>شناسه عمومی</CardTitle>
              {!editingPublicId && (
                <div className="flex items-center gap-1.5">
                  {publicId && (
                    <Button
                      type="button"
                      variant="soft"
                      size="icon"
                      aria-label="کپی شناسه عمومی"
                      onClick={() => {
                        void navigator.clipboard?.writeText(`@${publicId}`)
                        showToast('شناسه عمومی کپی شد')
                      }}
                      className="h-7 w-7 rounded-lg"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="soft"
                    size="icon"
                    aria-label="ویرایش سریع شناسه عمومی"
                    onClick={() => {
                      setPublicIdDraft(publicId)
                      setPublicIdError(undefined)
                      setEditingPublicId(true)
                    }}
                    className="h-7 w-7 rounded-lg"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </CardHeader>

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
            ) : publicId ? (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(`@${publicId}`)
                    showToast('شناسه عمومی کپی شد')
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-surface-elevated/70 px-2.5 py-1 font-mono text-xs font-bold text-primary transition-colors hover:bg-primary-soft"
                >
                  <span dir="ltr">@{publicId}</span>
                </button>
                <span className="text-xs text-text-muted">برای هدیه و گفتگوی مستقیم</span>
              </div>
            ) : (
              <p className="text-xs text-text-muted">
                هنوز شناسه عمومی تنظیم نشده است؛ برای دریافت هدیه یا گفتگوی مستقیم می‌توانید اضافه کنید.
              </p>
            )}
          </Card>

          {!previewVerified && (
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
                      <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary sm:text-xs">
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
          )}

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
                          <Badge variant="primary" className="text-[10px]">
                            {toPersianDigits(15)} سوال
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary sm:text-xs">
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
                        <Badge variant="primary" className="text-[10px]">
                          {toPersianDigits(15)} سوال
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary sm:text-xs">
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
            <Card className="flex min-w-0 items-center gap-2.5 p-3 sm:gap-3 sm:p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft sm:h-10 sm:w-10">
                <GemIcon size={22} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-text-muted sm:text-xs">گوهرها</p>
                <p className="text-sm font-extrabold text-text-primary sm:text-base">
                  {toPersianDigits(gemsCount)}
                </p>
              </div>
            </Card>

            <Card className="flex min-w-0 items-center gap-2.5 p-3 sm:gap-3 sm:p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent sm:h-10 sm:w-10">
                <Heart className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-text-muted sm:text-xs">پسندها</p>
                <p className="text-sm font-extrabold text-text-primary sm:text-base">
                  {toPersianDigits(MOCK_PROFILE.likesCount)}
                </p>
              </div>
            </Card>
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
                        <p className="truncate text-[10px] text-text-muted sm:text-[11px]">
                          {attr.label}
                        </p>
                        <p className="truncate text-[11px] font-semibold text-text-primary sm:text-xs">
                          {attr.value}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-text-muted">
                هنوز ویژگی فردی ثبت نشده است؛ از بخش ویرایش پروفایل می‌توانید اضافه کنید.
              </p>
            )}
          </Card>
        </>
      )}

      {import.meta.env.DEV && (
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleProfileComplete}
            className="text-[11px] text-text-muted"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {isProfileComplete
                ? 'پیش‌نمایش حالت: قبل از تکمیل پروفایل'
                : 'پیش‌نمایش حالت: بعد از تکمیل پروفایل'}
            </span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPreviewVerified((v) => !v)}
            className="text-[11px] text-text-muted"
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
            className="text-[11px] text-text-muted"
          >
            <Cake className="h-3.5 w-3.5" />
            <span>پیش‌نمایش گیت تاریخ تولد</span>
          </Button>
        </div>
      )}
      <Toast message={toast} />
    </div>
  )
}
