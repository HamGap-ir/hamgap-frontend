import { useState } from 'react'
import { BellOff, RotateCcw, Trash2 } from 'lucide-react'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { NotificationCard } from '@/features/notifications/NotificationCard'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'
import { useNotificationsStore } from '@/stores/useNotificationsStore'

type FilterTab = 'all' | 'unread'

export function NotificationsPage() {
  const [filter, setFilter] = useState<FilterTab>('all')
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)
  const { items, dismissNotification, clearAll, resolveAction, toggleBlock, resetDemo } =
    useNotificationsStore()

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
              'rounded-xl px-3 py-1.5 text-[11px] font-bold transition-all active:scale-95 sm:px-3.5 sm:text-xs',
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
              'rounded-xl px-3 py-1.5 text-[11px] font-bold transition-all active:scale-95 sm:px-3.5 sm:text-xs',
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
            className="h-8 px-2 text-[11px] text-text-muted hover:bg-accent-soft hover:text-danger sm:px-2.5 sm:text-xs"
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
              onToggleBlock={toggleBlock}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BellOff}
          className="bg-surface"
          title={filter === 'unread' ? 'اعلان خوانده‌نشده‌ای ندارید' : 'اعلانی وجود ندارد'}
          description="پسندها، هدایا و پیام‌های جدید اینجا نمایش داده می‌شوند."
          action={
            import.meta.env.DEV && items.length === 0 ? (
              <Button variant="soft" size="sm" onClick={resetDemo}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>بارگذاری مجدد نمونه اعلان‌ها</span>
              </Button>
            ) : undefined
          }
        />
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
