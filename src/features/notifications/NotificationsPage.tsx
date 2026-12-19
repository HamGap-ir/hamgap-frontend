import { useState } from 'react'
import { BellOff, CheckCheck, Clock, RotateCcw, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { SuccessCheck } from '@/components/animations/success-check'
import { PublicIdInput } from '@/components/PublicIdInput'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/input'
import { Toast } from '@/components/ui/toast'
import { findPublicUserExact } from '@/features/gems/mockRecipients'
import { NotificationCard } from '@/features/notifications/NotificationCard'
import type { AppNotification } from '@/features/notifications/types'
import { cn } from '@/lib/cn'
import { toLatinDigits, toPersianDigits } from '@/lib/persian'
import { useToast } from '@/lib/useToast'
import { useBlockedUsersStore } from '@/stores/useBlockedUsersStore'
import { useNotificationsStore } from '@/stores/useNotificationsStore'

type FilterTab = 'all' | 'unread'

function formatCardInput(raw: string): string {
  const digits = toLatinDigits(raw).replace(/\D/g, '').slice(0, 16)
  const parts: string[] = []
  for (let i = 0; i < digits.length; i += 4) {
    parts.push(toPersianDigits(digits.slice(i, i + 4)))
  }
  return parts.join(' - ')
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<FilterTab>('all')
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)
  const [refundTarget, setRefundTarget] = useState<AppNotification | null>(null)
  const [refundCard, setRefundCard] = useState('')
  const [refundError, setRefundError] = useState<string | undefined>()
  const [refundSuccess, setRefundSuccess] = useState<{
    cardLast4: string
    refCode: string
  } | null>(null)

  const [regiftTarget, setRegiftTarget] = useState<AppNotification | null>(null)
  const [regiftPublicId, setRegiftPublicId] = useState('')

  const { toast, showToast } = useToast(2400)

  const {
    items,
    dismissNotification,
    clearAll,
    resolveAction,
    markChatStarted,
    toggleBlock,
    resetDemo,
  } = useNotificationsStore(
    useShallow((s) => ({
      items: s.items,
      dismissNotification: s.dismissNotification,
      clearAll: s.clearAll,
      resolveAction: s.resolveAction,
      markChatStarted: s.markChatStarted,
      toggleBlock: s.toggleBlock,
      resetDemo: s.resetDemo,
    })),
  )
  const blockUser = useBlockedUsersStore((s) => s.blockUser)
  const unblockUser = useBlockedUsersStore((s) => s.unblockUser)

  const handleToggleBlock = (id: string) => {
    const target = items.find((item) => item.id === id)
    if (target && 'actorName' in target) {
      if (target.isBlocked) {
        unblockUser(`notif-${target.id}`)
      } else {
        blockUser({
          id: `notif-${target.id}`,
          name: target.actorName,
        })
      }
    }
    toggleBlock(id)
  }

  const handleStartChat = (notification: AppNotification) => {
    markChatStarted(notification.id)
    navigate(`/chats/${notification.chatId ?? 'ali-bayat'}`)
  }

  const handleSubmitRefund = () => {
    if (!refundTarget) return
    const rawDigits = toLatinDigits(refundCard).replace(/\D/g, '')
    if (rawDigits.length !== 16) {
      setRefundError('لطفاً شماره کارت ۱۶ رقمی معتبر وارد کنید.')
      return
    }
    resolveAction(refundTarget.id, 'درخواست بازپرداخت ثبت شد — واریز طی ۲۴ تا ۷۲ ساعت')
    setRefundTarget(null)
    setRefundCard('')
    setRefundError(undefined)
    setRefundSuccess({
      cardLast4: toPersianDigits(rawDigits.slice(-4)),
      refCode: `RF-${rawDigits.slice(-4)}${String(Date.now()).slice(-2)}`,
    })
  }

  const cleanedRegiftId = toLatinDigits(regiftPublicId).trim().replace(/^@+/, '')
  const matchedRegiftUser = findPublicUserExact(regiftPublicId)

  const handleSubmitRegift = () => {
    if (!regiftTarget || !matchedRegiftUser) return
    resolveAction(regiftTarget.id, `به @${matchedRegiftUser.publicId} اهدا شد`)
    setRegiftTarget(null)
    setRegiftPublicId('')
    showToast(`هدیه برای ${matchedRegiftUser.name} ارسال شد`)
  }

  const unreadCount = items.filter((item) => !item.isRead).length
  const visibleItems =
    filter === 'unread' ? items.filter((item) => !item.isRead) : items

  const handleClearAllClick = () => {
    if (unreadCount === 0) {
      clearAll()
      return
    }
    setConfirmClearOpen(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="hidden items-center justify-between gap-2 md:flex">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-extrabold text-text-primary">اعلان‌ها</h1>
          {unreadCount > 0 && (
            <Badge variant="accent">{toPersianDigits(unreadCount)} جدید</Badge>
          )}
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={cn(
              'rounded-xl px-3 py-1.5 text-xs font-bold transition-all active:scale-95 sm:px-3.5 sm:text-xs',
              filter === 'all'
                ? 'bg-primary text-text-on-brand shadow-xs'
                : 'bg-surface text-text-secondary hover:bg-surface-elevated',
            )}
          >
            همه ({toPersianDigits(items.length)})
          </button>

          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={cn(
              'rounded-xl px-3 py-1.5 text-xs font-bold transition-all active:scale-95 sm:px-3.5 sm:text-xs',
              filter === 'unread'
                ? 'bg-primary text-text-on-brand shadow-xs'
                : 'bg-surface text-text-secondary hover:bg-surface-elevated',
            )}
          >
            خوانده‌نشده ({toPersianDigits(unreadCount)})
          </button>
        </div>

        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAllClick}
            className="h-8 px-2 text-xs text-text-muted hover:bg-accent-soft hover:text-danger sm:px-2.5 sm:text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>پاک کردن همه</span>
          </Button>
        )}
      </div>

      {visibleItems.length > 0 ? (
        <div className="flex flex-col gap-3">
          {visibleItems.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onDismiss={dismissNotification}
              onResolveAction={resolveAction}
              onToggleBlock={handleToggleBlock}
              onStartChat={handleStartChat}
              onRequestRefund={(n) => {
                setRefundTarget(n)
                setRefundCard('')
                setRefundError(undefined)
              }}
              onRequestRegift={(n) => {
                setRegiftTarget(n)
                setRegiftPublicId('')
              }}
            />
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-4 border-border bg-surface px-5 py-8 text-center">
          <div className="relative flex h-24 w-24 items-center justify-center" aria-hidden="true">
            <span
              className={cn(
                'absolute inset-0 rounded-full ring-1',
                filter === 'unread'
                  ? 'bg-success/10 ring-success/15'
                  : 'bg-primary-soft/50 ring-primary/15',
              )}
            />
            <span
              className={cn(
                'relative flex h-14 w-14 items-center justify-center rounded-full ring-1 shadow-xs motion-safe:animate-[float-gentle_3.8s_ease-in-out_infinite] motion-reduce:animate-none',
                filter === 'unread'
                  ? 'bg-success/15 text-success ring-success/25'
                  : 'bg-primary/12 text-primary ring-primary/25',
              )}
            >
              {filter === 'unread' ? (
                <CheckCheck className="h-7 w-7" />
              ) : (
                <BellOff className="h-7 w-7" />
              )}
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-sm font-extrabold text-text-primary sm:text-base">
              {filter === 'unread' ? 'همه اعلان‌ها خوانده شدند' : 'هنوز اعلانی وجود ندارد'}
            </h2>
          </div>

          {import.meta.env.DEV && items.length === 0 && (
            <Button
              type="button"
              variant="soft"
              size="md"
              onClick={resetDemo}
              className="h-11 rounded-full px-5"
            >
              <RotateCcw className="h-4 w-4" />
              <span>بارگذاری مجدد نمونه اعلان‌ها</span>
            </Button>
          )}
        </Card>
      )}

      {/* Refund Bank Details Dialog */}
      <Dialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => {
          if (!open) setRefundTarget(null)
        }}
        className="max-w-sm"
        title="درخواست بازپرداخت"
        description="اطلاعات کارت بانکی خود را وارد کنید تا مبلغ اشتراک اهدایی به حساب شما برگردانده شود."
        footer={
          <>
            <Button type="button" variant="primary" onClick={handleSubmitRefund}>
              ثبت درخواست بازپرداخت
            </Button>
            <Button type="button" variant="outline" onClick={() => setRefundTarget(null)}>
              انصراف
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Field label="شماره کارت ۱۶ رقمی" htmlFor="refund-card-number">
            <Input
              id="refund-card-number"
              dir="ltr"
              inputMode="numeric"
              autoFocus
              data-autofocus=""
              value={formatCardInput(refundCard)}
              onChange={(e) => {
                setRefundCard(toLatinDigits(e.target.value).replace(/\D/g, '').slice(0, 16))
                if (refundError) setRefundError(undefined)
              }}
              placeholder="۶۲۱۹ - ۸۶۱۹ - ۴۵۱۲ - ۷۸۹۰"
              className="text-center tracking-wider tabular-nums"
            />
          </Field>

          {refundError && <p className="text-xs font-semibold text-danger">{refundError}</p>}

          <div className="flex items-start gap-2 rounded-xl border border-border bg-surface-elevated/55 px-3 py-2 text-xs leading-relaxed text-text-secondary">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>مبلغ پس از بررسی طی ۲۴ تا ۷۲ ساعت کاری به کارت شما واریز می‌شود.</span>
          </div>
        </div>
      </Dialog>

      {/* Refund Request Submitted Confirmation Dialog */}
      <Dialog
        open={Boolean(refundSuccess)}
        onOpenChange={(open) => {
          if (!open) setRefundSuccess(null)
        }}
        className="max-w-sm"
      >
        {refundSuccess && (
          <div className="flex flex-col items-center gap-4 pt-2 text-center">
            <SuccessCheck
              key={refundSuccess.refCode}
              size="lg"
              className="mx-auto"
            />

            <div className="space-y-1.5">
              <h2 className="text-base font-extrabold text-text-primary">
                درخواست بازپرداخت با موفقیت ثبت شد
              </h2>
              <p className="text-xs leading-relaxed text-text-secondary">
                درخواست شما ارسال شد. پس از بررسی و تایید، مبلغ طی ۲۴ تا ۷۲ ساعت کاری به شماره کارت منتهی به{' '}
                <span className="font-bold text-text-primary tabular-nums">
                  {refundSuccess.cardLast4}
                </span>{' '}
                واریز شده و نتیجه به شما اطلاع داده می‌شود.
              </p>
            </div>

            <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface-elevated/55 px-3.5 py-2.5 text-xs">
              <span className="text-text-muted">کد پیگیری</span>
              <span dir="ltr" className="font-mono font-bold text-primary">
                {refundSuccess.refCode}
              </span>
            </div>

            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={() => setRefundSuccess(null)}
            >
              متوجه شدم
            </Button>
          </div>
        )}
      </Dialog>

      {/* Re-gift to Another User Dialog */}
      <Dialog
        open={Boolean(regiftTarget)}
        onOpenChange={(open) => {
          if (!open) setRegiftTarget(null)
        }}
        className="max-w-sm"
        title="اهدا اشتراک به کاربر دیگر"
        description="شناسه عمومی (Public ID) کاربری که می‌خواهید این اشتراک را به او هدیه دهید وارد کنید."
        footer={
          <>
            <Button
              type="button"
              variant="primary"
              disabled={!matchedRegiftUser}
              onClick={handleSubmitRegift}
            >
              ارسال هدیه
            </Button>
            <Button type="button" variant="outline" onClick={() => setRegiftTarget(null)}>
              انصراف
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <PublicIdInput
            id="regift-public-id"
            autoFocus
            label="شناسه عمومی گیرنده"
            value={regiftPublicId}
            onChange={setRegiftPublicId}
            matchedUser={matchedRegiftUser}
            notFound={cleanedRegiftId.length >= 3 && !matchedRegiftUser}
            placeholder="ali_bayat"
          />
        </div>
      </Dialog>

      <AlertDialog
        open={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        title="پاک کردن همه اعلان‌ها"
        description={`شما ${toPersianDigits(unreadCount)} اعلان خوانده‌نشده دارید. مطمئنید که می‌خواهید همه اعلان‌ها پاک شوند؟`}
        confirmText="بله، پاک کن"
        cancelText="انصراف"
        destructive
        onConfirm={clearAll}
      />

      <Toast message={toast} />
    </div>
  )
}
