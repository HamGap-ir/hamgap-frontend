import * as React from 'react'
import { Check, MoreVertical, Reply } from 'lucide-react'
import { MessageStatusIcon } from '@/features/chats/MessageStatusIcon'
import type { ChatMessage } from '@/features/chats/types'
import { cn } from '@/lib/cn'

interface MessageBubbleProps {
  message: ChatMessage
  isFirstInGroup: boolean
  isLastInGroup: boolean
  selectionMode: boolean
  isSelected: boolean
  isActive: boolean
  isNew?: boolean
  isDeleting?: boolean
  isHighlighted?: boolean
  isActiveSearchMatch?: boolean
  searchQuery?: string
  onOpenActions: (message: ChatMessage) => void
  onQuickReply: (message: ChatMessage) => void
  onJumpToMessage: (messageId: string) => void
  onToggleSelect: (id: string) => void
  onToggleReaction: (messageId: string, emoji: string) => void
}

const URL_REGEX = /(https?:\/\/[^\s]+)/g
const EMOJI_ONLY_REGEX =
  /^(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*){1,3}$/u

function isEmojiOnly(text: string): boolean {
  const compact = text.trim().replace(/\s+/g, '')
  return compact.length > 0 && EMOJI_ONLY_REGEX.test(compact)
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function highlightAll(
  segment: string,
  query: string | undefined,
  isActiveMatch: boolean | undefined,
  keyPrefix: string,
): React.ReactNode {
  const q = query?.trim()
  if (!q) return segment
  const regex = new RegExp(`(${escapeRegExp(q)})`, 'gi')
  const parts = segment.split(regex)
  if (parts.length === 1) return segment

  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={`${keyPrefix}-m-${idx}`}
        className={cn(
          'rounded px-0.5 text-inherit',
          isActiveMatch ? 'bg-highlight/80 font-bold' : 'bg-highlight/35',
        )}
      >
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

function renderMessageContent(
  text: string,
  query: string | undefined,
  isActiveMatch: boolean | undefined,
  isMe: boolean,
): React.ReactNode {
  const parts = text.split(URL_REGEX)
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <a
          key={`url-${idx}`}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'underline underline-offset-2 break-all',
            isMe ? 'text-text-on-brand decoration-text-on-brand/70' : 'text-primary',
          )}
        >
          {highlightAll(part, query, isActiveMatch, `url-${idx}`)}
        </a>
      )
    }
    return (
      <React.Fragment key={`txt-${idx}`}>
        {highlightAll(part, query, isActiveMatch, `txt-${idx}`)}
      </React.Fragment>
    )
  })
}

export const MessageBubble = React.memo(function MessageBubble({
  message,
  isFirstInGroup,
  isLastInGroup,
  selectionMode,
  isSelected,
  isActive,
  isNew,
  isDeleting,
  isHighlighted,
  isActiveSearchMatch,
  searchQuery,
  onOpenActions,
  onQuickReply,
  onJumpToMessage,
  onToggleSelect,
  onToggleReaction,
}: MessageBubbleProps) {
  const isMe = message.sender === 'me'
  const emojiOnly = !message.replyTo && isEmojiOnly(message.text)

  const [swipeX, setSwipeX] = React.useState(0)
  const lastTapRef = React.useRef(0)
  const touchRef = React.useRef<{
    x: number
    y: number
    timer: number | null
    swiping: boolean
    longPressed: boolean
  }>({ x: 0, y: 0, timer: null, swiping: false, longPressed: false })

  React.useEffect(() => {
    return () => {
      if (touchRef.current.timer) window.clearTimeout(touchRef.current.timer)
    }
  }, [])

  const clearLongPress = () => {
    if (touchRef.current.timer) {
      window.clearTimeout(touchRef.current.timer)
      touchRef.current.timer = null
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return
    const touch = e.touches[0]
    touchRef.current.x = touch.clientX
    touchRef.current.y = touch.clientY
    touchRef.current.swiping = false
    touchRef.current.longPressed = false

    if (!selectionMode) {
      clearLongPress()
      touchRef.current.timer = window.setTimeout(() => {
        touchRef.current.longPressed = true
        onOpenActions(message)
      }, 420)
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return
    const touch = e.touches[0]
    const dx = touch.clientX - touchRef.current.x
    const dy = touch.clientY - touchRef.current.y

    if (Math.hypot(dx, dy) > 8) {
      clearLongPress()
    }

    if (!selectionMode && dx < -8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      touchRef.current.swiping = true
      setSwipeX(Math.max(-56, dx))
    }
  }

  const handleTouchEnd = () => {
    clearLongPress()
    if (touchRef.current.swiping) {
      if (swipeX <= -42) {
        onQuickReply(message)
      }
      setSwipeX(0)
      touchRef.current.swiping = false
    }
  }

  const handleBubbleClick = () => {
    if (selectionMode) return
    if (touchRef.current.longPressed) {
      touchRef.current.longPressed = false
      return
    }
    const now = Date.now()
    if (now - lastTapRef.current < 280) {
      lastTapRef.current = 0
      onToggleReaction(message.id, '❤️')
    } else {
      lastTapRef.current = now
    }
  }

  const bubbleRadius = isMe
    ? isLastInGroup
      ? 'rounded-2xl rounded-tr-sm'
      : 'rounded-2xl'
    : isLastInGroup
      ? 'rounded-2xl rounded-tl-sm'
      : 'rounded-2xl'

  return (
    <div
      data-msg-id={message.id}
      role={selectionMode ? 'checkbox' : undefined}
      aria-checked={selectionMode ? isSelected : undefined}
      tabIndex={selectionMode ? 0 : undefined}
      onKeyDown={
        selectionMode
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onToggleSelect(message.id)
              }
            }
          : undefined
      }
      onClick={selectionMode ? () => onToggleSelect(message.id) : undefined}
      className={cn(
        'group relative flex w-full items-end gap-2 rounded-xl px-1.5 py-0.5 transition-colors duration-150',
        isFirstInGroup ? 'mt-2' : 'mt-0',
        isMe ? 'justify-start' : 'justify-end',
        selectionMode && 'cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-primary',
        isSelected
          ? 'bg-primary-soft/55'
          : selectionMode && 'hover:bg-primary-soft/20',
        isActive && 'pointer-events-none opacity-0',
        isNew && 'animate-msg-send',
        isDeleting && 'animate-msg-delete pointer-events-none',
        isHighlighted && 'animate-msg-jump-row',
      )}
    >
      {/* Swipe-to-reply indicator */}
      {swipeX < -10 && (
        <span
          aria-hidden="true"
          style={{ opacity: Math.min(1, Math.abs(swipeX) / 42) }}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-primary"
        >
          <Reply className="h-4 w-4" />
        </span>
      )}

      {selectionMode && (
        <span
          aria-hidden="true"
          className={cn(
            'mb-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
            isSelected
              ? 'border-primary bg-primary text-text-on-brand'
              : 'border-border bg-surface',
          )}
        >
          {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
      )}

      <div
        style={
          swipeX !== 0
            ? { transform: `translateX(${swipeX}px)`, transition: 'none' }
            : { transform: 'translateX(0)', transition: 'transform 180ms ease-out' }
        }
        className={cn(
          'flex max-w-[82%] items-center gap-1 sm:max-w-[75%]',
          isMe ? 'flex-row' : 'flex-row-reverse',
        )}
      >
        <div className={cn('flex flex-col', isMe ? 'items-start' : 'items-end')}>
          <div
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onClick={handleBubbleClick}
            onContextMenu={(e) => {
              if (selectionMode) return
              e.preventDefault()
              onOpenActions(message)
            }}
            className={cn(
              'relative w-fit select-text text-right',
              emojiOnly
                ? 'px-1 py-0.5'
                : cn(
                    'px-3.5 py-2 shadow-xs',
                    bubbleRadius,
                    isMe
                      ? 'bg-primary text-text-on-brand'
                      : 'border border-border/80 bg-surface text-text-primary',
                  ),
              isHighlighted && 'animate-msg-jump-bubble',
            )}
          >
            {message.replyTo && (
              <button
                type="button"
                onClick={(e) => {
                  if (selectionMode) return
                  e.stopPropagation()
                  onJumpToMessage(message.replyTo!.id)
                }}
                className={cn(
                  'mb-1.5 block w-full rounded-lg border-r-2 px-2.5 py-1 text-right transition-opacity hover:opacity-90',
                  isMe
                    ? 'border-text-on-brand/45 bg-text-on-brand/10 text-text-on-brand/90'
                    : 'border-primary bg-surface-elevated/80 text-text-secondary',
                )}
              >
                <p className="text-[11.5px] font-bold">{message.replyTo.senderName}</p>
                <p className="line-clamp-1 text-xs opacity-85">{message.replyTo.text}</p>
              </button>
            )}

            <p
              dir="auto"
              className={cn(
                'whitespace-pre-wrap break-words',
                emojiOnly ? 'text-4xl leading-snug' : 'text-[14.5px] leading-relaxed',
              )}
            >
              {renderMessageContent(message.text, searchQuery, isActiveSearchMatch, isMe)}
            </p>

            <div
              className={cn(
                'mt-1 flex items-center justify-end gap-1 text-[10px]',
                emojiOnly
                  ? 'rounded-full bg-surface/85 px-2 py-0.5 text-text-muted'
                  : isMe
                    ? 'text-text-on-brand/75'
                    : 'text-text-muted',
              )}
            >
              {message.edited && <span>ویرایش‌شده</span>}
              <span>{message.time}</span>
              {isMe && <MessageStatusIcon status={message.status} />}
            </div>
          </div>

          {message.reactions && message.reactions.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1 px-1">
              {message.reactions.map((reaction) => (
                <button
                  key={`${reaction.emoji}-${reaction.reactedByMe ? 1 : 0}-${reaction.count}`}
                  type="button"
                  onClick={(e) => {
                    if (selectionMode) return
                    e.stopPropagation()
                    onToggleReaction(message.id, reaction.emoji)
                  }}
                  className={cn(
                    'animate-reaction-pop inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition-colors active:scale-95',
                    reaction.reactedByMe
                      ? 'border-primary/40 bg-primary-soft font-bold text-primary'
                      : 'border-border bg-surface text-text-secondary hover:bg-surface-elevated',
                  )}
                >
                  <span>{reaction.emoji}</span>
                  {reaction.count > 1 && <span>{reaction.count}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop hover quick-action button */}
        {!selectionMode && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onOpenActions(message)
            }}
            aria-label="گزینه‌های پیام"
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full text-text-muted opacity-0 transition-opacity hover:bg-surface-elevated hover:text-text-primary group-hover:opacity-100 focus-visible:opacity-100 sm:flex"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
})
