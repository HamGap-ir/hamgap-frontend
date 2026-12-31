import * as React from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle, Check, Crown, ExternalLink, Loader2, MoreVertical, Reply, X } from 'lucide-react'
import { GemIcon } from '@/components/icons/GemIcon'
import { MessageStatusIcon } from '@/features/chats/MessageStatusIcon'
import { VoiceMessagePlayer } from '@/features/chats/VoiceMessagePlayer'
import type { ChatMessage } from '@/features/chats/types'
import { cn } from '@/lib/cn'

interface OsmTileItem {
  key: string
  url: string
  dx: number
  dy: number
}

function getOsmTileGrid(lat: number, lng: number, zoom = 15) {
  const tileSize = 256
  const scale = tileSize * 2 ** zoom
  const worldX = ((lng + 180) / 360) * scale
  const sinLat = Math.min(Math.max(Math.sin((lat * Math.PI) / 180), -0.9999), 0.9999)
  const worldY = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale

  const centerTileX = Math.floor(worldX / tileSize)
  const centerTileY = Math.floor(worldY / tileSize)
  const offsetX = worldX - centerTileX * tileSize
  const offsetY = worldY - centerTileY * tileSize
  const maxTile = 2 ** zoom

  const tiles: OsmTileItem[] = []
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const tx = ((centerTileX + dx) % maxTile + maxTile) % maxTile
      const ty = centerTileY + dy
      if (ty >= 0 && ty < maxTile) {
        tiles.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`,
          dx,
          dy,
        })
      }
    }
  }

  return { tiles, offsetX, offsetY }
}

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
  onRespondGift?: (messageId: string, decision: 'accepted' | 'rejected') => void
}

const CONFETTI_PIECES = [
  { tx: '-38vw', peak: '-68vh', rot: '-420deg', color: '#0F9D9A', w: 10, h: 6, delay: '0ms' },
  { tx: '-30vw', peak: '-78vh', rot: '380deg', color: '#F4B942', w: 8, h: 8, delay: '40ms' },
  { tx: '-22vw', peak: '-72vh', rot: '-360deg', color: '#D9385A', w: 11, h: 5, delay: '80ms' },
  { tx: '-14vw', peak: '-84vh', rot: '460deg', color: '#2DD4BF', w: 7, h: 10, delay: '20ms' },
  { tx: '-6vw', peak: '-76vh', rot: '-400deg', color: '#FCD34D', w: 9, h: 6, delay: '60ms' },
  { tx: '4vw', peak: '-82vh', rot: '420deg', color: '#D9385A', w: 8, h: 8, delay: '15ms' },
  { tx: '12vw', peak: '-74vh', rot: '-480deg', color: '#0F9D9A', w: 10, h: 5, delay: '70ms' },
  { tx: '21vw', peak: '-80vh', rot: '390deg', color: '#F4B942', w: 9, h: 6, delay: '35ms' },
  { tx: '30vw', peak: '-70vh', rot: '-370deg', color: '#2DD4BF', w: 8, h: 8, delay: '90ms' },
  { tx: '38vw', peak: '-64vh', rot: '350deg', color: '#F45B7A', w: 11, h: 5, delay: '50ms' },
  { tx: '-42vw', peak: '-60vh', rot: '340deg', color: '#F45B7A', w: 9, h: 6, delay: '100ms' },
  { tx: '-34vw', peak: '-66vh', rot: '-310deg', color: '#FFFFFF', w: 7, h: 7, delay: '120ms' },
  { tx: '-26vw', peak: '-75vh', rot: '400deg', color: '#2DD4BF', w: 10, h: 5, delay: '140ms' },
  { tx: '-18vw', peak: '-70vh', rot: '-440deg', color: '#F4B942', w: 8, h: 8, delay: '110ms' },
  { tx: '-9vw', peak: '-79vh', rot: '370deg', color: '#0F9D9A', w: 9, h: 6, delay: '150ms' },
  { tx: '2vw', peak: '-77vh', rot: '-390deg', color: '#FFFFFF', w: 7, h: 7, delay: '130ms' },
  { tx: '10vw', peak: '-71vh', rot: '430deg', color: '#D9385A', w: 11, h: 5, delay: '160ms' },
  { tx: '19vw', peak: '-75vh', rot: '-350deg', color: '#FCD34D', w: 8, h: 8, delay: '125ms' },
  { tx: '28vw', peak: '-67vh', rot: '360deg', color: '#0F9D9A', w: 10, h: 5, delay: '170ms' },
  { tx: '41vw', peak: '-58vh', rot: '-320deg', color: '#F4B942', w: 8, h: 6, delay: '180ms' },
  { tx: '-28vw', peak: '-62vh', rot: '310deg', color: '#D9385A', w: 7, h: 9, delay: '200ms' },
  { tx: '-15vw', peak: '-65vh', rot: '-340deg', color: '#2DD4BF', w: 9, h: 5, delay: '190ms' },
  { tx: '8vw', peak: '-66vh', rot: '340deg', color: '#F4B942', w: 9, h: 5, delay: '210ms' },
  { tx: '24vw', peak: '-62vh', rot: '-310deg', color: '#0F9D9A', w: 7, h: 9, delay: '195ms' },
  { tx: '-3vw', peak: '-85vh', rot: '500deg', color: '#FCD34D', w: 10, h: 6, delay: '45ms' },
  { tx: '15vw', peak: '-83vh', rot: '-500deg', color: '#2DD4BF', w: 10, h: 6, delay: '55ms' },
  { tx: '-12vw', peak: '-86vh', rot: '520deg', color: '#D9385A', w: 9, h: 9, delay: '30ms' },
  { tx: '-24vw', peak: '-81vh', rot: '-410deg', color: '#0F9D9A', w: 8, h: 6, delay: '75ms' },
  { tx: '26vw', peak: '-80vh', rot: '410deg', color: '#F45B7A', w: 8, h: 6, delay: '85ms' },
  { tx: '35vw', peak: '-72vh', rot: '-380deg', color: '#FCD34D', w: 9, h: 6, delay: '105ms' },
] as const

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
  onRespondGift,
}: MessageBubbleProps) {
  const isMe = message.sender === 'me'
  const emojiOnly = !message.replyTo && isEmojiOnly(message.text)

  const [swipeX, setSwipeX] = React.useState(0)
  const [showConfetti, setShowConfetti] = React.useState(false)
  const [imageOpen, setImageOpen] = React.useState(false)
  const lastTapRef = React.useRef(0)
  const confettiTimerRef = React.useRef<number | null>(null)
  const longPressTimerRef = React.useRef<number | null>(null)
  const touchRef = React.useRef<{
    x: number
    y: number
    swiping: boolean
    longPressed: boolean
  }>({ x: 0, y: 0, swiping: false, longPressed: false })

  React.useEffect(() => {
    return () => {
      if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current)
      if (confettiTimerRef.current) window.clearTimeout(confettiTimerRef.current)
    }
  }, [])

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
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
      longPressTimerRef.current = window.setTimeout(() => {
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
              'relative w-fit select-text text-start',
              message.gift
                ? cn(
                    'min-w-[215px] max-w-[260px] overflow-hidden rounded-2xl border p-3 shadow-sm',
                    message.gift.kind === 'subscription'
                      ? 'border-highlight/45 bg-gradient-to-br from-highlight-soft/85 via-surface to-surface text-text-primary'
                      : 'border-primary/40 bg-gradient-to-br from-primary-soft/80 via-surface to-surface text-text-primary',
                  )
                : emojiOnly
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
            {message.location ? (
              <div className="flex min-w-[210px] flex-col gap-2">
                {(() => {
                  const { tiles, offsetX, offsetY } = getOsmTileGrid(
                    message.location.lat,
                    message.location.lng,
                    15,
                  )
                  return (
                    <div
                      dir="ltr"
                      className="relative h-32 w-full overflow-hidden rounded-xl border border-border/60 bg-surface-elevated"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, color-mix(in srgb, var(--color-border) 45%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-border) 45%, transparent) 1px, transparent 1px)',
                        backgroundSize: '18px 18px',
                      }}
                    >
                      {tiles.map((t) => (
                        <img
                          key={t.key}
                          src={t.url}
                          alt=""
                          width={256}
                          height={256}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className="pointer-events-none absolute max-w-none select-none"
                          style={{
                            left: `calc(50% + ${t.dx * 256 - offsetX}px)`,
                            top: `calc(50% + ${t.dy * 256 - offsetY}px)`,
                          }}
                        />
                      ))}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/25 to-transparent"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-white shadow-xs" />
                        </span>
                        <svg
                          width="32"
                          height="40"
                          viewBox="0 0 40 48"
                          fill="none"
                          className="absolute bottom-[15px] left-1/2 -translate-x-1/2 drop-shadow-[0_5px_10px_rgba(0,0,0,0.32)]"
                        >
                          <path
                            d="M20 2C10.611 2 3 9.611 3 19C3 31.25 18.1 44.3 19.35 45.35C19.73 45.67 20.27 45.67 20.65 45.35C21.9 44.3 37 31.25 37 19C37 9.611 29.389 2 20 2Z"
                            fill="var(--color-primary)"
                            stroke="#FFFFFF"
                            strokeWidth="2.5"
                          />
                          <circle cx="20" cy="18.5" r="6" fill="#FFFFFF" />
                        </svg>
                      </span>
                    </div>
                  )
                })()}

                <p className="text-xs font-extrabold">{message.location.label}</p>

                <a
                  href={`https://www.openstreetmap.org/?mlat=${message.location.lat}&mlon=${message.location.lng}#map=15/${message.location.lat}/${message.location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors',
                    isMe
                      ? 'bg-text-on-brand/15 text-text-on-brand hover:bg-text-on-brand/25'
                      : 'bg-primary-soft text-primary hover:bg-primary/20',
                  )}
                >
                  <span>باز کردن در نقشه</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : message.image ? (
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    if (selectionMode || (isMe && message.status === 'sending')) return
                    e.stopPropagation()
                    setImageOpen(true)
                  }}
                  className={cn(
                    'relative overflow-hidden rounded-xl focus-visible:ring-2 focus-visible:ring-primary',
                    isMe && message.status === 'sending' && 'cursor-default',
                  )}
                >
                  <img
                    src={message.image.url}
                    alt={message.image.caption ?? 'تصویر ارسال‌شده'}
                    loading="lazy"
                    className="max-h-60 w-full rounded-xl object-cover"
                  />
                  {isMe && message.status === 'sending' && (
                    <span
                      aria-live="polite"
                      className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/45 backdrop-blur-[1px]"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white shadow-sm">
                        <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" />
                      </span>
                      <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        در حال ارسال...
                      </span>
                    </span>
                  )}
                </button>
                {message.image.caption && (
                  <p
                    dir="auto"
                    className="text-start text-xs leading-relaxed [unicode-bidi:plaintext]"
                  >
                    {message.image.caption}
                  </p>
                )}

                {imageOpen &&
                  createPortal(
                    <div
                      role="dialog"
                      aria-modal="true"
                      aria-label="پیش‌نمایش تصویر"
                      onClick={() => setImageOpen(false)}
                      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
                    >
                      <button
                        type="button"
                        onClick={() => setImageOpen(false)}
                        aria-label="بستن تصویر"
                        className="absolute top-4 left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                      >
                        <X className="h-5 w-5" />
                      </button>
                      <img
                        src={message.image.url}
                        alt={message.image.caption ?? 'تصویر ارسال‌شده'}
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[85dvh] max-w-full rounded-2xl object-contain shadow-overlay"
                      />
                    </div>,
                    document.body,
                  )}
              </div>
            ) : message.voice ? (
              <div className={cn(isMe && message.status === 'sending' && 'opacity-80')}>
                <VoiceMessagePlayer voice={message.voice} isMe={isMe} />
              </div>
            ) : message.gift ? (
              <div className="relative flex flex-col gap-2.5">
                {showConfetti &&
                  createPortal(
                    <div
                      aria-hidden="true"
                      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
                    >
                      <div className="absolute bottom-6 left-1/2">
                        {CONFETTI_PIECES.map((piece, idx) => (
                          <span
                            key={idx}
                            className="animate-confetti-piece absolute rounded-xs"
                            style={
                              {
                                width: `${piece.w}px`,
                                height: `${piece.h}px`,
                                backgroundColor: piece.color,
                                animationDelay: piece.delay,
                                '--tx': piece.tx,
                                '--peak': piece.peak,
                                '--rot': piece.rot,
                              } as React.CSSProperties
                            }
                          />
                        ))}
                      </div>
                    </div>,
                    document.body,
                  )}

                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs',
                      message.gift.kind === 'subscription'
                        ? 'bg-highlight text-white'
                        : 'bg-primary-soft text-primary',
                    )}
                  >
                    {message.gift.kind === 'subscription' ? (
                      <Crown className="h-5 w-5" />
                    ) : (
                      <GemIcon size={22} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-text-primary">
                      {message.gift.title}
                    </p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {message.gift.subtitle}
                    </p>
                  </div>
                </div>

                {message.gift.note && (
                  <p
                    dir="auto"
                    className="rounded-xl bg-surface-elevated/80 px-2.5 py-1.5 text-start text-xs leading-relaxed text-text-primary [unicode-bidi:plaintext]"
                  >
                    {message.gift.note}
                  </p>
                )}

                {(message.gift.giftStatus ?? 'pending') === 'pending' ? (
                  <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setShowConfetti(true)
                        if (confettiTimerRef.current) {
                          window.clearTimeout(confettiTimerRef.current)
                        }
                        confettiTimerRef.current = window.setTimeout(
                          () => setShowConfetti(false),
                          3000,
                        )
                        onRespondGift?.(message.id, 'accepted')
                      }}
                      className="flex h-8 items-center justify-center rounded-xl bg-primary text-xs font-extrabold text-text-on-brand transition-transform hover:bg-primary-hover active:scale-95"
                    >
                      قبول کردن
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onRespondGift?.(message.id, 'rejected')
                      }}
                      className="flex h-8 items-center justify-center rounded-xl border border-border bg-surface-elevated/70 text-xs font-bold text-text-secondary transition-colors hover:bg-surface-elevated active:scale-95"
                    >
                      رد کردن
                    </button>
                  </div>
                ) : message.gift.giftStatus === 'accepted' ? (
                  <div className="inline-flex w-fit items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-bold text-success">
                    <Check className="h-3 w-3" strokeWidth={2.8} />
                    <span>هدیه پذیرفته شد</span>
                  </div>
                ) : (
                  <div className="inline-flex w-fit items-center rounded-full bg-surface-elevated px-2.5 py-0.5 text-xs font-semibold text-text-muted">
                    هدیه رد شد
                  </div>
                )}
              </div>
            ) : (
              <>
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
                    <p className="text-xs font-bold">{message.replyTo.senderName}</p>
                    <p
                      dir="auto"
                      className="line-clamp-1 text-start text-xs opacity-85"
                    >
                      {message.replyTo.text}
                    </p>
                  </button>
                )}

                <p
                  dir="auto"
                  className={cn(
                    'whitespace-pre-wrap break-words text-start [unicode-bidi:plaintext]',
                    emojiOnly ? 'text-4xl leading-snug' : 'text-sm leading-relaxed',
                  )}
                >
                  {renderMessageContent(message.text, searchQuery, isActiveSearchMatch, isMe)}
                </p>
              </>
            )}

            <div
              className={cn(
                'mt-1.5 flex items-center justify-end gap-1 text-xs',
                message.gift
                  ? 'text-text-muted'
                  : emojiOnly
                    ? 'rounded-full bg-surface/85 px-2 py-0.5 text-text-muted'
                    : isMe
                      ? 'text-text-on-brand/75'
                      : 'text-text-muted',
              )}
            >
              {message.edited && <span>ویرایش‌شده</span>}
              <span>{message.time}</span>
              {isMe && (
                <MessageStatusIcon
                  status={message.status}
                  tone={message.gift ? 'surface' : 'on-brand'}
                />
              )}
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

        {/* Failed message alert button OR desktop hover quick-action */}
        {!selectionMode && isMe && message.status === 'failed' ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onOpenActions(message)
            }}
            aria-label="خطا در ارسال — لمس برای تلاش مجدد یا لغو"
            title="خطا در ارسال — لمس برای تلاش مجدد یا لغو"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-danger/12 text-danger transition-colors hover:bg-danger/20"
          >
            <AlertCircle className="h-4.5 w-4.5" />
          </button>
        ) : !selectionMode ? (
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
        ) : null}
      </div>
    </div>
  )
})
