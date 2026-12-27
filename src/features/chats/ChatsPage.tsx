import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import { createPortal } from 'react-dom'
import {
  BellOff,
  ChevronLeft,
  Compass,
  Eye,
  Infinity as InfinityIcon,
  Lock,
  MessageCircle,
  Plus,
  Shuffle,
  Wifi,
  Zap,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PublicIdInput } from '@/components/PublicIdInput'
import { BoyAvatarIcon, GirlAvatarIcon } from '@/components/icons/GenderIcons'
import { GemIcon } from '@/components/icons/GemIcon'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { HamGapLoader } from '@/components/ui/HamGapLoader'
import { MessageStatusIcon } from '@/features/chats/MessageStatusIcon'
import { MOCK_CHATS } from '@/features/chats/mockChats'
import { findPublicUserExact } from '@/features/gems/mockRecipients'
import { DAILY_GEM_LIMIT, GEM_COSTS } from '@/lib/gemEconomy'
import { toPersianDigits } from '@/lib/persian'
import { useMidnightCountdown } from '@/lib/useMidnightCountdown'
import { useProfileStore } from '@/stores/useProfileStore'

const subscribeNetwork = (onStoreChange: () => void) => {
  window.addEventListener('online', onStoreChange)
  window.addEventListener('offline', onStoreChange)
  return () => {
    window.removeEventListener('online', onStoreChange)
    window.removeEventListener('offline', onStoreChange)
  }
}

const getNetworkSnapshot = () =>
  typeof navigator === 'undefined' ? true : navigator.onLine

const DIRECT_CHAT_GEM_COST = GEM_COSTS.directChatPublicId

type QuickChatMode = 'random' | 'boy' | 'girl'

const QUICK_CHAT_OPTIONS: readonly {
  id: QuickChatMode
  title: string
  subtitle: string
  cost: number
}[] = [
  {
    id: 'random',
    title: 'تصادفی (آقا یا خانم)',
    subtitle: 'اتصال سریع به یک کاربر تصادفی',
    cost: GEM_COSTS.quickChatRandom,
  },
  {
    id: 'boy',
    title: 'گفتگو با آقا',
    subtitle: 'اتصال به یک کاربر آقا',
    cost: GEM_COSTS.quickChatGender,
  },
  {
    id: 'girl',
    title: 'گفتگو با خانم',
    subtitle: 'اتصال به یک کاربر خانم',
    cost: GEM_COSTS.quickChatGender,
  },
] as const

export function ChatsPage() {
  const navigate = useNavigate()
  const gemsCount = useProfileStore((s) => s.gemsCount)
  const subscriptionDaysLeft = useProfileStore((s) => s.subscriptionDaysLeft)
  const dailyGemsUsed = useProfileStore((s) => s.dailyGemsUsed)
  const spendActionGems = useProfileStore((s) => s.spendActionGems)
  const setGemDrawerOpen = useProfileStore((s) => s.setGemDrawerOpen)

  const isPremium = subscriptionDaysLeft > 0
  const dailyRemaining = Math.max(0, DAILY_GEM_LIMIT - dailyGemsUsed)

  const isConnected = useSyncExternalStore(
    subscribeNetwork,
    getNetworkSnapshot,
    () => true,
  )
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [publicIdInput, setPublicIdInput] = useState('')
  const [directChatAlert, setDirectChatAlert] = useState<
    null | { kind: 'daily_limit' } | { kind: 'insufficient'; shortfall: number }
  >(null)
  const [quickDialogOpen, setQuickDialogOpen] = useState(false)
  const [quickAlert, setQuickAlert] = useState<
    null | { kind: 'daily_limit' } | { kind: 'insufficient'; shortfall: number }
  >(null)
  const [quickSearching, setQuickSearching] = useState(false)
  const [previewEmpty, setPreviewEmpty] = useState(false)
  const quickTimerRef = useRef<number | null>(null)
  const { clockLabel: resetCountdown } = useMidnightCountdown(
    quickAlert?.kind === 'daily_limit' || directChatAlert?.kind === 'daily_limit',
  )

  const visibleChats = SHOW_DEMO_TOOLS && previewEmpty ? [] : MOCK_CHATS

  useEffect(() => {
    return () => {
      if (quickTimerRef.current) window.clearTimeout(quickTimerRef.current)
    }
  }, [])

  const cleanedId = publicIdInput.trim().replace(/^@+/, '').replace(/\s+/g, '')

  const handleStartDirectChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cleanedId) return
    const result = spendActionGems(DIRECT_CHAT_GEM_COST)
    if (result === 'daily_limit') {
      setDirectChatAlert({ kind: 'daily_limit' })
      return
    }
    if (result === 'insufficient_gems') {
      setDirectChatAlert({
        kind: 'insufficient',
        shortfall: Math.max(0, DIRECT_CHAT_GEM_COST - gemsCount),
      })
      return
    }
    setDirectChatAlert(null)
    const matched = MOCK_CHATS.find(
      (c) =>
        c.id.toLowerCase() === cleanedId.toLowerCase() ||
        c.publicId?.toLowerCase() === cleanedId.toLowerCase(),
    )
    setNewChatOpen(false)
    setPublicIdInput('')
    navigate(`/chats/${matched ? matched.id : encodeURIComponent(cleanedId)}`)
  }

  const handleOpenQuickChat = () => {
    if (quickSearching) return
    setQuickAlert(null)
    setQuickDialogOpen(true)
  }

  const handleSelectQuickOption = (opt: (typeof QUICK_CHAT_OPTIONS)[number]) => {
    if (MOCK_CHATS.length === 0 || quickSearching) return
    const result = spendActionGems(opt.cost)
    if (result === 'daily_limit') {
      setQuickAlert({ kind: 'daily_limit' })
      return
    }
    if (result === 'insufficient_gems') {
      setQuickAlert({
        kind: 'insufficient',
        shortfall: Math.max(0, opt.cost - gemsCount),
      })
      return
    }
    setQuickAlert(null)
    setQuickDialogOpen(false)
    setQuickSearching(true)
    if (quickTimerRef.current) window.clearTimeout(quickTimerRef.current)
    quickTimerRef.current = window.setTimeout(() => {
      const randomChat = MOCK_CHATS[Math.floor(Math.random() * MOCK_CHATS.length)]
      setQuickSearching(false)
      navigate(`/chats/${randomChat.id}?anonymous=1`)
    }, 1600)
  }

  const handleCancelQuickChat = () => {
    if (quickTimerRef.current) window.clearTimeout(quickTimerRef.current)
    setQuickSearching(false)
  }

  return (
    <div className="relative flex flex-col gap-3.5 pb-16">
      <header className="hidden md:block">
        <h1 className="text-lg font-extrabold text-text-primary">گفتگوها</h1>
        <p className="text-xs text-text-secondary">
          گفتگوهای خصوصی و ارتباط مستقیم با آیدی عمومی کاربران هم‌گپ.
        </p>
      </header>

      <button
        type="button"
        onClick={handleOpenQuickChat}
        className="group relative flex min-h-[70px] w-full items-center justify-between gap-3 overflow-hidden rounded-2xl bg-gradient-to-l from-primary via-[#0D8A87] to-[#134E4A] px-4 py-3.5 text-right text-white shadow-[0_10px_26px_rgba(15,157,154,0.3)] transition-transform duration-150 active:scale-[0.985]"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          style={{ animation: 'shine 2.8s ease-in-out infinite' }}
        />

        <div className="relative flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FDE68A] via-[#F4B942] to-[#D97706] text-[#1C1917] shadow-[0_0_16px_rgba(244,185,66,0.5)]">
            <Zap className="h-5 w-5 fill-current" />
          </span>

          <div className="min-w-0">
            <p className="text-sm font-extrabold sm:text-base">گفتگوی سریع</p>
            <p className="mt-0.5 line-clamp-1 text-xs text-white/85 sm:text-xs">
              اتصال آنی و تصادفی به یک هم‌گپ جدید برای شروع گفتگو
            </p>
          </div>
        </div>

        <span className="relative inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-extrabold backdrop-blur-xs transition-colors group-hover:bg-white/25">
          <span>شروع</span>
          <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        </span>
      </button>

      {/* Client Network Status Row */}
      <div className="flex items-center justify-between px-1">
        <div
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface px-3 py-1 text-xs font-semibold text-text-secondary"
        >
          <span
            className={
              isConnected
                ? 'h-2 w-2 rounded-full bg-success'
                : 'h-2 w-2 animate-pulse rounded-full bg-warning'
            }
          />
          <Wifi className="h-3.5 w-3.5 text-text-muted" />
          <span>{isConnected ? 'متصل' : 'آفلاین • در حال اتصال...'}</span>
        </div>

        <Badge variant="outline" className="border-border text-[11px] text-text-muted">
          {toPersianDigits(visibleChats.length)} گفتگو
        </Badge>
      </div>

      {/* Threads List or Empty State */}
      {visibleChats.length > 0 ? (
        <div className="flex flex-col divide-y divide-border/70 overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
          {visibleChats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => navigate(`/chats/${chat.id}`)}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-right transition-colors hover:bg-surface-elevated/70 active:bg-surface-elevated"
            >
              <div className="relative shrink-0">
                <Avatar
                  name={chat.name}
                  size="lg"
                  className="bg-gradient-to-br from-primary to-primary-hover text-text-on-brand ring-0"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-sm font-extrabold text-text-primary">
                      {chat.name}
                    </span>
                    {chat.isLocked && (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-primary" />
                    )}
                    {chat.isMuted && (
                      <BellOff className="h-3 w-3 shrink-0 text-text-muted" />
                    )}
                  </div>

                  <span className="shrink-0 text-xs font-medium text-text-muted">
                    {chat.lastTime}
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between gap-2">
                  <p dir="auto" className="truncate text-start text-xs text-text-secondary">
                    {chat.lastMessage}
                  </p>

                  {chat.unreadCount > 0 ? (
                    <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-text-on-brand">
                      {toPersianDigits(chat.unreadCount)}
                    </span>
                  ) : (
                    chat.lastMessageSender === 'me' && (
                      <span className="shrink-0">
                        <MessageStatusIcon
                          status={chat.lastMessageStatus}
                          tone="surface"
                        />
                      </span>
                    )
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-4 border-border bg-surface px-5 py-8 text-center">
          {/* Lightweight Brand-Matched Dual Chat Bubbles Illustration */}
          <div className="relative flex h-24 w-32 items-center justify-center" aria-hidden="true">
            <span className="absolute inset-2 rounded-full bg-primary-soft/60 blur-xl" />
            <div className="relative flex h-14 w-16 -translate-x-3 -translate-y-2 items-center justify-center rounded-2xl rounded-bl-sm bg-primary/15 text-primary ring-1 ring-primary/25 motion-safe:animate-[float-gentle_3.6s_ease-in-out_infinite] motion-reduce:animate-none">
              <MessageCircle className="h-6 w-6" />
            </div>
            <div className="relative flex h-14 w-16 translate-x-3 translate-y-2 items-center justify-center rounded-2xl rounded-br-sm bg-accent-soft text-accent ring-1 ring-accent/25 shadow-xs motion-safe:animate-[float-gentle_4.2s_ease-in-out_infinite_400ms] motion-reduce:animate-none">
              <div className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-accent/45" />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-sm font-extrabold text-text-primary sm:text-base">
              هنوز گفتگویی شروع نشده!
            </h2>
            <p className="max-w-xs text-xs leading-relaxed text-text-secondary">
              از بخش کاوش افراد مورد علاقه‌ات رو پیدا کن یا با گفتگوی سریع همین الان با یک هم‌گپ جدید گفتگو کن.
            </p>
          </div>

          <div className="flex w-full max-w-xs flex-col gap-2 pt-1 sm:flex-row">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => navigate('/explore')}
              className="h-11 w-full rounded-full sm:flex-1"
            >
              <Compass className="h-4 w-4" />
              <span>رفتن به کاوش</span>
            </Button>
            <Button
              type="button"
              variant="soft"
              size="md"
              onClick={handleOpenQuickChat}
              className="h-11 w-full rounded-full sm:flex-1"
            >
              <Zap className="h-4 w-4" />
              <span>گفتگوی سریع</span>
            </Button>
          </div>
        </Card>
      )}

      {SHOW_DEMO_TOOLS && (
        <div className="flex justify-center pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setPreviewEmpty((v) => !v)}
            className="text-xs text-text-muted"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {previewEmpty ? 'نمایش گفتگوهای نمونه (تست)' : 'پیش‌نمایش حالت خالی گفتگوها'}
            </span>
          </Button>
        </div>
      )}

      {/* Floating + FAB (Direct Public ID Chat) — portaled to body to avoid page-enter transform jump */}
      {createPortal(
        <div className="pointer-events-none fixed inset-x-0 bottom-22 z-30 md:bottom-8 md:ps-[var(--desktop-sidebar-offset)]">
          <div className="mx-auto flex w-full max-w-lg justify-end px-4 md:max-w-2xl">
            <button
              type="button"
              onClick={() => {
                setDirectChatAlert(null)
                setNewChatOpen(true)
              }}
              aria-label="گفتگوی جدید با آیدی عمومی"
              title="گفتگوی جدید با آیدی عمومی"
              className="animate-btn-pop pointer-events-auto flex h-13 w-13 items-center justify-center rounded-full bg-primary text-text-on-brand shadow-[0_8px_24px_rgba(15,157,154,0.42)] transition-transform hover:scale-105 hover:bg-primary-hover active:scale-95 dark:shadow-[0_8px_24px_rgba(45,212,191,0.35)]"
            >
              <Plus className="h-6 w-6" strokeWidth={2.5} />
            </button>
          </div>
        </div>,
        document.body,
      )}

      {/* Compact Single-Tap Quick Chat Modal */}
      <Dialog
        open={quickDialogOpen}
        onOpenChange={setQuickDialogOpen}
        className="max-w-[340px] p-4"
        title={
          <span className="inline-flex flex-wrap items-center gap-2 text-xs font-extrabold text-text-primary">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-surface-elevated/80 px-2 py-0.5 text-xs font-extrabold tabular-nums text-primary">
              {isPremium ? (
                <>
                  <InfinityIcon className="h-3.5 w-3.5 text-highlight" strokeWidth={2.5} />
                  <span className="text-highlight">
                    {toPersianDigits(dailyRemaining)}/{toPersianDigits(DAILY_GEM_LIMIT)}
                  </span>
                </>
              ) : (
                <span>{toPersianDigits(gemsCount)}</span>
              )}
              <GemIcon size={12} />
            </span>
            <span>روی هر گزینه بزنی، همون لحظه جستجو شروع میشه. ⚡</span>
          </span>
        }
      >
        <div className="flex flex-col gap-1.5">
          {QUICK_CHAT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectQuickOption(opt)}
              className="group flex items-center justify-between gap-2 rounded-xl border border-border bg-surface p-2 text-right transition-all hover:border-primary/45 hover:bg-primary-soft/35 active:scale-[0.985]"
            >
              <div className="flex min-w-0 items-center gap-2">
                {opt.id === 'random' ? (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-highlight-soft text-highlight">
                    <Shuffle className="h-4.5 w-4.5" />
                  </span>
                ) : opt.id === 'boy' ? (
                  <BoyAvatarIcon className="h-9 w-9 shrink-0" />
                ) : (
                  <GirlAvatarIcon className="h-9 w-9 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-text-primary">
                    {opt.title}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {opt.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-elevated px-2 py-0.5 text-xs font-extrabold text-text-primary">
                  <span>{toPersianDigits(opt.cost)}</span>
                  <GemIcon size={11} />
                </span>
                <ChevronLeft className="h-3.5 w-3.5 text-text-muted transition-transform group-hover:-translate-x-0.5 group-hover:text-primary" />
              </div>
            </button>
          ))}

          {quickAlert?.kind === 'daily_limit' && (
            <div className="animate-fade-up mt-1 rounded-xl border border-warning/35 bg-warning/10 px-3 py-2 text-xs font-medium text-text-primary">
              سقف مصرف روزانه ({toPersianDigits(DAILY_GEM_LIMIT)} گوهر) تکمیل شده است؛{' '}
              <span dir="ltr" className="inline-block font-extrabold tabular-nums">
                {resetCountdown}
              </span>{' '}
              تا بازنشانی.
            </div>
          )}

          {quickAlert?.kind === 'insufficient' && quickAlert.shortfall > 0 && (
            <div className="animate-fade-up mt-1 flex items-center justify-between gap-2 rounded-xl border border-warning/35 bg-warning/10 px-3 py-2 text-xs">
              <span className="font-medium text-text-primary">
                موجودی شما {toPersianDigits(quickAlert.shortfall)} گوهر کم دارد
              </span>
              <Button
                type="button"
                variant="soft"
                size="sm"
                onClick={() => {
                  setQuickDialogOpen(false)
                  setGemDrawerOpen(true)
                }}
                className="h-7 shrink-0 rounded-lg bg-highlight-soft px-2.5 text-xs font-extrabold text-highlight"
              >
                افزایش موجودی گوهر
              </Button>
            </div>
          )}
        </div>
      </Dialog>

      {/* Quick Chat Searching Overlay */}
      {quickSearching &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-xs md:ps-[var(--desktop-sidebar-offset)]">
            <Card className="animate-fade-up flex w-full max-w-xs flex-col items-center gap-4 border-primary/30 bg-surface p-6 text-center shadow-overlay">
              <HamGapLoader
                variant="chat-orbit"
                label="در حال پیدا کردن هم‌گپ..."
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCancelQuickChat}
                className="w-full rounded-full text-xs"
              >
                لغو
              </Button>
            </Card>
          </div>,
          document.body,
        )}

      {/* Public ID Direct Chat Dialog */}
      <Dialog
        open={newChatOpen}
        onOpenChange={setNewChatOpen}
        className="max-w-sm"
        title="شروع گفتگوی جدید با آیدی عمومی"
        description="آیدی عمومی (Public ID) کاربر مورد نظرت را وارد کن تا با پرداخت گوهر درخواست گفتگو را ارسال کنی."
      >
        <form onSubmit={handleStartDirectChat} className="mt-3 flex flex-col gap-3">
          <PublicIdInput
            id="direct-chat-public-id"
            autoFocus
            value={publicIdInput}
            onChange={setPublicIdInput}
            matchedUser={findPublicUserExact(publicIdInput)}
            notFound={cleanedId.length >= 3 && !findPublicUserExact(publicIdInput)}
            placeholder="ali_bayat"
          />

          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-surface-elevated/50 px-3 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <span>هزینه شروع گفتگو:</span>
              <span className="inline-flex items-center gap-1 font-extrabold text-primary">
                {toPersianDigits(DIRECT_CHAT_GEM_COST)}
                <GemIcon className="h-4 w-4" />
              </span>
            </div>

            <div className="flex items-center gap-1 text-text-muted">
              <span>موجودی:</span>
              <span className="inline-flex items-center gap-1 font-bold tabular-nums text-text-primary">
                {isPremium ? (
                  <span className="text-highlight">
                    {toPersianDigits(dailyRemaining)}/{toPersianDigits(DAILY_GEM_LIMIT)}
                  </span>
                ) : (
                  toPersianDigits(gemsCount)
                )}
                <GemIcon className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {directChatAlert?.kind === 'daily_limit' && (
            <div className="animate-fade-up rounded-xl border border-warning/35 bg-warning/10 px-3 py-2 text-xs font-medium text-text-primary">
              سقف مصرف روزانه ({toPersianDigits(DAILY_GEM_LIMIT)} گوهر) تکمیل شده است؛{' '}
              <span dir="ltr" className="inline-block font-extrabold tabular-nums">
                {resetCountdown}
              </span>{' '}
              تا بازنشانی.
            </div>
          )}

          {directChatAlert?.kind === 'insufficient' && (
            <div className="animate-fade-up flex items-center justify-between gap-2 rounded-xl border border-warning/35 bg-warning/10 px-3 py-2 text-xs">
              <span className="font-medium text-text-primary">
                موجودی شما {toPersianDigits(directChatAlert.shortfall)} گوهر کم دارد
              </span>
              <Button
                type="button"
                variant="soft"
                size="sm"
                onClick={() => {
                  setNewChatOpen(false)
                  setGemDrawerOpen(true)
                }}
                className="h-7 shrink-0 rounded-lg bg-highlight-soft px-2.5 text-xs font-extrabold text-highlight"
              >
                افزایش موجودی
              </Button>
            </div>
          )}

          <div className="mt-1 flex items-center justify-start gap-2">
            <Button type="submit" disabled={!cleanedId}>
              شروع گفتگو
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setNewChatOpen(false)}
            >
              انصراف
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
