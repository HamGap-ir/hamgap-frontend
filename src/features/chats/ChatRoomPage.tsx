import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import { ChevronDown, Lock } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Toast } from '@/components/ui/toast'
import { ChatComposer } from '@/features/chats/ChatComposer'
import { ChatGiftDialog } from '@/features/chats/ChatGiftDialog'
import { ChatHeader } from '@/features/chats/ChatHeader'
import { MessageActionSheet } from '@/features/chats/MessageActionSheet'
import { MessageBubble } from '@/features/chats/MessageBubble'
import { MOCK_CHATS } from '@/features/chats/mockChats'
import type {
  ChatGift,
  ChatImage,
  ChatLocation,
  ChatMessage,
  ChatThread,
  ChatVoice,
} from '@/features/chats/types'
import { playReceiveSound, playSendSound } from '@/lib/chatSounds'
import { PLAN_LIMITS } from '@/lib/gemEconomy'
import { toPersianDigits } from '@/lib/persian'
import { useToast } from '@/lib/useToast'
import { useChatsMetaStore } from '@/stores/useChatsMetaStore'
import { useProfileStore } from '@/stores/useProfileStore'

function currentPersianTime() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${toPersianDigits(hh)}:${toPersianDigits(mm)}`
}

export function ChatRoomPage() {
  const { chatId } = useParams<{ chatId: string }>()

  const thread = useMemo(
    () => MOCK_CHATS.find((c) => c.id === chatId) ?? MOCK_CHATS[0],
    [chatId],
  )

  return <ChatRoomContent key={thread.id} thread={thread} />
}

function ChatRoomContent({ thread }: { thread: ChatThread }) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [isAnonymous, setIsAnonymous] = useState(
    () => searchParams.get('anonymous') === '1',
  )
  const [messages, setMessages] = useState<ChatMessage[]>(thread.messages)
  const [isMuted, setIsMuted] = useState(Boolean(thread.isMuted))
  const [activeMessage, setActiveMessage] = useState<ChatMessage | null>(null)
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null)
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null)
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeMatchIndex, setActiveMatchIndex] = useState(-1)
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  const [giftDialogOpen, setGiftDialogOpen] = useState(false)
  const [photoLimitDialogOpen, setPhotoLimitDialogOpen] = useState(false)
  const [deleteTargetIds, setDeleteTargetIds] = useState<string[] | null>(null)
  const [recentSentId, setRecentSentId] = useState<string | null>(null)
  const [deletingIds, setDeletingIds] = useState<string[]>([])
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const [showScrollDown, setShowScrollDown] = useState(false)
  const [previewEmpty, setPreviewEmpty] = useState(false)
  const { toast, showToast } = useToast(2200)
  const markChatRead = useChatsMetaStore((s) => s.markChatRead)
  const subscriptionDaysLeft = useProfileStore((s) => s.subscriptionDaysLeft)

  const isPremium = subscriptionDaysLeft > 0
  const maxChatPhotos = isPremium
    ? PLAN_LIMITS.paid.chatPhotosPerThread
    : PLAN_LIMITS.free.chatPhotosPerThread
  const maxVoiceSeconds = isPremium
    ? PLAN_LIMITS.paid.voiceMaxSeconds
    : PLAN_LIMITS.free.voiceMaxSeconds
  const sentPhotosCount = useMemo(
    () => messages.filter((m) => m.sender === 'me' && Boolean(m.image)).length,
    [messages],
  )

  const visibleMessages = SHOW_DEMO_TOOLS && previewEmpty ? [] : messages

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const scrollEndRef = useRef<HTMLDivElement>(null)
  const sentTimerRef = useRef<number | null>(null)
  const deleteTimerRef = useRef<number | null>(null)
  const highlightTimerRef = useRef<number | null>(null)
  const sendingTimersRef = useRef<Map<string, number>>(new Map())

  useEffect(() => {
    markChatRead(thread.id)
    requestAnimationFrame(() => {
      const container = scrollContainerRef.current
      if (container) {
        container.scrollTop = container.scrollHeight
      }
    })
  }, [markChatRead, thread.id])

  useEffect(() => {
    const sendingTimers = sendingTimersRef.current
    return () => {
      if (sentTimerRef.current) window.clearTimeout(sentTimerRef.current)
      if (deleteTimerRef.current) window.clearTimeout(deleteTimerRef.current)
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current)
      sendingTimers.forEach((timerId) => window.clearTimeout(timerId))
      sendingTimers.clear()
    }
  }, [])

  const scheduleMessageSent = useCallback((messageId: string, delayMs: number) => {
    const existing = sendingTimersRef.current.get(messageId)
    if (existing) window.clearTimeout(existing)
    const timerId = window.setTimeout(() => {
      sendingTimersRef.current.delete(messageId)
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.status === 'sending' ? { ...m, status: 'sent' } : m,
        ),
      )
    }, delayMs)
    sendingTimersRef.current.set(messageId, timerId)
  }, [])

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    })
  }, [])

  const scrollToMessage = useCallback((messageId: string, highlight = false) => {
    const container = scrollContainerRef.current
    if (!container) return
    const target = container.querySelector<HTMLElement>(
      `[data-msg-id="${CSS.escape(messageId)}"]`,
    )
    if (!target) return
    target.scrollIntoView({ behavior: 'smooth', block: 'center' })

    if (highlight) {
      setHighlightedId(null)
      requestAnimationFrame(() => setHighlightedId(messageId))
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current)
      highlightTimerRef.current = window.setTimeout(() => setHighlightedId(null), 1850)
    }
  }, [])

  const searchMatchIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return messages.filter((m) => m.text.toLowerCase().includes(q)).map((m) => m.id)
  }, [messages, searchQuery])

  const handleSearchChange = useCallback(
    (q: string) => {
      setSearchQuery(q)
      const trimmed = q.trim().toLowerCase()
      if (!trimmed) {
        setActiveMatchIndex(-1)
        return
      }
      const matches = messages
        .filter((m) => m.text.toLowerCase().includes(trimmed))
        .map((m) => m.id)
      if (matches.length === 0) {
        setActiveMatchIndex(-1)
        return
      }
      const lastIdx = matches.length - 1
      setActiveMatchIndex(lastIdx)
      scrollToMessage(matches[lastIdx], false)
    },
    [messages, scrollToMessage],
  )

  const safeMatchIndex =
    searchOpen && searchMatchIds.length > 0
      ? Math.max(0, Math.min(activeMatchIndex, searchMatchIds.length - 1))
      : -1

  const handlePrevMatch = useCallback(() => {
    if (searchMatchIds.length === 0) return
    setActiveMatchIndex((prev) => {
      const next = prev <= 0 ? searchMatchIds.length - 1 : prev - 1
      scrollToMessage(searchMatchIds[next], false)
      return next
    })
  }, [searchMatchIds, scrollToMessage])

  const handleNextMatch = useCallback(() => {
    if (searchMatchIds.length === 0) return
    setActiveMatchIndex((prev) => {
      const next = prev >= searchMatchIds.length - 1 ? 0 : prev + 1
      scrollToMessage(searchMatchIds[next], false)
      return next
    })
  }, [searchMatchIds, scrollToMessage])

  const activeSearchMessageId =
    safeMatchIndex >= 0 ? searchMatchIds[safeMatchIndex] : undefined

  const handleJumpToMessage = useCallback(
    (messageId: string) => {
      scrollToMessage(messageId, true)
    },
    [scrollToMessage],
  )

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current
    if (!container) return
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight
    setShowScrollDown(distanceFromBottom > 180)
  }, [])

  const handleToggleReaction = useCallback((messageId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== messageId) return msg
        const existing = msg.reactions ?? []
        const target = existing.find((r) => r.emoji === emoji)

        if (target) {
          const next = existing
            .map((r) =>
              r.emoji === emoji
                ? {
                    ...r,
                    reactedByMe: !r.reactedByMe,
                    count: r.reactedByMe ? r.count - 1 : r.count + 1,
                  }
                : r,
            )
            .filter((r) => r.count > 0)
          return { ...msg, reactions: next }
        }

        return {
          ...msg,
          reactions: [...existing, { emoji, count: 1, reactedByMe: true }],
        }
      }),
    )
  }, [])

  const handleCopyMessage = useCallback(
    (msg: ChatMessage) => {
      navigator.clipboard?.writeText(msg.text).catch(() => {})
      showToast('پیام کپی شد')
    },
    [showToast],
  )

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }, [])

  const handleStartSelection = useCallback((id: string) => {
    setSelectionMode(true)
    setSelectedIds([id])
  }, [])

  const handleQuickReply = useCallback((msg: ChatMessage) => {
    setEditingMessage(null)
    setReplyingTo(msg)
  }, [])

  const handleSend = useCallback(
    (text: string) => {
      if (editingMessage) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === editingMessage.id ? { ...m, text, edited: true } : m,
          ),
        )
        setEditingMessage(null)
        return
      }

      const newMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        sender: 'me',
        text,
        time: currentPersianTime(),
        dateLabel: 'امروز',
        status: 'sending',
        replyTo: replyingTo
          ? {
              id: replyingTo.id,
              senderName: replyingTo.sender === 'me' ? 'خودت' : thread.name,
              text: replyingTo.text,
            }
          : undefined,
      }

      setMessages((prev) => [...prev, newMsg])
      scheduleMessageSent(newMsg.id, 450)
      if (!isMuted) playSendSound()
      setRecentSentId(newMsg.id)
      if (sentTimerRef.current) window.clearTimeout(sentTimerRef.current)
      sentTimerRef.current = window.setTimeout(() => setRecentSentId(null), 350)
      setReplyingTo(null)
      scrollToBottom()
    },
    [editingMessage, isMuted, replyingTo, scheduleMessageSent, thread.name, scrollToBottom],
  )

  const handleSendGift = useCallback(
    (gift: ChatGift) => {
      const newMsg: ChatMessage = {
        id: `gift-${Date.now()}`,
        sender: 'me',
        text: gift.title,
        time: currentPersianTime(),
        dateLabel: 'امروز',
        status: 'sending',
        gift,
      }
      setMessages((prev) => [...prev, newMsg])
      scheduleMessageSent(newMsg.id, 450)
      if (!isMuted) playSendSound()
      setRecentSentId(newMsg.id)
      if (sentTimerRef.current) window.clearTimeout(sentTimerRef.current)
      sentTimerRef.current = window.setTimeout(() => setRecentSentId(null), 350)
      scrollToBottom()
    },
    [isMuted, scheduleMessageSent, scrollToBottom],
  )

  const handleSendLocation = useCallback(
    (location: ChatLocation) => {
      const newMsg: ChatMessage = {
        id: `loc-${Date.now()}`,
        sender: 'me',
        text: location.label,
        time: currentPersianTime(),
        dateLabel: 'امروز',
        status: 'sending',
        location,
      }
      setMessages((prev) => [...prev, newMsg])
      scheduleMessageSent(newMsg.id, 450)
      if (!isMuted) playSendSound()
      setRecentSentId(newMsg.id)
      if (sentTimerRef.current) window.clearTimeout(sentTimerRef.current)
      sentTimerRef.current = window.setTimeout(() => setRecentSentId(null), 350)
      scrollToBottom()
    },
    [isMuted, scheduleMessageSent, scrollToBottom],
  )

  const handleSendImage = useCallback(
    (image: ChatImage) => {
      if (sentPhotosCount >= maxChatPhotos) {
        setPhotoLimitDialogOpen(true)
        return
      }
      const newMsg: ChatMessage = {
        id: `img-${Date.now()}`,
        sender: 'me',
        text: image.caption ?? 'تصویر',
        time: currentPersianTime(),
        dateLabel: 'امروز',
        status: 'sending',
        image,
      }
      setMessages((prev) => [...prev, newMsg])
      scheduleMessageSent(newMsg.id, 1200)
      if (!isMuted) playSendSound()
      setRecentSentId(newMsg.id)
      if (sentTimerRef.current) window.clearTimeout(sentTimerRef.current)
      sentTimerRef.current = window.setTimeout(() => setRecentSentId(null), 350)
      scrollToBottom()
    },
    [isMuted, maxChatPhotos, scheduleMessageSent, scrollToBottom, sentPhotosCount],
  )

  const handleSendVoice = useCallback(
    (voice: ChatVoice) => {
      const newMsg: ChatMessage = {
        id: `voice-${Date.now()}`,
        sender: 'me',
        text: 'پیام صوتی',
        time: currentPersianTime(),
        dateLabel: 'امروز',
        status: 'sending',
        voice,
      }
      setMessages((prev) => [...prev, newMsg])
      scheduleMessageSent(newMsg.id, 1200)
      if (!isMuted) playSendSound()
      setRecentSentId(newMsg.id)
      if (sentTimerRef.current) window.clearTimeout(sentTimerRef.current)
      sentTimerRef.current = window.setTimeout(() => setRecentSentId(null), 350)
      scrollToBottom()
    },
    [isMuted, scheduleMessageSent, scrollToBottom],
  )

  const handleRespondGift = useCallback(
    (messageId: string, decision: 'accepted' | 'rejected') => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.gift
            ? { ...m, gift: { ...m.gift, giftStatus: decision } }
            : m,
        ),
      )
    },
    [],
  )

  const deleteTargetMessages = useMemo(() => {
    if (!deleteTargetIds || deleteTargetIds.length === 0) return []
    const targetSet = new Set(deleteTargetIds)
    return messages.filter((m) => targetSet.has(m.id))
  }, [deleteTargetIds, messages])

  const canDeleteForEveryone =
    deleteTargetMessages.length > 0 &&
    deleteTargetMessages.every((m) => m.sender === 'me')
  const isMultiDelete = deleteTargetMessages.length > 1

  const confirmDelete = useCallback(
    (_scope: 'me' | 'everyone') => {
      if (!deleteTargetIds || deleteTargetIds.length === 0) return
      const targetIds = [...deleteTargetIds]
      const removeSet = new Set(targetIds)

      setSelectionMode(false)
      setSelectedIds([])
      setDeleteTargetIds(null)
      setDeletingIds(targetIds)

      if (deleteTimerRef.current) window.clearTimeout(deleteTimerRef.current)
      deleteTimerRef.current = window.setTimeout(() => {
        setMessages((prev) => prev.filter((m) => !removeSet.has(m.id)))
        setDeletingIds([])
      }, 190)
    },
    [deleteTargetIds],
  )

  const handleRetryMessage = useCallback(
    (messageId: string) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, status: 'sending' } : m)),
      )
      scheduleMessageSent(messageId, 450)
      if (!isMuted) playSendSound()
    },
    [isMuted, scheduleMessageSent],
  )

  const handleCancelFailedMessage = useCallback((messageId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== messageId))
  }, [])

  const handleAddMockFailedMessage = useCallback(() => {
    setPreviewEmpty(false)
    setMessages((prev) => [
      ...prev,
      {
        id: `m-fail-${Date.now()}`,
        sender: 'me',
        text: 'پیام نمونه با خطای ارسال — لمس یا نگه دار!',
        time: currentPersianTime(),
        dateLabel: 'امروز',
        status: 'failed',
      },
    ])
    scrollToBottom()
  }, [scrollToBottom])

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-bg">
      <ChatHeader
        name={thread.name}
        isLocked={thread.isLocked}
        isMuted={isMuted}
        searchOpen={searchOpen}
        searchQuery={searchQuery}
        activeMatchIndex={safeMatchIndex}
        totalMatches={searchMatchIds.length}
        selectionMode={selectionMode}
        selectedCount={selectedIds.length}
        isAnonymous={isAnonymous}
        onRevealIdentity={() => {
          setIsAnonymous(false)
        }}
        onBack={() => navigate('/chats')}
        onOpenProfile={() => navigate(`/chats/${thread.id}/profile`)}
        onToggleSearch={() => {
          setSearchOpen((prev) => !prev)
          setSearchQuery('')
          setActiveMatchIndex(-1)
        }}
        onSearchChange={handleSearchChange}
        onPrevMatch={handlePrevMatch}
        onNextMatch={handleNextMatch}
        onToggleMute={() => {
          const next = !isMuted
          setIsMuted(next)
          showToast(next ? 'گفتگو بی‌صدا شد' : 'اعلان گفتگو فعال شد')
          if (!next) playReceiveSound()
        }}
        onRequestCloseChat={() => setCloseDialogOpen(true)}
        onCancelSelection={() => {
          setSelectionMode(false)
          setSelectedIds([])
        }}
        onCopySelected={() => {
          const texts = messages
            .filter((m) => selectedIds.includes(m.id))
            .map((m) => m.text)
            .join('\n')
          navigator.clipboard?.writeText(texts).catch(() => {})
          setSelectionMode(false)
          setSelectedIds([])
          showToast('پیام‌های انتخاب‌شده کپی شد')
        }}
        onDeleteSelected={() => setDeleteTargetIds(selectedIds)}
      />

      {/* Toast Pill */}
      <Toast message={toast} />

      {/* Messages Canvas */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="لیست پیام‌ها"
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4"
        style={{
          backgroundImage:
            'radial-gradient(color-mix(in srgb, var(--color-border) 55%, transparent) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-surface/85 px-3 py-1 text-xs font-medium text-text-secondary backdrop-blur-xs">
            <Lock className="h-3 w-3 text-primary" />
            رمزنگاری پساکوانتومی انتها به انتها
          </span>
          {SHOW_DEMO_TOOLS && messages.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setPreviewEmpty((v) => !v)}
                className="rounded-full border border-border bg-surface/90 px-2.5 py-1 text-xs font-semibold text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
              >
                {previewEmpty ? 'نمایش پیام‌ها' : 'پیش‌نمایش چت خالی'}
              </button>
              <button
                type="button"
                onClick={handleAddMockFailedMessage}
                className="rounded-full border border-danger/30 bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger transition-colors hover:bg-danger/20"
              >
                تست خطای ارسال
              </button>
            </>
          )}
        </div>

        {visibleMessages.length === 0 ? (
          <div className="mx-auto mt-4 flex max-w-sm flex-col items-center gap-3.5 rounded-2xl border border-border bg-surface/95 px-5 py-6 text-center shadow-xs">
            <img
              src="/animations/welcome-wave.svg"
              alt=""
              loading="lazy"
              className="h-52 w-52 object-contain sm:h-56 sm:w-56"
            />

            <div className="space-y-1.5">
              <p className="text-sm font-extrabold text-text-primary">
                گفتگو با {thread.name} را شروع کن!
              </p>
              <p className="text-xs leading-relaxed text-text-secondary">
                هنوز پیامی ردوبدل نشده؛ با یک سلام ساده اولین پیام را بفرست.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {visibleMessages.map((msg, idx) => {
              const prev = idx > 0 ? visibleMessages[idx - 1] : undefined
              const next = idx < visibleMessages.length - 1 ? visibleMessages[idx + 1] : undefined

              const showDateDivider =
                Boolean(msg.dateLabel) && msg.dateLabel !== prev?.dateLabel

              const isFirstInGroup =
                !prev ||
                prev.sender !== msg.sender ||
                prev.dateLabel !== msg.dateLabel

              const isLastInGroup =
                !next ||
                next.sender !== msg.sender ||
                next.dateLabel !== msg.dateLabel

              return (
                <div key={msg.id}>
                  {showDateDivider && (
                    <div className="my-3 flex justify-center">
                      <span className="rounded-full border border-border/70 bg-surface/90 px-3 py-0.5 text-xs font-semibold text-text-muted shadow-2xs">
                        {msg.dateLabel}
                      </span>
                    </div>
                  )}

                  <MessageBubble
                    message={msg}
                    isFirstInGroup={isFirstInGroup}
                    isLastInGroup={isLastInGroup}
                    selectionMode={selectionMode}
                    isSelected={selectedIds.includes(msg.id)}
                    isActive={activeMessage?.id === msg.id}
                    isNew={recentSentId === msg.id}
                    isDeleting={deletingIds.includes(msg.id)}
                    isHighlighted={highlightedId === msg.id}
                    isActiveSearchMatch={activeSearchMessageId === msg.id}
                    searchQuery={searchOpen ? searchQuery : undefined}
                    onOpenActions={setActiveMessage}
                    onQuickReply={handleQuickReply}
                    onJumpToMessage={handleJumpToMessage}
                    onToggleSelect={handleToggleSelect}
                    onToggleReaction={handleToggleReaction}
                    onRespondGift={handleRespondGift}
                  />
                </div>
              )
            })}
          </div>
        )}

        <div ref={scrollEndRef} className="h-2" />
      </div>

      {/* Scroll to Bottom Floating Button */}
      {showScrollDown && (
        <button
          type="button"
          onClick={scrollToBottom}
          aria-label="رفتن به آخرین پیام"
          className="animate-btn-pop absolute bottom-20 left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface/95 text-text-primary shadow-md backdrop-blur-md transition-colors hover:bg-surface-elevated"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      )}

      {/* Composer */}
      <ChatComposer
        peerName={isAnonymous ? 'کاربر ناشناس' : thread.name}
        replyingTo={replyingTo}
        editingMessage={editingMessage}
        sentPhotosCount={sentPhotosCount}
        maxPhotos={maxChatPhotos}
        maxVoiceSeconds={maxVoiceSeconds}
        onCancelContext={() => {
          setReplyingTo(null)
          setEditingMessage(null)
        }}
        onSend={handleSend}
        onSendLocation={handleSendLocation}
        onSendImage={handleSendImage}
        onSendVoice={handleSendVoice}
        onPhotoLimitReached={() => setPhotoLimitDialogOpen(true)}
        onVoiceAutoSent={() =>
          showToast(
            `حداکثر زمان پیام صوتی (${toPersianDigits(Math.round(maxVoiceSeconds / 60))} دقیقه) رسید و خودکار ارسال شد`,
          )
        }
        onOpenGift={() => setGiftDialogOpen(true)}
      />

      {/* Chat Photo Limit Reached Dialog */}
      <Dialog
        open={photoLimitDialogOpen}
        onOpenChange={setPhotoLimitDialogOpen}
        className="max-w-sm"
        title="سقف ارسال عکس در این گفتگو"
        description={
          isPremium
            ? `شما به سقف ارسال عکس در این گفتگو (${toPersianDigits(maxChatPhotos)} عکس) رسیده‌اید.`
            : `در طرح رایگان می‌توانید حداکثر ${toPersianDigits(maxChatPhotos)} عکس در هر گفتگو ارسال کنید. با اشتراک ویژه این سقف به ${toPersianDigits(PLAN_LIMITS.paid.chatPhotosPerThread)} عکس افزایش می‌یابد.`
        }
        footer={
          isPremium ? (
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={() => setPhotoLimitDialogOpen(false)}
            >
              متوجه شدم
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  setPhotoLimitDialogOpen(false)
                  navigate('/subscription')
                }}
              >
                مشاهده اشتراک ویژه
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPhotoLimitDialogOpen(false)}
              >
                متوجه شدم
              </Button>
            </>
          )
        }
      >
        <div className="rounded-xl border border-border bg-surface-elevated/55 px-3 py-2.5 text-xs text-text-secondary">
          عکس‌های ارسال‌شده در این گفتگو:{' '}
          <span className="font-extrabold tabular-nums text-text-primary">
            {toPersianDigits(sentPhotosCount)} از {toPersianDigits(maxChatPhotos)}
          </span>
        </div>
      </Dialog>

      <ChatGiftDialog
        open={giftDialogOpen}
        onOpenChange={setGiftDialogOpen}
        peerName={thread.name}
        onSendGift={handleSendGift}
      />

      {/* Message Long-press / Context Action Sheet */}
      <MessageActionSheet
        message={activeMessage}
        onClose={() => setActiveMessage(null)}
        onReact={handleToggleReaction}
        onReply={handleQuickReply}
        onCopy={handleCopyMessage}
        onEdit={(msg) => {
          setReplyingTo(null)
          setEditingMessage(msg)
        }}
        onSelect={handleStartSelection}
        onDelete={(id) => setDeleteTargetIds([id])}
        onRetry={handleRetryMessage}
        onCancelFailed={handleCancelFailedMessage}
      />

      {/* Confirm Delete Message(s) — Signal rules */}
      <Dialog
        open={deleteTargetMessages.length > 0}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetIds(null)
        }}
        role="alertdialog"
        className="max-w-sm"
        title={
          isMultiDelete
            ? `حذف ${toPersianDigits(deleteTargetMessages.length)} پیام`
            : 'حذف پیام'
        }
        description={
          canDeleteForEveryone
            ? isMultiDelete
              ? 'می‌خواهید این پیام‌ها برای همه حذف شوند یا فقط برای شما؟'
              : 'می‌خواهید این پیام برای همه حذف شود یا فقط برای شما؟'
            : isMultiDelete
              ? `پیام‌های انتخاب‌شده فقط برای شما حذف می‌شوند و برای ${thread.name} باقی می‌مانند.`
              : `این پیام فقط برای شما حذف می‌شود و برای ${thread.name} باقی می‌ماند.`
        }
      >
        <div className="mt-2 flex flex-col gap-2">
          {canDeleteForEveryone ? (
            <>
              <Button
                variant="destructive"
                className="w-full"
                onClick={() => confirmDelete('everyone')}
              >
                حذف برای همه
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => confirmDelete('me')}
              >
                حذف برای من
              </Button>
              <Button
                variant="ghost"
                data-autofocus
                className="w-full"
                onClick={() => setDeleteTargetIds(null)}
              >
                انصراف
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="destructive"
                className="w-full"
                onClick={() => confirmDelete('me')}
              >
                حذف برای من
              </Button>
              <Button
                variant="outline"
                data-autofocus
                className="w-full"
                onClick={() => setDeleteTargetIds(null)}
              >
                انصراف
              </Button>
            </>
          )}
        </div>
      </Dialog>

      {/* Confirm Close Chat */}
      <AlertDialog
        open={closeDialogOpen}
        onOpenChange={setCloseDialogOpen}
        title="بستن گفتگو"
        description={`آیا می‌خواهید گفتگوی خود با ${thread.name} را ببندید؟`}
        confirmText="بستن گفتگو"
        cancelText="انصراف"
        destructive
        onConfirm={() => {
          navigate('/chats')
        }}
      />
    </div>
  )
}
