import { useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import { ArrowRight, Check, Compass, Heart, MapPin, MessageCircle, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PremiumAvatarRing } from '@/components/ui/premium-avatar-ring'
import { Toast } from '@/components/ui/toast'
import { toPersianDigits } from '@/lib/persian'
import { useToast } from '@/lib/useToast'
import { type LikeProfile, useLikesStore } from '@/stores/useLikesStore'

export function LikesPage() {
  const navigate = useNavigate()
  const likes = useLikesStore((s) => s.likes)
  const acceptLike = useLikesStore((s) => s.acceptLike)
  const rejectLike = useLikesStore((s) => s.rejectLike)

  const { toast, showToast } = useToast(2200)
  const [previewEmpty, setPreviewEmpty] = useState(false)

  const visibleLikes = SHOW_DEMO_TOOLS && previewEmpty ? [] : likes

  const handleAcceptLike = (person: LikeProfile) => {
    acceptLike(person.id)
    navigate(`/chats/${person.chatId}`)
  }

  const handleRejectLike = (person: LikeProfile) => {
    rejectLike(person.id)
    showToast(`پیشنهاد ${person.name} رد شد`)
  }

  return (
    <div className="flex flex-col gap-4 pb-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="بازگشت"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary active:scale-95"
        >
          <ArrowRight className="h-5 w-5 text-text-primary" />
          <span>بازگشت</span>
        </button>

        <div className="flex items-center gap-2">
          <h1 className="truncate text-sm font-extrabold text-text-primary">
            کسانی که تو را پسندیدند
          </h1>
          <Badge variant="muted" className="px-2 text-xs tabular-nums">
            {toPersianDigits(visibleLikes.length)}
          </Badge>
        </div>

        <span className="w-14 shrink-0" aria-hidden="true" />
      </div>

      {SHOW_DEMO_TOOLS && likes.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setPreviewEmpty((v) => !v)}
            className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
          >
            {previewEmpty ? 'نمایش لیست نمونه' : 'پیش‌نمایش حالت خالی'}
          </button>
        </div>
      )}

      {visibleLikes.length > 0 ? (
        <div className="flex flex-col gap-3">
          {visibleLikes.map((person) => (
            <Card key={person.id} className="flex flex-col gap-3 p-3.5 sm:p-4">
              <div className="flex items-start gap-3">
                <PremiumAvatarRing
                  isPremium={Boolean(person.isPremium)}
                  isVerified={Boolean(person.isVerified)}
                >
                  <div className="flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-hover text-sm font-extrabold text-text-on-brand">
                    {person.initials}
                  </div>
                </PremiumAvatarRing>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="text-sm font-extrabold text-text-primary">
                        {person.name}
                      </h2>
                      <Badge variant="muted" className="px-2 text-[11px]">
                        {toPersianDigits(person.age)} ساله
                      </Badge>
                    </div>

                    {person.status === 'accepted' && (
                      <Badge variant="primary" className="gap-1 px-2 py-0.5 text-[11px]">
                        <Check className="h-3 w-3" />
                        <span>تأیید شده</span>
                      </Badge>
                    )}
                  </div>

                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-text-secondary">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span>{person.city}</span>
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-text-muted">
                    {person.bio}
                  </p>
                </div>
              </div>

              {person.status === 'accepted' ? (
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => navigate(`/chats/${person.chatId}`)}
                  className="h-10 w-full rounded-full text-xs font-extrabold"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>ادامه گفتگو</span>
                </Button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => handleAcceptLike(person)}
                    className="h-10 rounded-full text-xs font-extrabold"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>قبول و گفتگو</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRejectLike(person)}
                    className="h-10 rounded-full border border-border text-xs font-bold text-text-secondary hover:bg-danger/10 hover:text-danger"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>رد کردن</span>
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-4 border-border bg-surface px-5 py-8 text-center">
          <div className="relative flex h-24 w-24 items-center justify-center" aria-hidden="true">
            <span className="absolute inset-0 rounded-full bg-accent-soft/45 ring-1 ring-accent/15" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent ring-1 ring-accent/25 shadow-xs motion-safe:animate-[float-gentle_3.8s_ease-in-out_infinite] motion-reduce:animate-none">
              <Heart className="h-6 w-6" />
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-sm font-extrabold text-text-primary sm:text-base">
              هنوز پسندی دریافت نشده
            </h2>
            <p className="max-w-xs text-xs leading-relaxed text-text-secondary">
              با تکمیل نمایه و حضور در بخش کاوش، افراد بیشتری تو را می‌بینند و می‌پسندند.
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => navigate('/explore')}
            className="h-11 rounded-full px-6"
          >
            <Compass className="h-4 w-4" />
            <span>رفتن به کاوش</span>
          </Button>
        </Card>
      )}

      <Toast message={toast} />
    </div>
  )
}
