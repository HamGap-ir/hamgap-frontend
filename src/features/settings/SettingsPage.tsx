import { useState } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ShieldBan,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Toast } from '@/components/ui/toast'
import { toPersianDigits } from '@/lib/persian'
import { useToast } from '@/lib/useToast'
import { useBlockedUsersStore } from '@/stores/useBlockedUsersStore'

export function SettingsPage() {
  const navigate = useNavigate()
  const blockedCount = useBlockedUsersStore((s) => s.blockedUsers.length)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const { toast, showToast } = useToast(2400)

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

        <h1 className="truncate text-sm font-extrabold text-text-primary">
          تنظیمات
        </h1>

        <span className="w-14 shrink-0" aria-hidden="true" />
      </div>

      {/* Main Settings Rows */}
      <Card className="flex flex-col divide-y divide-border/70 overflow-hidden p-0">
        <button
          type="button"
          onClick={() => navigate('/settings/blocked')}
          className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-start transition-colors hover:bg-surface-elevated/70 active:bg-surface-elevated"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
              <ShieldBan className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-text-primary sm:text-sm">
                کاربران مسدودشده
              </p>
              <p className="text-xs text-text-muted">
                مشاهده و رفع مسدودیت کاربران
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Badge variant="muted" className="px-2 text-xs tabular-nums">
              {toPersianDigits(blockedCount)}
            </Badge>
            <ChevronLeft className="h-4 w-4 text-text-muted" />
          </div>
        </button>
      </Card>

      {/* Account Deletion */}
      <Card className="overflow-hidden p-0">
        <button
          type="button"
          onClick={() => setDeleteDialogOpen(true)}
          className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-start transition-colors hover:bg-danger/10 active:bg-danger/15"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
              <Trash2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-danger sm:text-sm">حذف حساب کاربری</p>
              <p className="text-xs text-text-muted">
                حذف دائمی پروفایل، گفتگوها و اطلاعات حساب
              </p>
            </div>
          </div>
          <ChevronLeft className="h-4 w-4 shrink-0 text-danger/70" />
        </button>
      </Card>

      {/* Confirm Delete Account */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="حذف دائمی حساب کاربری"
        description="با حذف حساب، تمام تصاویر، اطلاعات پروفایل، گوهرها و گفتگوهای شما برای همیشه پاک می‌شوند و قابل بازگشت نیستند."
        confirmText="حذف حساب"
        cancelText="انصراف"
        destructive
        onConfirm={() => {
          showToast('درخواست حذف حساب ثبت شد (نمایشی)')
        }}
      />

      <Toast message={toast} />
    </div>
  )
}
