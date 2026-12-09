import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Ban,
  Cake,
  Check,
  ShieldAlert,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Toast } from '@/components/ui/toast'
import { MOCK_CHATS } from '@/features/chats/mockChats'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

const REPORT_REASONS = ['رفتار نامناسب', 'نمایه نامناسب'] as const

export function ChatPeerProfilePage() {
  const { chatId } = useParams<{ chatId: string }>()
  const navigate = useNavigate()

  const thread = useMemo(
    () => MOCK_CHATS.find((c) => c.id === chatId) ?? MOCK_CHATS[0],
    [chatId],
  )

  const [isBlocked, setIsBlocked] = useState(false)
  const [blockDialogOpen, setBlockDialogOpen] = useState(false)
  const [reportDialogOpen, setReportDialogOpen] = useState(false)
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0])
  const [reportNote, setReportNote] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400)
  }

  const handleConfirmBlock = () => {
    setIsBlocked((prev) => {
      const next = !prev
      showToast(
        next ? `${thread.name} مسدود شد` : `مسدودیت ${thread.name} برداشته شد`,
      )
      return next
    })
  }

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault()
    setReportDialogOpen(false)
    setReportNote('')
    showToast('گزارش شما با موفقیت ثبت شد')
  }

  return (
    <div className="relative flex flex-col gap-5 pb-6">
      {/* Top Bar */}
      <div className="flex items-center justify-start">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="بازگشت به گفتگو"
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary active:scale-95"
        >
          <ArrowRight className="h-5 w-5 text-text-primary" />
          <span>بازگشت</span>
        </button>
      </div>

      {/* Toast Pill */}
      <Toast message={toast} />

      {/* Centered Identity Block */}
      <section className="flex flex-col items-center text-center">
        <div className="relative">
          <Avatar
            name={thread.name}
            className="h-24 w-24 rounded-full bg-gradient-to-br from-primary to-primary-hover text-3xl font-extrabold text-text-on-brand ring-0 shadow-[0_10px_28px_rgba(15,157,154,0.32)]"
          />
          {thread.isOnline && !isBlocked && (
            <span
              aria-label="آنلاین"
              className="absolute bottom-1 left-1 h-4 w-4 rounded-full border-2 border-bg bg-success"
            />
          )}
        </div>

        <h1 className="mt-3 text-lg font-extrabold text-text-primary">
          {thread.name}
        </h1>

        <p className="mt-0.5 text-xs font-medium text-text-muted">
          {isBlocked ? (
            'مسدود شده'
          ) : thread.publicId ? (
            <>
              <span dir="ltr" className="inline-block">
                @{thread.publicId}
              </span>
              {' • '}
              {thread.lastSeen}
            </>
          ) : (
            thread.lastSeen
          )}
        </p>
      </section>

      {/* Birthday Pill */}
      {thread.birthDate && (
        <div className="flex justify-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-text-primary shadow-2xs">
            <Cake className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span>
              تاریخ تولد: {thread.birthDate}
              {typeof thread.daysUntilBirthday === 'number' &&
                ` (${toPersianDigits(thread.daysUntilBirthday)} روز مانده به زادروز)`}
            </span>
          </div>
        </div>
      )}

      {/* About Me Card */}
      <Card className="p-4 sm:p-5">
        <h2 className="text-center text-sm font-extrabold text-text-primary">
          درباره من
        </h2>
        <p className="mt-2.5 text-center text-sm leading-relaxed text-text-secondary">
          {thread.bio || 'هنوز توضیحی ثبت نشده است.'}
        </p>
      </Card>

      {/* Safety Actions */}
      <div className="mx-auto mt-1 flex w-full max-w-[230px] flex-col gap-2.5">
        <Button
          type="button"
          variant={isBlocked ? 'outline' : 'destructive'}
          onClick={() => setBlockDialogOpen(true)}
          className="h-11 w-full rounded-full text-xs font-bold sm:text-sm"
        >
          <Ban className="h-4 w-4" />
          <span>{isBlocked ? 'رفع مسدودیت' : 'مسدود کردن'}</span>
        </Button>

        <Button
          type="button"
          variant="accent"
          onClick={() => setReportDialogOpen(true)}
          className="h-11 w-full rounded-full text-xs font-bold sm:text-sm"
        >
          <ShieldAlert className="h-4 w-4" />
          <span>گزارش کردن</span>
        </Button>
      </div>

      {/* Confirm Block / Unblock */}
      <AlertDialog
        open={blockDialogOpen}
        onOpenChange={setBlockDialogOpen}
        title={isBlocked ? `رفع مسدودیت ${thread.name}` : `مسدود کردن ${thread.name}`}
        description={
          isBlocked
            ? `پس از رفع مسدودیت، ${thread.name} می‌تواند دوباره به شما پیام بدهد.`
            : `پس از مسدود کردن، ${thread.name} دیگر نمی‌تواند به شما پیام بدهد یا وضعیت شما را ببیند.`
        }
        confirmText={isBlocked ? 'رفع مسدودیت' : 'مسدود کردن'}
        cancelText="انصراف"
        destructive={!isBlocked}
        onConfirm={handleConfirmBlock}
      />

      {/* Report Reason Dialog */}
      <Dialog
        open={reportDialogOpen}
        onOpenChange={setReportDialogOpen}
        className="max-w-sm"
        title={`گزارش ${thread.name}`}
        description="دلیل گزارش این کاربر را انتخاب کن تا تیم پشتیبانی هم‌گپ بررسی کند."
      >
        <form onSubmit={handleSubmitReport} className="mt-3 flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            {REPORT_REASONS.map((reason) => {
              const selected = reportReason === reason
              return (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setReportReason(reason)}
                  className={cn(
                    'flex items-center justify-between rounded-xl border px-3 py-2 text-right text-xs font-semibold transition-colors',
                    selected
                      ? 'border-accent bg-accent-soft/45 text-text-primary'
                      : 'border-border bg-surface-elevated/40 text-text-secondary hover:bg-surface-elevated',
                  )}
                >
                  <span>{reason}</span>
                  <span
                    className={cn(
                      'flex h-4 w-4 items-center justify-center rounded-full border',
                      selected
                        ? 'border-accent bg-accent text-white'
                        : 'border-border bg-surface',
                    )}
                  >
                    {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                  </span>
                </button>
              )
            })}
          </div>

          <textarea
            rows={2}
            value={reportNote}
            onChange={(e) => setReportNote(e.target.value)}
            placeholder="توضیح تکمیلی (اختیاری)..."
            className="w-full resize-none rounded-xl border border-border bg-surface-elevated/50 px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:bg-surface focus:outline-none"
          />

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReportDialogOpen(false)}
            >
              انصراف
            </Button>
            <Button type="submit" variant="accent">
              ثبت گزارش
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
