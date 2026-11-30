import { useState } from 'react'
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
  Moon,
  MoonStar,
  Ruler,
  Scale,
  ShieldCheck,
  Sun,
  Target,
} from 'lucide-react'
import { BorderBeam } from '@/components/animations/border-beam'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { GemIcon } from '@/components/icons/GemIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { toPersianDigits } from '@/lib/persian'
import { useThemeStore } from '@/stores/useThemeStore'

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
  const { theme, toggleTheme } = useThemeStore()
  const [isProfileComplete, setIsProfileComplete] = useState(false)

  return (
    <div className="flex flex-col gap-4">
      {/* Mobile-only compact header (Logo + Theme Toggle only) */}
      <header className="flex items-center justify-between md:hidden">
        <HamGapLogo size={40} showWordmark />
        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          aria-label="تغییر تم"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-highlight" />
          ) : (
            <Moon className="h-4 w-4 text-primary" />
          )}
        </Button>
      </header>

      {/* Desktop section header */}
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

      {/* 1. Identity Card */}
      <Card className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary-soft text-xl font-extrabold text-primary">
              ع
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-text-primary">
                  {MOCK_PROFILE.fullName}
                </h2>
                {isProfileComplete && (
                  <>
                    <Badge variant="muted">{toPersianDigits(MOCK_PROFILE.age)} ساله</Badge>
                    <Button
                      variant="soft"
                      size="icon"
                      aria-label="ویرایش پروفایل"
                      className="group h-7 w-7 rounded-lg"
                    >
                      <Edit3 className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-12" />
                    </Button>
                  </>
                )}
              </div>

              {isProfileComplete ? (
                <>
                  <div className="flex items-center gap-1 text-xs text-text-secondary">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span>{MOCK_PROFILE.city}</span>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-text-secondary">
                    <Cake className="h-3.5 w-3.5 text-accent" />
                    <span>متولد {MOCK_PROFILE.birthMonth}</span>
                  </div>
                </>
              ) : (
                <p className="text-xs text-text-muted">
                  سن و سایر اطلاعات پس از تکمیل پروفایل نمایش داده می‌شود
                </p>
              )}
            </div>
          </div>

          {isProfileComplete && (
            <div className="flex shrink-0 flex-col items-center gap-0.5 rounded-xl border border-border bg-surface-elevated px-3 py-2 text-center">
              <span className="text-[10px] font-medium text-text-muted">تیپ شخصیتی</span>
              <span className="text-xs font-bold text-text-muted">
                {MOCK_PROFILE.personalityType ?? 'نامشخص'}
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* 2. Progressive Disclosure: Mandatory Profile Completion OR Full Profile Sections */}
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
              onClick={() => setIsProfileComplete(true)}
            >
              <span>تکمیل پروفایل و شروع</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* 3. Optional Verification Card with VibeFarsi BorderBeam */}
          <button
            type="button"
            className="w-full text-right transition active:scale-[0.99]"
          >
            {!MOCK_PROFILE.isVerified ? (
              <BorderBeam
                color="var(--color-highlight)"
                duration={4}
                className="bg-border/70 shadow-xs"
              >
                <Card className="flex items-center justify-between gap-3 border-0 shadow-none transition hover:bg-surface-elevated/60">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-highlight-soft text-highlight">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-text-primary">احراز هویت</p>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                        {`با تایید عکس یا ویدیوی واقعی خود، نشان اعتماد بگیرید و ${toPersianDigits(MOCK_PROFILE.verificationRewardGems)} گوهر جایزه دریافت کنید!`}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge variant="highlight" className="px-2.5 py-1 text-xs">
                      <span>{toPersianDigits(MOCK_PROFILE.verificationRewardGems)}+</span>
                      <GemIcon size={14} />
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

          {/* 4. Personality Test Card (+20 Gems) */}
          {!MOCK_PROFILE.personalityType && (
            <button
              type="button"
              className="w-full text-right transition active:scale-[0.99]"
            >
              <Card className="flex items-center justify-between gap-3 transition hover:border-primary/40 hover:bg-surface-elevated/60">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <BrainCircuit className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold text-text-primary">آزمون تیپ شخصیتی</p>
                      <Badge variant="primary" className="text-[10px]">
                        {toPersianDigits(15)} سوال
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                      {`هم‌فکرهایت را دقیق‌تر پیدا کن و ${toPersianDigits(MOCK_PROFILE.personalityRewardGems)} گوهر جایزه بگیر!`}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant="highlight" className="px-2.5 py-1 text-xs">
                    <span>{toPersianDigits(MOCK_PROFILE.personalityRewardGems)}+</span>
                    <GemIcon size={14} />
                  </Badge>
                  <ChevronLeft className="h-4 w-4 text-text-muted" />
                </div>
              </Card>
            </button>
          )}

          {/* 5. Stats Row (Gems & Likes) */}
          <section className="grid grid-cols-2 gap-3">
            <Card className="flex items-center gap-3 p-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft">
                <GemIcon size={24} />
              </span>
              <div>
                <p className="text-xs text-text-muted">گوهرها</p>
                <p className="text-base font-extrabold text-text-primary">
                  {toPersianDigits(MOCK_PROFILE.gemsCount)}
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-3 p-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Heart className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-text-muted">پسندها</p>
                <p className="text-base font-extrabold text-text-primary">
                  {toPersianDigits(MOCK_PROFILE.likesCount)}
                </p>
              </div>
            </Card>
          </section>

          {/* 6. Bio Card */}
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

          {/* 7. User Attributes Grid (Always 2 columns per row) */}
          <Card>
            <CardHeader>
              <CardTitle>ویژگی‌های کاربر</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-2 gap-2.5">
              {COMPLETED_ATTRIBUTES.map((attr) => {
                const Icon = attr.icon
                return (
                  <div
                    key={attr.label}
                    className="flex items-center gap-2 rounded-xl bg-surface-elevated/70 px-2.5 py-2.5"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-[11px] text-text-muted">{attr.label}</p>
                      <p className="truncate text-xs font-semibold text-text-primary">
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

      {/* Discreet UI State Preview Switcher (for testing both states) */}
      <div className="flex justify-center pt-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsProfileComplete((prev) => !prev)}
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
