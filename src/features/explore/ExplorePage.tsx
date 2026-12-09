import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  ChevronLeft,
  Compass,
  Crown,
  Eye,
  GraduationCap,
  Heart,
  HeartPlus,
  Leaf,
  MapPin,
  SlidersHorizontal,
  Target,
  X,
} from 'lucide-react'
import { RippleButton } from '@/components/animations/ripple-button'
import { BoyAvatarIcon, GirlAvatarIcon } from '@/components/icons/GenderIcons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { HamGapLoader } from '@/components/ui/HamGapLoader'
import { Field } from '@/components/ui/input'
import { PremiumAvatarRing } from '@/components/ui/premium-avatar-ring'
import { RangeSlider } from '@/components/ui/range-slider'
import { Sheet } from '@/components/ui/sheet'
import { Toast } from '@/components/ui/toast'
import { ExploreLoading } from '@/features/explore/ExploreLoading'
import { ExploreProfileView } from '@/features/explore/ExploreProfileView'
import {
  MOCK_EXPLORE_CANDIDATES,
  type ExploreCandidate,
  type ExploreTrait,
} from '@/features/explore/mockExploreUsers'
import { cn } from '@/lib/cn'
import { IRAN_PROVINCES } from '@/lib/iran-coords'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

type SearchTarget = 'boy' | 'girl'
type Phase = 'pick' | 'loading' | 'results'

const LIKE_GEM_COST = 5

function TraitIcon({ kind }: { kind: ExploreTrait['icon'] }) {
  switch (kind) {
    case 'leaf':
      return <Leaf className="h-3.5 w-3.5 shrink-0 text-primary" />
    case 'target':
      return <Target className="h-3.5 w-3.5 shrink-0 text-primary" />
    case 'graduation':
      return <GraduationCap className="h-3.5 w-3.5 shrink-0 text-primary" />
    case 'briefcase':
      return <Briefcase className="h-3.5 w-3.5 shrink-0 text-primary" />
  }
}

const EMOJI_SLOTS = [
  'top-3 left-4 -rotate-12',
  'top-12 left-12 rotate-12',
  'top-24 left-4 -rotate-6',
  'bottom-14 left-10 rotate-12',
  'top-12 right-4 rotate-12',
  'top-24 right-11 -rotate-12',
  'bottom-14 right-5 rotate-6',
  'bottom-24 right-14 -rotate-6',
] as const

function getPersonalityBackdrop(personality: ExploreCandidate['personality']) {
  const entries = [
    {
      key: 'openness',
      score: personality.openness,
      label: 'خلاق و خیال‌پرداز',
      emojis: ['🎨', '✨', '📚', '🌙', '🎭', '☕', '🪄', '🎧'],
    },
    {
      key: 'extraversion',
      score: personality.extraversion,
      label: 'پرانرژی و اجتماعی',
      emojis: ['🎉', '☕', '🌟', '💬', '🎵', '⚡', '🌞', '🥂'],
    },
    {
      key: 'agreeableness',
      score: personality.agreeableness,
      label: 'آرام و همدل',
      emojis: ['🤍', '🌿', '🕊️', '🌸', '☕', '✨', '🌊', '🫧'],
    },
    {
      key: 'conscientiousness',
      score: personality.conscientiousness,
      label: 'منظم و هدفمند',
      emojis: ['🧭', '📖', '🎯', '⚡', '♟️', '✨', '🕰️', '🌱'],
    },
  ] as const

  return entries.reduce((best, cur) => (cur.score > best.score ? cur : best), entries[0])
}

export function ExplorePage() {
  const { gemsCount, addGems, setGemDrawerOpen } = useProfileStore()

  const [phase, setPhase] = useState<Phase>('pick')
  const [target, setTarget] = useState<SearchTarget>('boy')
  const [history, setHistory] = useState<ExploreCandidate[]>([])
  const [historyIdx, setHistoryIdx] = useState(0)
  const [loadingNext, setLoadingNext] = useState(false)
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next')
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({})
  const [viewingProfile, setViewingProfile] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [filterOpen, setFilterOpen] = useState(false)
  const [selectedProvince, setSelectedProvince] = useState('')
  const [minAge, setMinAge] = useState(18)
  const [maxAge, setMaxAge] = useState(50)
  const [draftTarget, setDraftTarget] = useState<SearchTarget>('boy')
  const [draftProvince, setDraftProvince] = useState('')
  const [draftMinAge, setDraftMinAge] = useState(18)
  const [draftMaxAge, setDraftMaxAge] = useState(50)

  const searchTimerRef = useRef<number | null>(null)
  const nextTimerRef = useRef<number | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current)
      if (nextTimerRef.current) window.clearTimeout(nextTimerRef.current)
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200)
  }

  const hasActiveFilters = selectedProvince !== '' || minAge !== 18 || maxAge !== 50

  const pool = useMemo(
    () =>
      MOCK_EXPLORE_CANDIDATES.filter(
        (c) =>
          c.gender === target &&
          (selectedProvince === '' || c.province === selectedProvince) &&
          c.age >= minAge &&
          c.age <= maxAge,
      ),
    [maxAge, minAge, selectedProvince, target],
  )

  const openFilterSheet = () => {
    setDraftTarget(target)
    setDraftProvince(selectedProvince || 'همه استان‌ها')
    setDraftMinAge(minAge)
    setDraftMaxAge(maxAge)
    setFilterOpen(true)
  }

  const applyFilters = (
    nextProvince: string,
    nextMin: number,
    nextMax: number,
    nextTarget: SearchTarget = target,
  ) => {
    const clampedMin = Math.max(18, Math.min(80, nextMin))
    const clampedMax = Math.max(clampedMin, Math.min(80, nextMax))
    const cleanProvince = nextProvince === 'همه استان‌ها' ? '' : nextProvince

    setTarget(nextTarget)
    setSelectedProvince(cleanProvince)
    setMinAge(clampedMin)
    setMaxAge(clampedMax)

    const nextPool = MOCK_EXPLORE_CANDIDATES.filter(
      (c) =>
        c.gender === nextTarget &&
        (cleanProvince === '' || c.province === cleanProvince) &&
        c.age >= clampedMin &&
        c.age <= clampedMax,
    )
    setHistory(nextPool[0] ? [nextPool[0]] : [])
    setHistoryIdx(0)
    setSlideDir('next')
    setFilterOpen(false)
  }

  const startSearch = (chosen: SearchTarget) => {
    const chosenPool = MOCK_EXPLORE_CANDIDATES.filter(
      (c) =>
        c.gender === chosen &&
        (selectedProvince === '' || c.province === selectedProvince) &&
        c.age >= minAge &&
        c.age <= maxAge,
    )
    setTarget(chosen)
    setHistory(chosenPool[0] ? [chosenPool[0]] : [])
    setHistoryIdx(0)
    setLoadingNext(false)
    setViewingProfile(false)
    setSlideDir('next')
    setPhase('loading')

    if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current)
    searchTimerRef.current = window.setTimeout(() => {
      setPhase('results')
    }, 2200)
  }

  const cancelSearch = () => {
    if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current)
    if (nextTimerRef.current) window.clearTimeout(nextTimerRef.current)
    setLoadingNext(false)
    setViewingProfile(false)
    setPhase('pick')
  }

  const handlePrev = () => {
    if (loadingNext || historyIdx <= 0) return
    setSlideDir('prev')
    setHistoryIdx((i) => Math.max(0, i - 1))
  }

  const handleNext = () => {
    if (loadingNext || pool.length === 0) return
    setSlideDir('next')

    if (historyIdx < history.length - 1) {
      setHistoryIdx((i) => i + 1)
      return
    }

    setLoadingNext(true)
    if (nextTimerRef.current) window.clearTimeout(nextTimerRef.current)
    nextTimerRef.current = window.setTimeout(() => {
      const nextCandidate = pool[history.length % pool.length]
      setHistory((prev) => [...prev, nextCandidate])
      setHistoryIdx((prev) => prev + 1)
      setLoadingNext(false)
    }, 650)
  }

  const candidate = history[historyIdx]
  const isLiked = candidate ? Boolean(likedIds[candidate.id]) : false
  const isBoy = target === 'boy'

  const handleToggleLike = () => {
    if (!candidate || loadingNext) return
    if (isLiked) {
      addGems(LIKE_GEM_COST)
      setLikedIds((prev) => ({ ...prev, [candidate.id]: false }))
      showToast('پسند لغو شد و گوهرها بازگشت')
      return
    }
    if (gemsCount < LIKE_GEM_COST) {
      showToast('موجودی گوهر کافی نیست')
      setGemDrawerOpen(true)
      return
    }
    addGems(-LIKE_GEM_COST)
    setLikedIds((prev) => ({ ...prev, [candidate.id]: true }))
    showToast('پسند شد ❤️')
  }

  return (
    <div className="relative flex min-h-[calc(100dvh-13rem)] flex-col justify-between gap-4">
      <header className="hidden md:block">
        <h1 className="text-lg font-extrabold text-text-primary">کاوش</h1>
        <p className="text-xs text-text-secondary">
          مشاهده و انتخاب پروفایل کاربران
        </p>
      </header>

      {/* Single-line Toast Pill */}
      <Toast message={toast} />

      {phase === 'pick' && (
        <div className="my-auto flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-2xs">
            <Compass className="h-7 w-7" />
          </div>

          <h2 className="text-base font-extrabold text-text-primary sm:text-lg">
            انتخاب مخاطب
          </h2>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-secondary">
            جنسیت مورد نظر خود را برای مشاهده پروفایل‌ها انتخاب کنید.
          </p>

          <div className="mt-6 flex w-full max-w-xs flex-col gap-3">
            <button
              type="button"
              onClick={() => startSearch('boy')}
              className="group flex w-full items-center justify-between rounded-2xl border border-primary/30 bg-surface px-4 py-3.5 text-right shadow-2xs transition-all hover:border-primary hover:bg-primary-soft/45 active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-2xs transition-transform group-hover:scale-105">
                  <BoyAvatarIcon className="h-11 w-11" />
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-extrabold text-text-primary">
                    پروفایل آقایان
                  </span>
                  <span className="text-[11px] text-text-muted">
                    مشاهده کاربران آقا
                  </span>
                </div>
              </div>
              <ChevronLeft className="h-4 w-4 text-text-muted transition-transform group-hover:-translate-x-0.5 group-hover:text-primary" />
            </button>

            <button
              type="button"
              onClick={() => startSearch('girl')}
              className="group flex w-full items-center justify-between rounded-2xl border border-accent/30 bg-surface px-4 py-3.5 text-right shadow-2xs transition-all hover:border-accent hover:bg-accent-soft/45 active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-2xs transition-transform group-hover:scale-105">
                  <GirlAvatarIcon className="h-11 w-11" />
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-extrabold text-text-primary">
                    پروفایل خانم‌ها
                  </span>
                  <span className="text-[11px] text-text-muted">
                    مشاهده کاربران خانم
                  </span>
                </div>
              </div>
              <ChevronLeft className="h-4 w-4 text-text-muted transition-transform group-hover:-translate-x-0.5 group-hover:text-accent" />
            </button>
          </div>
        </div>
      )}

      {phase === 'loading' && (
        <div className="my-auto flex flex-col items-center">
          <ExploreLoading target={target} onCancel={cancelSearch} />
        </div>
      )}

      {phase === 'results' && candidate && viewingProfile && (
        <ExploreProfileView
          candidate={candidate}
          isLiked={isLiked}
          likeCost={LIKE_GEM_COST}
          onBack={() => setViewingProfile(false)}
          onLike={handleToggleLike}
          onNotify={showToast}
        />
      )}

      {phase === 'results' && !viewingProfile && (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3">
          {/* Top Bar: Change Target (Right) • Filter Trigger (Left) */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={cancelSearch}
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-bold text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
            >
              <ArrowRight className="h-4 w-4 text-text-primary" />
              <span>بازگشت</span>
            </button>

            <button
              type="button"
              onClick={openFilterSheet}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors active:scale-95',
                hasActiveFilters
                  ? 'border-primary/40 bg-primary-soft text-primary'
                  : 'border-border bg-surface text-text-secondary hover:bg-surface-elevated hover:text-text-primary',
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>فیلترها</span>
              {hasActiveFilters && (
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </button>
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedProvince && (
                <button
                  type="button"
                  onClick={() => applyFilters('', minAge, maxAge)}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary-soft/60 px-2.5 py-0.5 text-[11px] font-semibold text-primary"
                >
                  <span>استان: {selectedProvince}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {(minAge !== 18 || maxAge !== 50) && (
                <button
                  type="button"
                  onClick={() => applyFilters(selectedProvince, 18, 50)}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary-soft/60 px-2.5 py-0.5 text-[11px] font-semibold text-primary"
                >
                  <span>
                    سن: {toPersianDigits(minAge)} تا {toPersianDigits(maxAge)} سال
                  </span>
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {/* Discovery Card, Empty Filter State, or In-Card Next Loader */}
          {loadingNext ? (
            <Card className="flex min-h-[370px] items-center justify-center border-border p-6 shadow-sm sm:min-h-[400px]">
              <HamGapLoader label="در حال پیدا کردن نفر بعدی..." />
            </Card>
          ) : !candidate ? (
            <Card className="flex min-h-[300px] flex-col items-center justify-center gap-3 border-border p-6 text-center shadow-sm">
              <p className="text-sm font-extrabold text-text-primary">
                پروفایلی با این فیلتر پیدا نشد
              </p>
              <p className="max-w-xs text-xs text-text-secondary">
                فیلتر استان یا بازه سنی را تغییر بده تا کاربران بیشتری نمایش داده شوند.
              </p>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => applyFilters('', 18, 50)}
                className="rounded-full px-4 text-xs"
              >
                حذف فیلترها
              </Button>
            </Card>
          ) : (
            <Card
              key={`${candidate.id}-${historyIdx}`}
              className={cn(
                'overflow-hidden p-3 shadow-sm sm:p-3.5',
                candidate.isPremium
                  ? 'border-highlight/55 shadow-[0_10px_28px_rgba(244,185,66,0.18)] ring-1 ring-highlight/25'
                  : 'border-border',
                slideDir === 'next' ? 'animate-card-turn-next' : 'animate-card-turn-prev',
              )}
            >
              {/* Hero Avatar / Photo Surface */}
              {(() => {
                const vibe = getPersonalityBackdrop(candidate.personality)
                return (
                  <div
                    className={cn(
                      'relative flex h-64 flex-col items-center justify-center overflow-hidden rounded-2xl sm:h-72',
                      isBoy
                        ? 'bg-gradient-to-br from-primary via-primary to-primary-hover'
                        : 'bg-gradient-to-br from-accent via-accent to-accent-hover',
                    )}
                  >
                    {/* Telegram-style Personality Emoji Backdrop */}
                    {EMOJI_SLOTS.map((posClass, idx) => (
                      <span
                        key={posClass}
                        aria-hidden
                        className={cn(
                          'pointer-events-none select-none absolute text-xl opacity-[0.22] sm:text-2xl',
                          posClass,
                        )}
                      >
                        {vibe.emojis[idx]}
                      </span>
                    ))}

                    {/* Dominant Personality Vibe Pill */}
                    <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/22 px-2.5 py-1 text-[11px] font-bold text-white/95 backdrop-blur-xs">
                      <span>{vibe.emojis[0]}</span>
                      <span>{vibe.label}</span>
                    </span>

                    {/* VIP Subscription Badge (Top-Left) */}
                    {candidate.isPremium && (
                      <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 overflow-hidden rounded-full bg-gradient-to-l from-[#FDE68A] via-[#F4B942] to-[#D97706] px-2.5 py-1 text-[10px] font-extrabold text-[#1C1917] shadow-[0_4px_14px_rgba(244,185,66,0.45)]">
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                          style={{ animation: 'shine 2.8s ease-in-out infinite' }}
                        />
                        <Crown className="relative h-3 w-3 shrink-0" />
                        <span className="relative">ویژه</span>
                      </span>
                    )}

                    <PremiumAvatarRing
                      isPremium={candidate.isPremium}
                      isVerified={candidate.isVerified}
                      innerBgClass={isBoy ? 'bg-primary' : 'bg-accent'}
                      badgeClassName="bottom-0 left-0"
                    >
                      <div
                        className={cn(
                          'flex h-32 w-32 items-center justify-center rounded-full text-3xl font-extrabold text-white shadow-lg',
                          isBoy
                            ? 'bg-gradient-to-br from-primary-hover to-primary'
                            : 'bg-gradient-to-br from-accent-hover to-accent',
                          !candidate.isPremium && 'border-4 border-white/30',
                        )}
                      >
                        {candidate.initials}
                      </div>
                    </PremiumAvatarRing>

                    <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-4 pt-10 pb-3.5 text-center text-white">
                      <p className="text-base font-extrabold sm:text-lg">
                        {candidate.name} | {toPersianDigits(candidate.age)}
                      </p>
                      <div className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-white/90">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>{candidate.city}</span>
                      </div>
                    </div>
                  </div>
                )
              })()}

              {/* Bio & Traits */}
              <div className="mt-3.5 flex flex-col gap-3 px-0.5">
                <div>
                  <h3 className="text-xs font-extrabold text-text-primary">درباره</h3>
                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
                    {candidate.bio}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-text-secondary">ویژگی‌ها:</span>
                  {candidate.traits.map((trait) => (
                    <span
                      key={trait.label}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-elevated/70 px-2.5 py-1 text-[11px] font-semibold text-text-primary"
                    >
                      <TraitIcon kind={trait.icon} />
                      <span>{trait.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {/* Bottom Controls: Prev (Right) • View Profile + One-Way Like (Center) • Next (Left) */}
          {candidate && (
            <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              disabled={historyIdx === 0 || loadingNext}
              onClick={handlePrev}
              aria-label="نفر قبلی"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text-primary shadow-xs transition-all hover:bg-surface-elevated active:scale-95 disabled:opacity-35"
            >
              <ArrowRight className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              <RippleButton
                type="button"
                disabled={loadingNext}
                onClick={() => {
                  setViewingProfile(true)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-xs font-extrabold text-white shadow-sm transition-all hover:bg-primary-hover active:scale-95 disabled:opacity-50 sm:text-sm"
              >
                <Eye className="h-4 w-4" />
                <span>مشاهده نمایه</span>
              </RippleButton>

              <RippleButton
                type="button"
                disabled={loadingNext}
                onClick={handleToggleLike}
                rippleColor={
                  isLiked ? 'rgba(255, 255, 255, 0.45)' : 'rgba(217, 56, 90, 0.35)'
                }
                aria-label={isLiked ? 'لغو پسند' : 'ارسال پسند'}
                title={
                  isLiked
                    ? 'کلیک برای لغو پسند و بازگشت گوهر'
                    : `پسندیدن (${toPersianDigits(LIKE_GEM_COST)} گوهر)`
                }
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border shadow-xs transition-all active:scale-90 disabled:cursor-default',
                  isLiked
                    ? 'animate-reaction-pop border-accent bg-accent text-white shadow-[0_4px_16px_rgba(217,56,90,0.38)]'
                    : 'border-border bg-surface text-accent hover:bg-accent-soft/60',
                )}
              >
                {isLiked ? (
                  <Heart className="animate-reaction-pop h-5 w-5 fill-current" strokeWidth={2.2} />
                ) : (
                  <HeartPlus className="h-5 w-5" strokeWidth={2.2} />
                )}
              </RippleButton>
            </div>

            <button
              type="button"
              disabled={loadingNext}
              onClick={handleNext}
              aria-label="نفر بعدی"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text-primary shadow-xs transition-all hover:bg-surface-elevated active:scale-95 disabled:opacity-35"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>
          )}
        </div>
      )}

      {/* Province & Age Range Filter Sheet */}
      <Sheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        side="bottom"
        title="فیلتر کاوش"
        className="mx-auto max-w-lg rounded-t-3xl"
      >
        <div className="flex flex-col gap-4 pb-2">
          <Field label="استان مورد نظر" htmlFor="explore-filter-province">
            <Combobox
              id="explore-filter-province"
              options={['همه استان‌ها', ...IRAN_PROVINCES]}
              value={draftProvince}
              onChange={setDraftProvince}
              placeholder="همه استان‌ها"
            />
          </Field>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-text-secondary">جنسیت</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDraftTarget('boy')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-extrabold transition-colors',
                  draftTarget === 'boy'
                    ? 'border-primary bg-primary-soft text-primary'
                    : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                )}
              >
                <BoyAvatarIcon className="h-5 w-5" />
                <span>آقا</span>
              </button>
              <button
                type="button"
                onClick={() => setDraftTarget('girl')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-extrabold transition-colors',
                  draftTarget === 'girl'
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                )}
              >
                <GirlAvatarIcon className="h-5 w-5" />
                <span>خانم</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-text-secondary">بازه سنی</span>
              <span className="font-extrabold text-primary">
                از {toPersianDigits(draftMinAge)} تا {toPersianDigits(draftMaxAge)} سال
              </span>
            </div>

            <RangeSlider
              min={18}
              max={60}
              marks={[18, 25, 35, 45, 60]}
              value={[draftMinAge, draftMaxAge]}
              onChange={([minVal, maxVal]) => {
                setDraftMinAge(minVal)
                setDraftMaxAge(maxVal)
              }}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => applyFilters('', 18, 50, draftTarget)}
              className="flex-1 rounded-2xl text-xs font-bold"
            >
              حذف فیلترها
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() =>
                applyFilters(draftProvince, draftMinAge, draftMaxAge, draftTarget)
              }
              className="flex-[1.5] rounded-2xl text-xs font-extrabold"
            >
              اعمال فیلتر
            </Button>
          </div>
        </div>
      </Sheet>

      <div aria-hidden="true" className="hidden md:block" />
    </div>
  )
}
