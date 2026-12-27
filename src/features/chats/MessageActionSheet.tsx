import { useEffect, useState } from 'react'
import {
  CheckSquare,
  Copy,
  MoreHorizontal,
  Pencil,
  Reply,
  RotateCw,
  Trash2,
} from 'lucide-react'
import { EmojiPicker } from '@/features/chats/EmojiPicker'
import { MessageStatusIcon } from '@/features/chats/MessageStatusIcon'
import { VoiceMessagePlayer } from '@/features/chats/VoiceMessagePlayer'
import type { ChatMessage } from '@/features/chats/types'
import { cn } from '@/lib/cn'

const PRIMARY_REACTIONS = ['😂', '😎', '❤️', '👍', '🙏']

interface MessageActionSheetProps {
  message: ChatMessage | null
  onClose: () => void
  onReact: (messageId: string, emoji: string) => void
  onReply: (message: ChatMessage) => void
  onCopy: (message: ChatMessage) => void
  onEdit: (message: ChatMessage) => void
  onSelect: (messageId: string) => void
  onDelete: (messageId: string) => void
  onRetry?: (messageId: string) => void
  onCancelFailed?: (messageId: string) => void
}

export function MessageActionSheet({
  message,
  onClose,
  onReact,
  onReply,
  onCopy,
  onEdit,
  onSelect,
  onDelete,
  onRetry,
  onCancelFailed,
}: MessageActionSheetProps) {
  const [pickerForId, setPickerForId] = useState<string | null>(null)
  const showFullPicker = Boolean(message && pickerForId === message.id)

  useEffect(() => {
    if (!message) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [message, onClose])

  if (!message) return null

  const isMe = message.sender === 'me'
  const isFailed = isMe && message.status === 'failed'
  const reactedSet = new Set(
    (message.reactions ?? []).filter((r) => r.reactedByMe).map((r) => r.emoji),
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="عملیات پیام"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs md:ps-[var(--desktop-sidebar-offset)]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'animate-fade-up flex w-full max-w-sm flex-col gap-2.5 [animation-duration:150ms]',
          isMe ? 'items-start' : 'items-end',
        )}
      >
        {/* Emoji Reaction Bar — hidden for failed messages */}
        {!isFailed && (
          <div className="rounded-2xl border border-border bg-surface/95 p-1.5 shadow-overlay backdrop-blur-md">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPickerForId((prev) => (prev === message.id ? null : message.id))}
                aria-label="همه واکنش‌ها"
                title="همه ایموجی‌ها"
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-surface-elevated',
                  showFullPicker && 'bg-primary-soft text-primary',
                )}
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>

              {PRIMARY_REACTIONS.map((emoji, idx) => (
                <button
                  key={emoji}
                  type="button"
                  style={{ animationDelay: `${idx * 25}ms` }}
                  onClick={() => {
                    onReact(message.id, emoji)
                    onClose()
                  }}
                  className={cn(
                    'animate-reaction-pop flex h-9 w-9 items-center justify-center rounded-xl text-lg transition-transform hover:scale-115 active:scale-95',
                    reactedSet.has(emoji)
                      ? 'bg-primary-soft ring-1 ring-primary/40'
                      : 'hover:bg-surface-elevated',
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Full Unicode Emoji Picker for Reactions */}
        {showFullPicker ? (
          <EmojiPicker
            className="w-full shadow-overlay"
            maxHeightClass="h-56"
            onSelect={(emoji) => {
              onReact(message.id, emoji)
              onClose()
            }}
          />
        ) : (
          <>
            {/* Focused Actual Message Bubble */}
            <div
              className={cn(
                'max-w-[85%] px-3.5 py-2 text-start shadow-overlay',
                isMe
                  ? 'rounded-2xl rounded-tr-sm bg-primary text-text-on-brand'
                  : 'rounded-2xl rounded-tl-sm border border-border bg-surface text-text-primary',
              )}
            >
              {message.replyTo && (
                <div
                  className={cn(
                    'mb-1.5 rounded-lg border-r-2 px-2.5 py-1 text-start',
                    isMe
                      ? 'border-text-on-brand/45 bg-text-on-brand/10 text-text-on-brand/90'
                      : 'border-primary bg-surface-elevated/80 text-text-secondary',
                  )}
                >
                  <p className="text-xs font-bold">{message.replyTo.senderName}</p>
                  <p dir="auto" className="line-clamp-1 text-start text-xs opacity-85">
                    {message.replyTo.text}
                  </p>
                </div>
              )}

              {message.voice ? (
                <VoiceMessagePlayer voice={message.voice} isMe={isMe} />
              ) : message.image ? (
                <div className="flex flex-col gap-1.5">
                  <img
                    src={message.image.url}
                    alt={message.image.caption ?? 'تصویر ارسال‌شده'}
                    className="max-h-44 w-full rounded-xl object-cover"
                  />
                  {message.image.caption && (
                    <p
                      dir="auto"
                      className="text-start text-xs leading-relaxed [unicode-bidi:plaintext]"
                    >
                      {message.image.caption}
                    </p>
                  )}
                </div>
              ) : (
                <p
                  dir="auto"
                  className="whitespace-pre-wrap break-words text-start text-sm leading-relaxed [unicode-bidi:plaintext]"
                >
                  {message.text}
                </p>
              )}

              <div
                className={cn(
                  'mt-1 flex items-center justify-end gap-1 text-xs',
                  isMe ? 'text-text-on-brand/75' : 'text-text-muted',
                )}
              >
                {message.edited && <span>ویرایش‌شده</span>}
                <span>{message.time}</span>
                {isMe && <MessageStatusIcon status={message.status} />}
              </div>
            </div>

            {/* Action Menu Card */}
            <div className="w-56 overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-overlay">
              {isFailed ? (
                <>
                  <ActionButton
                    icon={RotateCw}
                    label="تلاش مجدد برای ارسال"
                    onClick={() => {
                      onRetry?.(message.id)
                      onClose()
                    }}
                  />
                  {message.text && (
                    <ActionButton
                      icon={Copy}
                      label="کپی"
                      onClick={() => {
                        onCopy(message)
                        onClose()
                      }}
                    />
                  )}
                  <div className="border-t border-border/70" />
                  <ActionButton
                    icon={Trash2}
                    label="لغو ارسال"
                    danger
                    onClick={() => {
                      onCancelFailed?.(message.id)
                      onClose()
                    }}
                  />
                </>
              ) : (
                <>
                  <ActionButton
                    icon={Reply}
                    label="پاسخ"
                    onClick={() => {
                      onReply(message)
                      onClose()
                    }}
                  />
                  {!message.voice && !message.gift && Boolean(message.text) && (
                    <ActionButton
                      icon={Copy}
                      label="کپی"
                      onClick={() => {
                        onCopy(message)
                        onClose()
                      }}
                    />
                  )}
                  {isMe &&
                    !message.voice &&
                    !message.image &&
                    !message.location &&
                    !message.gift && (
                      <ActionButton
                        icon={Pencil}
                        label="ویرایش"
                        onClick={() => {
                          onEdit(message)
                          onClose()
                        }}
                      />
                    )}
                  <ActionButton
                    icon={CheckSquare}
                    label="انتخاب"
                    onClick={() => {
                      onSelect(message.id)
                      onClose()
                    }}
                  />
                  <div className="border-t border-border/70" />
                  <ActionButton
                    icon={Trash2}
                    label="پاک کردن"
                    danger
                    onClick={() => {
                      onDelete(message.id)
                      onClose()
                    }}
                  />
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function ActionButton({
  icon: Icon,
  label,
  danger,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  danger?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium transition-colors',
        danger
          ? 'text-danger hover:bg-danger/10 active:bg-danger/15'
          : 'text-text-primary hover:bg-primary-soft/60 active:bg-primary-soft',
      )}
    >
      <span>{label}</span>
      <Icon className="h-4 w-4 opacity-80" />
    </button>
  )
}
