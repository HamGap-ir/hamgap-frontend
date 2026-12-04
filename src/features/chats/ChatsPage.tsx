import { useState } from 'react'
import { createPortal } from 'react-dom'
import { AtSign, BellOff, Lock, Plus, Wifi } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { GemIcon } from '@/components/icons/GemIcon'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { MessageStatusIcon } from '@/features/chats/MessageStatusIcon'
import { MOCK_CHATS } from '@/features/chats/mockChats'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

const DIRECT_CHAT_GEM_COST = 5

export function ChatsPage() {
  const navigate = useNavigate()
  const gemsCount = useProfileStore((state) => state.gemsCount)

  const [isConnected, setIsConnected] = useState(true)
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [publicIdInput, setPublicIdInput] = useState('')

  const cleanedId = publicIdInput.trim().replace(/^@+/, '').replace(/\s+/g, '')

  const handleStartDirectChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cleanedId) return
    const matched = MOCK_CHATS.find(
      (c) =>
        c.id.toLowerCase() === cleanedId.toLowerCase() ||
        c.publicId?.toLowerCase() === cleanedId.toLowerCase(),
    )
    setNewChatOpen(false)
    setPublicIdInput('')
    navigate(`/chats/${matched ? matched.id : encodeURIComponent(cleanedId)}`)
  }

  return (
    <div className="relative flex flex-col gap-3.5 pb-16">
      <header className="hidden md:block">
        <h1 className="text-lg font-extrabold text-text-primary">گفتگوها</h1>
        <p className="text-xs text-text-secondary">
          گفتگوهای خصوصی و ارتباط مستقیم با آیدی عمومی کاربران هم‌گپ.
        </p>
      </header>

      {/* Connection Status Row (Wireframe) */}
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => setIsConnected((prev) => !prev)}
          title="تغییر وضعیت نمایشی اتصال"
          className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface px-3 py-1 text-xs font-semibold text-text-secondary transition-colors hover:bg-surface-elevated"
        >
          <span
            className={
              isConnected
                ? 'h-2 w-2 rounded-full bg-success'
                : 'h-2 w-2 animate-pulse rounded-full bg-warning'
            }
          />
          <Wifi className="h-3.5 w-3.5 text-text-muted" />
          <span>{isConnected ? 'متصل' : 'در حال اتصال...'}</span>
        </button>

        <Badge variant="outline" className="border-border text-[11px] text-text-muted">
          {toPersianDigits(MOCK_CHATS.length)} گفتگو
        </Badge>
      </div>

      {/* Threads List */}
      <div className="flex flex-col divide-y divide-border/70 overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {MOCK_CHATS.map((chat) => (
          <button
            key={chat.id}
            type="button"
            onClick={() => navigate(`/chats/${chat.id}`)}
            className="flex w-full items-center gap-3 px-3.5 py-3 text-right transition-colors hover:bg-surface-elevated/70 active:bg-surface-elevated"
          >
            <div className="relative shrink-0">
              <Avatar
                name={chat.name}
                size="lg"
                className="bg-primary-soft text-primary ring-1 ring-primary/25"
              />
              {chat.isOnline && (
                <span
                  aria-label="آنلاین"
                  className="absolute bottom-0.5 left-0.5 h-3 w-3 rounded-full border-2 border-surface bg-success"
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-sm font-extrabold text-text-primary">
                    {chat.name}
                  </span>
                  {chat.isLocked && (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-primary" />
                  )}
                  {chat.isMuted && (
                    <BellOff className="h-3 w-3 shrink-0 text-text-muted" />
                  )}
                </div>

                <span className="shrink-0 text-[11px] font-medium text-text-muted">
                  {chat.lastTime}
                </span>
              </div>

              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="truncate text-xs text-text-secondary">
                  {chat.lastMessage}
                </p>

                {chat.unreadCount > 0 ? (
                  <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-text-on-brand">
                    {toPersianDigits(chat.unreadCount)}
                  </span>
                ) : (
                  chat.lastMessageSender === 'me' && (
                    <span className="shrink-0">
                      <MessageStatusIcon
                        status={chat.lastMessageStatus}
                        tone="surface"
                      />
                    </span>
                  )
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Floating + FAB (Direct Public ID Chat) — portaled to body to avoid page-enter transform jump */}
      {createPortal(
        <button
          type="button"
          onClick={() => setNewChatOpen(true)}
          aria-label="گفتگوی جدید با آیدی عمومی"
          title="گفتگوی جدید با آیدی عمومی"
          className="animate-btn-pop fixed bottom-22 left-4 z-30 flex h-13 w-13 items-center justify-center rounded-full bg-primary text-text-on-brand shadow-[0_8px_24px_rgba(15,157,154,0.42)] transition-transform hover:scale-105 hover:bg-primary-hover active:scale-95 md:bottom-8 md:left-8 dark:shadow-[0_8px_24px_rgba(45,212,191,0.35)]"
        >
          <Plus className="h-6 w-6" strokeWidth={2.5} />
        </button>,
        document.body,
      )}

      {/* Public ID Direct Chat Dialog */}
      <Dialog
        open={newChatOpen}
        onOpenChange={setNewChatOpen}
        className="max-w-sm"
        title="شروع گفتگوی جدید با آیدی عمومی"
        description="آیدی عمومی (Public ID) کاربر مورد نظرت را وارد کن تا با پرداخت گوهر مستقیم گفتگو را شروع کنی."
      >
        <form onSubmit={handleStartDirectChat} className="mt-3 flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated/60 px-3 py-2 focus-within:border-primary focus-within:bg-surface">
            <AtSign className="h-4 w-4 shrink-0 text-primary" />
            <input
              type="text"
              dir="ltr"
              autoFocus
              value={publicIdInput}
              onChange={(e) => setPublicIdInput(e.target.value)}
              placeholder="ali_bayat"
              className="w-full bg-transparent text-left text-sm font-medium text-text-primary placeholder:text-text-muted focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-surface-elevated/50 px-3 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <span>هزینه شروع گفتگو:</span>
              <span className="inline-flex items-center gap-1 font-extrabold text-primary">
                {toPersianDigits(DIRECT_CHAT_GEM_COST)}
                <GemIcon className="h-4 w-4" />
              </span>
            </div>

            <div className="flex items-center gap-1 text-text-muted">
              <span>موجودی:</span>
              <span className="inline-flex items-center gap-1 font-bold text-text-primary">
                {toPersianDigits(gemsCount)}
                <GemIcon className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="mt-1 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setNewChatOpen(false)}
            >
              انصراف
            </Button>
            <Button type="submit" disabled={!cleanedId}>
              شروع گفتگو
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
