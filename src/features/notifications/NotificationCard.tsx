import {
  Ban,
  Crown,
  Gift,
  Heart,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
  Unlock,
  User,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { AppNotification } from '@/features/notifications/types'
import { cn } from '@/lib/cn'

interface NotificationCardProps {
  notification: AppNotification
  onDismiss: (id: string) => void
  onResolveAction: (id: string, statusLabel: string) => void
  onToggleBlock: (id: string) => void
  onStartChat: (notification: AppNotification) => void
  onRequestRefund: (notification: AppNotification) => void
  onRequestRegift: (notification: AppNotification) => void
}

function NotificationLeadingVisual({ notification }: { notification: AppNotification }) {
  switch (notification.type) {
    case 'like':
    case 'chat_started':
      return (
        <div
          className={cn(
            'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border text-sm font-extrabold transition',
            notification.isBlocked
              ? 'bg-surface-elevated text-text-muted opacity-65'
              : 'bg-primary-soft text-primary',
          )}
        >
          {notification.actorInitial}
          <span
            className={cn(
              'absolute -bottom-0.5 -left-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface text-white',
              notification.isBlocked
                ? 'bg-text-muted'
                : notification.type === 'like'
                  ? 'bg-accent'
                  : 'bg-primary',
            )}
          >
            {notification.isBlocked ? (
              <Ban className="h-2.5 w-2.5" />
            ) : notification.type === 'like' ? (
              <Heart className="h-2.5 w-2.5 fill-current" />
            ) : (
              <MessageCircle className="h-2.5 w-2.5" />
            )}
          </span>
        </div>
      )

    case 'gift_received':
      return (
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-highlight-soft text-highlight">
          <Crown className="h-5 w-5" />
        </div>
      )

    case 'gift_unclaimed':
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-text-secondary">
          <Gift className="h-5 w-5" />
        </div>
      )

    case 'restriction':
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-danger">
          <ShieldAlert className="h-5 w-5" />
        </div>
      )
  }
}

function NotificationMessage({ notification }: { notification: AppNotification }) {
  const blockedNameClass = notification.isBlocked
    ? 'font-bold text-text-muted line-through decoration-text-muted/70'
    : 'font-extrabold text-primary'

  switch (notification.type) {
    case 'like':
      return (
        <p className="text-sm leading-relaxed text-text-primary">
          <span className={blockedNameClass}>{notification.actorName}</span> شما را پسندید.
        </p>
      )

    case 'gift_received':
      return (
        <p className="text-sm leading-relaxed text-text-primary">
          <span className="font-extrabold text-primary">{notification.actorName}</span> برای شما اشتراک ویژه{' '}
          <span className="font-bold text-highlight">{notification.planDuration}</span> خرید.
        </p>
      )

    case 'gift_unclaimed':
      return (
        <p className="text-sm leading-relaxed text-text-primary">
          <span className="font-extrabold text-primary">{notification.actorName}</span> اشتراک اهدایی شما ({notification.planDuration}) را فعال نکرد.
        </p>
      )

    case 'restriction':
      return (
        <p className="text-sm leading-relaxed text-text-primary">
          شما به علت <span className="font-bold text-danger">{notification.reason}</span> به مدت{' '}
          <span className="font-bold">{notification.duration}</span> از دسترسی محروم شدید.
        </p>
      )

    case 'chat_started':
      return (
        <p className="text-sm leading-relaxed text-text-primary">
          گفتگوی شما با <span className={blockedNameClass}>{notification.actorName}</span> شروع شد.
        </p>
      )
  }
}

export function NotificationCard({
  notification,
  onDismiss,
  onResolveAction,
  onToggleBlock,
  onStartChat,
  onRequestRefund,
  onRequestRegift,
}: NotificationCardProps) {
  const navigate = useNavigate()

  return (
    <Card
      className={cn(
        'relative flex flex-col gap-3 p-3.5 transition-colors',
        !notification.isRead && !notification.isBlocked && 'border-primary/35 bg-primary-soft/15',
        notification.isBlocked && 'border-border/80 bg-surface-elevated/45',
        notification.type === 'restriction' && 'border-danger/30 bg-accent-soft/15',
      )}
    >
      <div className="flex items-start gap-3">
        <NotificationLeadingVisual notification={notification} />

        <div className="min-w-0 flex-1 pe-7">
          <NotificationMessage notification={notification} />
          <div className="mt-1 flex items-center gap-2">
            <span className="text-xs text-text-muted">{notification.createdAt}</span>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label="بستن اعلان"
          onClick={() => onDismiss(notification.id)}
          className="absolute top-2.5 end-2.5 h-7 w-7 rounded-full text-text-muted before:absolute before:-inset-2 before:content-[''] hover:bg-surface-elevated hover:text-text-primary"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      {notification.isBlocked ? (
        <div className="flex items-center justify-between gap-2 ps-0 sm:ps-14">
          <Badge variant="muted" className="gap-1">
            <Ban className="h-3 w-3" />
            <span>مسدود شده</span>
          </Badge>

          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={() => onToggleBlock(notification.id)}
          >
            <Unlock className="h-3 w-3 text-primary" />
            <span>رفع مسدودیت</span>
          </Button>
        </div>
      ) : notification.chatStarted ? (
        <div className="flex items-center justify-start ps-0 sm:ps-14">
          <Button
            variant="soft"
            size="sm"
            className="h-8 px-3 text-xs font-bold"
            onClick={() => navigate(`/chats/${notification.chatId ?? 'ali-bayat'}`)}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>ادامه گفتگو</span>
          </Button>
        </div>
      ) : notification.actionTaken ? (
        <div className="flex items-center justify-start ps-0 sm:ps-14">
          <Badge variant="muted">{notification.actionTaken}</Badge>
        </div>
      ) : (
        <NotificationActions
          notification={notification}
          onResolveAction={onResolveAction}
          onToggleBlock={onToggleBlock}
          onStartChat={() => onStartChat(notification)}
          onRequestRefund={() => onRequestRefund(notification)}
          onRequestRegift={() => onRequestRegift(notification)}
        />
      )}
    </Card>
  )
}

function NotificationActions({
  notification,
  onResolveAction,
  onToggleBlock,
  onStartChat,
  onRequestRefund,
  onRequestRegift,
}: {
  notification: AppNotification
  onResolveAction: (id: string, statusLabel: string) => void
  onToggleBlock: (id: string) => void
  onStartChat: () => void
  onRequestRefund: () => void
  onRequestRegift: () => void
}) {
  switch (notification.type) {
    case 'like':
      return (
        <div className="flex flex-wrap items-center gap-1.5 ps-0 sm:ps-14">
          <Button
            variant="soft"
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={() => onResolveAction(notification.id, 'نمایه مشاهده شد')}
          >
            <User className="h-3 w-3" />
            <span>مشاهده نمایه</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={onStartChat}
          >
            <MessageCircle className="h-3 w-3" />
            <span>شروع گفتگو</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-danger hover:bg-accent-soft hover:text-danger"
            onClick={() => onToggleBlock(notification.id)}
          >
            <Ban className="h-3 w-3" />
            <span>مسدود کردن</span>
          </Button>
        </div>
      )

    case 'gift_received':
      return (
        <div className="flex flex-wrap items-center gap-1.5 ps-0 sm:ps-14">
          <Button
            variant="primary"
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => onResolveAction(notification.id, 'اشتراک فعال شد')}
          >
            <Crown className="h-3 w-3" />
            <span>فعالسازی</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => onResolveAction(notification.id, 'هدیه رد شد')}
          >
            <span>رد کردن</span>
          </Button>
        </div>
      )

    case 'gift_unclaimed':
      return (
        <div className="flex flex-wrap items-center gap-1.5 ps-0 sm:ps-14">
          <Button
            variant="primary"
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={() => onResolveAction(notification.id, 'برای خودتان فعال شد')}
          >
            <span>فعالسازی برای خودم</span>
          </Button>
          <Button
            variant="soft"
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={onRequestRegift}
          >
            <span>اهدا به دیگری</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2.5 text-xs"
            onClick={onRequestRefund}
          >
            <RotateCcw className="h-3 w-3" />
            <span>بازپرداخت</span>
          </Button>
        </div>
      )

    case 'chat_started':
      return (
        <div className="flex flex-wrap items-center gap-1.5 ps-0 sm:ps-14">
          <Button
            variant="primary"
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={onStartChat}
          >
            <MessageCircle className="h-3 w-3" />
            <span>ورود به گفتگو</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-danger hover:bg-accent-soft hover:text-danger"
            onClick={() => onToggleBlock(notification.id)}
          >
            <Ban className="h-3 w-3" />
            <span>مسدود کردن</span>
          </Button>
        </div>
      )

    case 'restriction':
      return null
  }
}
