import { useEffect, useRef, useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import {
  Check,
  Gift,
  Image as ImageIcon,
  MapPin,
  Mic,
  Plus,
  SendHorizontal,
  Smile,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import type {
  ChatImage,
  ChatLocation,
  ChatMessage,
  ChatVoice,
} from '@/features/chats/types'
import { EmojiPicker } from '@/features/chats/EmojiPicker'
import { LocationPickerModal } from '@/features/chats/LocationPickerModal'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

interface ChatComposerProps {
  peerName: string
  replyingTo: ChatMessage | null
  editingMessage: ChatMessage | null
  sentPhotosCount?: number
  maxPhotos?: number
  maxVoiceSeconds?: number
  onCancelContext: () => void
  onSend: (text: string) => void
  onSendLocation?: (location: ChatLocation) => void
  onSendImage?: (image: ChatImage) => void
  onSendVoice?: (voice: ChatVoice) => void
  onPhotoLimitReached?: () => void
  onVoiceAutoSent?: () => void
  onOpenGift: () => void
}

function formatTimer(secs: number) {
  const mins = Math.floor(secs / 60)
  const rem = secs % 60
  return `${toPersianDigits(mins)}:${toPersianDigits(String(rem).padStart(2, '0'))}`
}

export function ChatComposer({
  peerName,
  replyingTo,
  editingMessage,
  sentPhotosCount = 0,
  maxPhotos = 5,
  maxVoiceSeconds = 30 * 60,
  onCancelContext,
  onSend,
  onSendLocation,
  onSendImage,
  onSendVoice,
  onPhotoLimitReached,
  onVoiceAutoSent,
  onOpenGift,
}: ChatComposerProps) {
  const [text, setText] = useState('')
  const [showEmojis, setShowEmojis] = useState(false)
  const [showAttach, setShowAttach] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [locationPickerOpen, setLocationPickerOpen] = useState(false)
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null)
  const [imageCaption, setImageCaption] = useState('')
  const [prevEditingId, setPrevEditingId] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const composerRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const onSendRef = useRef(onSend)
  const onSendVoiceRef = useRef(onSendVoice)
  const onVoiceAutoSentRef = useRef(onVoiceAutoSent)

  useEffect(() => {
    onSendRef.current = onSend
    onSendVoiceRef.current = onSendVoice
    onVoiceAutoSentRef.current = onVoiceAutoSent
  }, [onSend, onSendVoice, onVoiceAutoSent])

  const editingId = editingMessage?.id ?? null
  if (editingId !== prevEditingId) {
    setPrevEditingId(editingId)
    if (editingMessage) {
      setText(editingMessage.text)
      setShowEmojis(false)
      setShowAttach(false)
    }
  }

  useEffect(() => {
    if (!showAttach) return
    const onPointerDown = (e: PointerEvent) => {
      if (composerRef.current && !composerRef.current.contains(e.target as Node)) {
        setShowAttach(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAttach(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [showAttach])

  useEffect(() => {
    if (editingMessage) {
      textareaRef.current?.focus()
    }
  }, [editingMessage])

  useEffect(() => {
    if (replyingTo) {
      textareaRef.current?.focus()
    }
  }, [replyingTo])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`
  }, [text])

  useEffect(() => {
    if (!isRecording) return
    const id = window.setInterval(() => {
      setRecordSeconds((prev) => {
        const next = prev + 1
        if (next >= maxVoiceSeconds) {
          window.clearInterval(id)
          setIsRecording(false)
          if (onSendVoiceRef.current) {
            onSendVoiceRef.current({ durationSec: maxVoiceSeconds })
          } else {
            onSendRef.current(`🎤 پیام صوتی (${formatTimer(maxVoiceSeconds)})`)
          }
          onVoiceAutoSentRef.current?.()
          return 0
        }
        return next
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [isRecording, maxVoiceSeconds])

  const handleSubmit = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend(trimmed)
    setText('')
    setShowEmojis(false)
    setShowAttach(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (e.key === 'Enter' && !e.shiftKey && !isCoarsePointer) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const hasText = text.trim().length > 0
  const photoLimitReached = sentPhotosCount >= maxPhotos
  const voiceNearLimit = maxVoiceSeconds - recordSeconds <= 15

  return (
    <div
      ref={composerRef}
      className="relative shrink-0 border-t border-border/70 bg-surface/95 px-2.5 pt-2 backdrop-blur-md sm:px-3"
      style={{ paddingBottom: 'calc(0.625rem + var(--safe-bottom))' }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file || !file.type.startsWith('image/')) return
          const reader = new FileReader()
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              setPendingImageUrl(reader.result)
              setImageCaption('')
            }
          }
          reader.readAsDataURL(file)
        }}
      />

      {/* Floating Attachment Popover (Photo + Gift) */}
      {showAttach && !hasText && (
        <div className="animate-fade-up absolute bottom-full left-2.5 z-30 mb-2 flex items-center gap-1 rounded-2xl border border-border bg-surface/95 p-1.5 shadow-overlay backdrop-blur-md sm:left-3 [animation-duration:140ms]">
          <AttachOption
            icon={ImageIcon}
            label="ارسال عکس"
            badge={`${toPersianDigits(sentPhotosCount)}/${toPersianDigits(maxPhotos)}`}
            muted={photoLimitReached}
            onClick={() => {
              setShowAttach(false)
              if (photoLimitReached) {
                onPhotoLimitReached?.()
                return
              }
              fileInputRef.current?.click()
            }}
          />
          <AttachOption
            icon={MapPin}
            label="موقعیت مکانی"
            onClick={() => {
              setShowAttach(false)
              setLocationPickerOpen(true)
            }}
          />
          <AttachOption
            icon={Gift}
            label="ارسال هدیه"
            highlight
            onClick={() => {
              setShowAttach(false)
              onOpenGift()
            }}
          />
        </div>
      )}

      {/* Full Emoji Picker */}
      {showEmojis && (
        <div className="animate-fade-up mb-2 [animation-duration:140ms]">
          <EmojiPicker
            maxHeightClass="h-52"
            onClose={() => setShowEmojis(false)}
            onSelect={(emoji) => {
              setText((prev) => prev + emoji)
              textareaRef.current?.focus()
            }}
          />
        </div>
      )}

      {/* Reply / Edit Context Strip */}
      {(replyingTo || editingMessage) && (
        <div className="animate-fade-up mb-2 flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface-elevated/70 px-3 py-1.5 [animation-duration:140ms]">
          <div className="min-w-0 border-r-2 border-primary pr-2.5">
            <p className="text-xs font-bold text-primary">
              {editingMessage
                ? 'ویرایش پیام'
                : `پاسخ به ${replyingTo?.sender === 'me' ? 'خودت' : peerName}`}
            </p>
            <p
              dir="auto"
              className="truncate text-start text-xs text-text-secondary"
            >
              {editingMessage?.text ?? replyingTo?.text}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (editingMessage) setText('')
              onCancelContext()
            }}
            aria-label="لغو"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-surface hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Voice Recording Bar or Standard Input Row */}
      {isRecording ? (
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-3xl border border-accent/40 bg-accent-soft px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-accent" />
              <div className="flex shrink-0 items-center gap-0.5" aria-hidden="true">
                <span className="h-2 w-0.5 animate-pulse rounded-full bg-accent/80" />
                <span className="h-3.5 w-0.5 animate-pulse rounded-full bg-accent [animation-delay:120ms]" />
                <span className="h-2.5 w-0.5 animate-pulse rounded-full bg-accent/90 [animation-delay:240ms]" />
                <span className="h-4 w-0.5 animate-pulse rounded-full bg-accent [animation-delay:360ms]" />
                <span className="h-2 w-0.5 animate-pulse rounded-full bg-accent/80 [animation-delay:480ms]" />
              </div>
              <span className="truncate text-xs font-bold text-accent">در حال ضبط...</span>
              <span
                className={cn(
                  'shrink-0 text-xs font-semibold tabular-nums',
                  voiceNearLimit ? 'font-extrabold text-warning' : 'text-text-primary',
                )}
              >
                {formatTimer(recordSeconds)} / {formatTimer(maxVoiceSeconds)}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {SHOW_DEMO_TOOLS && maxVoiceSeconds - recordSeconds > 5 && (
                <button
                  type="button"
                  onClick={() => setRecordSeconds(Math.max(0, maxVoiceSeconds - 3))}
                  className="rounded-full bg-surface/80 px-2 py-0.5 text-[11px] font-bold text-text-muted hover:text-primary"
                >
                  تست سقف
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsRecording(false)
                  setRecordSeconds(0)
                }}
                className="shrink-0 text-xs font-semibold text-text-secondary transition-colors hover:text-accent"
              >
                لغو
              </button>
            </div>
          </div>

          <div className="relative flex shrink-0 items-center justify-center">
            <span
              aria-hidden="true"
              className="animate-halo-ring pointer-events-none absolute inset-0 rounded-full bg-primary/40"
            />
            <button
              type="button"
              onClick={() => {
                const dur = Math.max(1, recordSeconds)
                setIsRecording(false)
                setRecordSeconds(0)
                if (onSendVoice) {
                  onSendVoice({ durationSec: dur })
                } else {
                  onSend(`🎤 پیام صوتی (${formatTimer(dur)})`)
                }
              }}
              aria-label="ارسال پیام صوتی"
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-primary text-text-on-brand shadow-[0_0_18px_rgba(15,157,154,0.65)] transition-transform hover:scale-105 hover:bg-primary-hover active:scale-95 dark:shadow-[0_0_20px_rgba(45,212,191,0.55)]"
            >
              <SendHorizontal className="h-5 w-5 rotate-180" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-end gap-2">
          <div className="flex flex-1 items-end gap-1.5 rounded-3xl border border-border bg-surface-elevated/60 px-2.5 py-1.5 transition-colors focus-within:border-primary/60 focus-within:bg-surface">
            <button
              type="button"
              onClick={() => {
                setShowEmojis((prev) => !prev)
                setShowAttach(false)
              }}
              aria-label="ایموجی"
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors',
                showEmojis
                  ? 'bg-primary-soft text-primary'
                  : 'text-text-secondary hover:bg-surface-elevated hover:text-text-primary',
              )}
            >
              <Smile className="h-5 w-5" />
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              maxLength={1000}
              dir={text.length > 0 ? 'auto' : 'rtl'}
              value={text}
              onChange={(e) => {
                const next = e.target.value
                setText(next)
                if (next.trim().length > 0) setShowAttach(false)
              }}
              onKeyDown={handleKeyDown}
              placeholder="ارسال پیام..."
              className="max-h-24 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-start text-sm leading-5 text-text-primary [unicode-bidi:plaintext] placeholder:text-text-muted focus:outline-none"
            />

            {!hasText && (
              <button
                key="mic"
                type="button"
                onClick={() => {
                  setShowEmojis(false)
                  setShowAttach(false)
                  setRecordSeconds(0)
                  setIsRecording(true)
                }}
                aria-label="ضبط پیام صوتی"
                className="animate-btn-pop flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-elevated hover:text-primary"
              >
                <Mic className="h-5 w-5" />
              </button>
            )}
          </div>

          {hasText ? (
            <button
              key="send"
              type="button"
              onClick={handleSubmit}
              aria-label={editingMessage ? 'ذخیره ویرایش' : 'ارسال پیام'}
              className="animate-btn-pop flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-text-on-brand shadow-sm transition-transform hover:bg-primary-hover active:scale-95"
            >
              {editingMessage ? (
                <Check className="h-5 w-5" strokeWidth={2.5} />
              ) : (
                <SendHorizontal className="h-5 w-5 rotate-180" />
              )}
            </button>
          ) : (
            <button
              key="attach"
              type="button"
              onClick={() => {
                setShowAttach((prev) => !prev)
                setShowEmojis(false)
              }}
              aria-label="افزودن عکس"
              className={cn(
                'animate-btn-pop flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-text-on-brand shadow-sm transition-transform hover:bg-primary-hover active:scale-95',
                showAttach && 'rotate-45',
              )}
            >
              <Plus className="h-5 w-5" strokeWidth={2.4} />
            </button>
          )}
        </div>
      )}

      <LocationPickerModal
        open={locationPickerOpen}
        onClose={() => setLocationPickerOpen(false)}
        onConfirm={(loc) => onSendLocation?.(loc)}
      />

      {/* Image Preview & Optional Caption Dialog */}
      <Dialog
        open={Boolean(pendingImageUrl)}
        onOpenChange={(open) => {
          if (!open) {
            setPendingImageUrl(null)
            setImageCaption('')
          }
        }}
        className="max-w-sm"
        title="پیش‌نمایش و ارسال عکس"
        description={`عکس ${toPersianDigits(Math.min(maxPhotos, sentPhotosCount + 1))} از ${toPersianDigits(maxPhotos)} در این گفتگو`}
        footer={
          <>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                if (!pendingImageUrl) return
                const caption = imageCaption.trim()
                onSendImage?.({
                  url: pendingImageUrl,
                  caption: caption.length > 0 ? caption : undefined,
                })
                setPendingImageUrl(null)
                setImageCaption('')
              }}
            >
              <SendHorizontal className="h-4 w-4 rotate-180" />
              <span>ارسال عکس</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPendingImageUrl(null)
                setImageCaption('')
              }}
            >
              انصراف
            </Button>
          </>
        }
      >
        {pendingImageUrl && (
          <div className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
              <img
                src={pendingImageUrl}
                alt="پیش‌نمایش عکس انتخاب‌شده"
                className="max-h-64 w-full object-contain"
              />
            </div>

            <Input
              dir={imageCaption.length > 0 ? 'auto' : 'rtl'}
              value={imageCaption}
              onChange={(e) => setImageCaption(e.target.value)}
              maxLength={200}
              placeholder="توضیحی برای عکس بنویس... (اختیاری)"
              className="text-start"
            />
          </div>
        )}
      </Dialog>
    </div>
  )
}

function AttachOption({
  icon: Icon,
  label,
  badge,
  highlight,
  muted,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  badge?: string
  highlight?: boolean
  muted?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 transition-colors hover:bg-surface',
        muted
          ? 'text-text-muted hover:text-warning'
          : 'text-text-secondary hover:text-primary',
      )}
    >
      <span
        className={cn(
          'relative flex h-9 w-9 items-center justify-center rounded-full',
          highlight
            ? 'bg-highlight-soft text-highlight'
            : muted
              ? 'bg-surface-elevated text-text-muted'
              : 'bg-primary-soft text-primary',
        )}
      >
        <Icon className="h-4 w-4" />
        {badge && (
          <span
            className={cn(
              'absolute -top-1 -end-1 rounded-full px-1 py-0 text-[11px] font-extrabold leading-4 tabular-nums',
              muted
                ? 'bg-warning text-white'
                : 'border border-border bg-surface text-text-primary',
            )}
          >
            {badge}
          </span>
        )}
      </span>
      <span className="text-xs font-medium">{label}</span>
    </button>
  )
}
