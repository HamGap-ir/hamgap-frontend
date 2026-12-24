import { useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import { ArrowRight, ShieldBan, UserCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Toast } from '@/components/ui/toast'
import { toPersianDigits } from '@/lib/persian'
import { useToast } from '@/lib/useToast'
import { type BlockedUser, useBlockedUsersStore } from '@/stores/useBlockedUsersStore'

export function BlockedUsersPage() {
  const navigate = useNavigate()
  const blockedUsers = useBlockedUsersStore((s) => s.blockedUsers)
  const unblockUser = useBlockedUsersStore((s) => s.unblockUser)

  const [unblockTarget, setUnblockTarget] = useState<BlockedUser | null>(null)
  const [previewEmpty, setPreviewEmpty] = useState(false)
  const { toast, showToast } = useToast(2400)

  const visibleBlockedUsers = SHOW_DEMO_TOOLS && previewEmpty ? [] : blockedUsers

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
            کاربران مسدودشده
          </h1>
          <Badge variant="muted" className="px-2 text-xs tabular-nums">
            {toPersianDigits(visibleBlockedUsers.length)}
          </Badge>
        </div>

        <span className="w-14 shrink-0" aria-hidden="true" />
      </div>

      {SHOW_DEMO_TOOLS && blockedUsers.length > 0 && (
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

      {visibleBlockedUsers.length > 0 ? (
        <Card className="flex flex-col divide-y divide-border/70 overflow-hidden p-0">
          {visibleBlockedUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between gap-2.5 px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar
                  name={user.name}
                  size="md"
                  className="bg-surface-elevated text-text-primary ring-1 ring-border"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-text-primary sm:text-sm">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-text-muted">
                    {user.publicId ? (
                      <span dir="ltr" className="inline-block">
                        @{user.publicId}
                      </span>
                    ) : null}
                    {user.publicId ? ' • ' : ''}
                    {user.blockedAtLabel}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="soft"
                size="sm"
                onClick={() => setUnblockTarget(user)}
                className="h-8 shrink-0 rounded-full px-3 text-xs"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>رفع مسدودیت</span>
              </Button>
            </div>
          ))}
        </Card>
      ) : (
        <Card className="flex flex-col items-center gap-4 border-border bg-surface px-5 py-8 text-center">
          <div
            className="relative flex w-44 flex-col gap-2 rounded-2xl border border-dashed border-border/80 bg-surface-elevated/35 p-3"
            aria-hidden="true"
          >
            <div className="flex items-center gap-2 opacity-45">
              <span className="h-6 w-6 shrink-0 rounded-full bg-border" />
              <div className="flex flex-1 flex-col gap-1">
                <span className="h-2 w-16 rounded-full bg-border" />
                <span className="h-1.5 w-10 rounded-full bg-border/80" />
              </div>
            </div>
            <div className="flex items-center gap-2 opacity-30">
              <span className="h-6 w-6 shrink-0 rounded-full bg-border" />
              <div className="flex flex-1 flex-col gap-1">
                <span className="h-2 w-14 rounded-full bg-border" />
                <span className="h-1.5 w-8 rounded-full bg-border/80" />
              </div>
            </div>
            <span className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-text-muted ring-1 ring-border shadow-xs">
              <ShieldBan className="h-5 w-5" />
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-sm font-extrabold text-text-primary sm:text-base">
              هیچ کاربری را مسدود نکرده‌ای
            </h2>
            <p className="max-w-xs text-xs leading-relaxed text-text-secondary">
              کاربرانی که از گفتگو یا اعلان‌ها مسدود کنی، در این لیست قرار می‌گیرند و هر زمان بخواهی می‌توانی رفع مسدودیت کنی.
            </p>
          </div>
        </Card>
      )}

      <AlertDialog
        open={Boolean(unblockTarget)}
        onOpenChange={(open) => {
          if (!open) setUnblockTarget(null)
        }}
        title="رفع مسدودیت کاربر"
        description={
          unblockTarget
            ? `آیا می‌خواهید مسدودیت ${unblockTarget.name} را بردارید؟ پس از آن امکان ارسال پیام برای شما وجود خواهد داشت.`
            : ''
        }
        confirmText="رفع مسدودیت"
        cancelText="انصراف"
        onConfirm={() => {
          if (!unblockTarget) return
          unblockUser(unblockTarget.id)
          showToast(`مسدودیت ${unblockTarget.name} برداشته شد`)
          setUnblockTarget(null)
        }}
      />

      <Toast message={toast} />
    </div>
  )
}
