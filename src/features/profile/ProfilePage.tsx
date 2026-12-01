import {
  BrainCircuit,
  Briefcase,
  Cake,
  ChevronLeft,
  Edit3,
  Eye,
  GraduationCap,
  Heart,
  Leaf,
  MapPin,
  MoonStar,
  Ruler,
  Scale,
  ShieldCheck,
  Target,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { BorderBeam } from '@/components/animations/border-beam'
import { GemIcon } from '@/components/icons/GemIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

interface ProfileAttribute {
  label: string
  value: string
  icon: typeof Target
}

const COMPLETED_ATTRIBUTES: ProfileAttribute[] = [
  { label: 'هدف', value: 'آشنایی جدی', icon: Target },
  { label: 'قد', value: '۱۷۸ سانتی‌متر', icon: Ruler },
  { label: 'وزن', value: '۷۴ کیلوگرم', icon: Scale },
  { label: 'دین', value: 'اسلام', icon: MoonStar },
  { label: 'گیاه‌خواری', value: 'همه‌چیزخوار', icon: Leaf },
  { label: 'تحصیلات', value: 'کارشناسی نرم‌افزار', icon: GraduationCap },
  { label: 'حرفه / شغل', value: 'توسعه‌دهنده فرانت‌اند', icon: Briefcase },
]

const MOCK_PROFILE = {
  fullName: 'علی بیات',
  age: 24,
  city: 'تهران',
  birthMonth: 'خرداد',
  personalityType: null as string | null,
  completionPercent: 25,
  isVerified: false,
  verificationRewardGems: 50,
  personalityRewardGems: 20,
  gemsCount: 0,
  likesCount: 0,
  bio: 'علاقه‌مند به طراحی محصول، کافه‌گردی، کتاب‌های روانشناسی و گفتگوهای عمیق و بدون قضاوت.',
}

export function ProfilePage() {
  const navigate = useNavigate()
  const {
    isProfileComplete,
    gemsCount,
    personalityResult,
    setProfileComplete,
    toggleProfileComplete,
  } = useProfileStore()

  return (
    <div className="flex flex-col gap-4">
      <header className="hidden items-center justify-between md:flex">
        <div>
          <h1 className="text-lg font-extrabold text-text-primary">حساب کاربری</h1>
          <p className="text-xs text-text-secondary">مدیریت پروفایل و اطلاعات شما در هم‌گپ</p>
        </div>
        {isProfileComplete && (
          <Button variant="primary" size="md" className="group text-xs">
            <Edit3 className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-12" />
            <span>ویرایش پروفایل</span>
          </Button>
        )}
      </header>

      <Card className="relative p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-3.5">
            <div className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary-soft text-lg font-extrabold text-primary sm:h-16 sm:w-16 sm:text-xl">
              ع
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-sm font-extrabold text-text-primary sm:text-base">
                  {MOCK_PROFILE.fullName}
                </h2>
                {isProfileComplete && (
                  <>
                    <Badge variant="muted" className="px-2 text-[10px] sm:text-[11px]">
                      {toPersianDigits(MOCK_PROFILE.age)} ساله
                    </Badge>
                    <Button
                      variant="soft"
                      size="icon"
                      aria-label="ویرایش پروفایل"
                      className="group h-6 w-6 rounded-lg sm:h-7 sm:w-7"
                    >
                      <Edit3 className="h-3 w-3 transition-transform duration-200 group-hover:-rotate-12 sm:h-3.5 sm:w-3.5" />
                    </Button>
                  </>
                )}
              </div>

              {isProfileComplete ? (
                <>
                  <div className="flex items-center gap-1 text-[11px] text-text-secondary sm:text-xs">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">{MOCK_PROFILE.city}</span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-text-secondary sm:text-xs">
                    <Cake className="h-3.5 w-3.5 shrink-0 text-accent" />
                    <span className="truncate">متولد {MOCK_PROFILE.birthMonth}</span>
                  </div>
                </>
              ) : (
                <p className="text-[11px] leading-relaxed text-text-muted sm:text-xs">
                  سن و سایر اطلاعات پس از تکمیل پروفایل نمایش داده می‌شود
                </p>
              )}
            </div>
          </div>

          {isProfileComplete && (
            <button
              type="button"
              onClick={() => navigate('/profile/personality-test')}
              className="flex max-w-[104px] shrink-0 flex-col items-center gap-0.5 rounded-xl border border-border bg-surface-elevated px-2.5 py-1.5 text-center transition hover:border-primary/40 active:scale-95 sm:max-w-[130px] sm:px-3 sm:py-2"
            >
              <span className="text-[10px] font-medium text-text-muted">تیپ شخصیتی</span>
              <span
                className={
                  personalityResult
                    ? 'line-clamp-2 text-[11px] font-extrabold leading-tight text-primary sm:text-xs'
                    : 'text-[11px] font-bold text-text-muted sm:text-xs'
                }
              >
                {personalityResult?.archetypeLabel ?? 'نامشخص'}
              </span>
            </button>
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
              onClick={() => setProfileComplete(true)}
            >
              <span>تکمیل پروفایل و شروع</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <button
            type="button"
            onClick={() => navigate('/profile/verify')}
            className="w-full text-right transition active:scale-[0.99]"
          >
            {!MOCK_PROFILE.isVerified ? (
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
                        {`با تایید عکس یا ویدیوی واقعی خود، نشان اعتماد بگیرید و ${toPersianDigits(MOCK_PROFILE.verificationRewardGems)} گوهر جایزه دریافت کنید!`}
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
            ) : (
              <Card className="flex items-center justify-between gap-3 transition hover:bg-surface-elevated/60">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-highlight-soft text-highlight">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-text-primary">احراز هویت</p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      تصویر و هویت شما تایید شده است
                    </p>
                  </div>
                </div>
                <ChevronLeft className="h-4 w-4 text-text-muted" />
              </Card>
            )}
          </button>

          {!personalityResult && (
            <button
              type="button"
              onClick={() => navigate('/profile/personality-test')}
              className="w-full text-right transition active:scale-[0.99]"
            >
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
            </button>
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
            <CardHeader className="mb-2">
              <CardTitle>درباره کاربر</CardTitle>
              <Button variant="soft" size="sm" className="group h-7 px-2.5 text-xs">
                <Edit3 className="h-3 w-3 transition-transform duration-200 group-hover:-rotate-12" />
                <span>ویرایش</span>
              </Button>
            </CardHeader>
            <p className="text-sm leading-relaxed text-text-secondary">{MOCK_PROFILE.bio}</p>
          </Card>

          <Card className="p-3.5 sm:p-4">
            <CardHeader>
              <CardTitle>ویژگی‌های کاربر</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              {COMPLETED_ATTRIBUTES.map((attr) => {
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
          </Card>
        </>
      )}

      <div className="flex justify-center pt-1">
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
      </div>
    </div>
  )
}
