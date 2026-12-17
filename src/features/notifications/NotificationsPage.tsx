import { useState } from 'react'
import { BellOff, CheckCheck, RotateCcw, Trash2 } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { NotificationCard } from '@/features/notifications/NotificationCard'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'
import { useBlockedUsersStore } from '@/stores/useBlockedUsersStore'
import { useNotificationsStore } from '@/stores/useNotificationsStore'

type FilterTab = 'all' | 'unread'

export function NotificationsPage() {
  const [filter, setFilter] = useState<FilterTab>('all')
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)
  const { items, dismissNotification, clearAll, resolveAction, toggleBlock, resetDemo } =
    useNotificationsStore(
      useShallow((s) => ({
        items: s.items,
        dismissNotification: s.dismissNotification,
        clearAll: s.clearAll,
        resolveAction: s.resolveAction,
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
              {filter === 'unread' ? 'همه اعلان‌ها خوانده شدند' : 'اعلانی وجود ندارد'}
            </h2>
            <p className="max-w-xs text-xs leading-relaxed text-text-secondary">
              پسندها، هدایا و پیام‌های جدید اینجا نمایش داده می‌شوند.
            </p>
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
    </div>
  )
}
