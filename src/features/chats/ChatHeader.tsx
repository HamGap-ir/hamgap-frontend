import {
  ArrowRight,
  Bell,
  BellOff,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  Lock,
  MoreVertical,
  Search,
  Trash2,
  UserRound,
  X,
  XCircle,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { DropdownMenu, type MenuItem } from '@/components/ui/dropdown-menu'
import { toPersianDigits } from '@/lib/persian'

interface ChatHeaderProps {
  name: string
  isOnline: boolean
  lastSeen: string
  isLocked: boolean
  isMuted: boolean
  searchOpen: boolean
  searchQuery: string
  activeMatchIndex: number
  totalMatches: number
  selectionMode: boolean
  selectedCount: number
  isAnonymous?: boolean
  onRevealIdentity?: () => void
  onBack: () => void
  onOpenProfile: () => void
  onToggleSearch: () => void
  onSearchChange: (q: string) => void
  onPrevMatch: () => void
  onNextMatch: () => void
  onToggleMute: () => void
  onRequestCloseChat: () => void
  onCancelSelection: () => void
  onCopySelected: () => void
  onDeleteSelected: () => void
}

export function ChatHeader({
  name,
  isOnline,
  lastSeen,
  isLocked,
  isMuted,
  searchOpen,
  searchQuery,
  activeMatchIndex,
  totalMatches,
  selectionMode,
  selectedCount,
  isAnonymous = false,
  onRevealIdentity,
  onBack,
  onOpenProfile,
  onToggleSearch,
  onSearchChange,
  onPrevMatch,
  onNextMatch,
  onToggleMute,
  onRequestCloseChat,
  onCancelSelection,
  onCopySelected,
  onDeleteSelected,
}: ChatHeaderProps) {
  const menuItems: MenuItem[] = [
    {
      label: 'جستجو',
      icon: Search,
      onSelect: onToggleSearch,
    },
    {
      label: isMuted ? 'باصدا کردن' : 'بی‌صدا کردن',
      icon: isMuted ? Bell : BellOff,
      onSelect: onToggleMute,
    },
    { type: 'separator' },
    {
      label: 'بستن گفتگو',
      icon: XCircle,
      danger: true,
      onSelect: onRequestCloseChat,
    },
  ]

  if (selectionMode) {
    return (
      <header
        className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-border/80 bg-surface/95 px-3 backdrop-blur-md"
        style={{ paddingTop: 'var(--safe-top)' }}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancelSelection}
            aria-label="لغو انتخاب"
            className="flex h-9 w-9 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold text-text-primary">
            {toPersianDigits(selectedCount)} پیام انتخاب شده
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onCopySelected}
            disabled={selectedCount === 0}
            aria-label="کپی پیام‌های انتخاب‌شده"
            className="flex h-9 w-9 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary disabled:opacity-40"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDeleteSelected}
            disabled={selectedCount === 0}
            aria-label="حذف پیام‌های انتخاب‌شده"
            className="flex h-9 w-9 items-center justify-center rounded-full text-danger transition-colors hover:bg-danger/10 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </header>
    )
  }

  if (searchOpen) {
    return (
      <header
        className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border/80 bg-surface/95 px-3 backdrop-blur-md"
        style={{ paddingTop: 'var(--safe-top)' }}
      >
        <button
          type="button"
          onClick={onToggleSearch}
          aria-label="بستن جستجو"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-elevated"
        >
          <ArrowRight className="h-5 w-5" />
        </button>

        <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-surface-elevated/70 px-3 py-1.5">
          <Search className="h-4 w-4 shrink-0 text-text-muted" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="جستجو در گفتگو..."
            className="w-full bg-transparent text-xs text-text-primary placeholder:text-text-muted focus:outline-none"
          />
          {searchQuery && (
            <span className="shrink-0 text-[11px] font-medium text-text-muted">
              {totalMatches > 0
                ? `${toPersianDigits(activeMatchIndex + 1)} از ${toPersianDigits(totalMatches)}`
                : '۰ مورد'}
            </span>
          )}
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="پاک کردن جستجو"
              className="text-text-muted hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onPrevMatch}
            disabled={totalMatches === 0}
            aria-label="نتیجه قبلی"
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-elevated disabled:opacity-35"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNextMatch}
            disabled={totalMatches === 0}
            aria-label="نتیجه بعدی"
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-elevated disabled:opacity-35"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </header>
    )
  }

  return (
    <header
      className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-border/80 bg-surface/95 px-2.5 backdrop-blur-md sm:px-3"
      style={{ paddingTop: 'var(--safe-top)' }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت به گفتگوها"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-surface-elevated active:scale-95"
        >
          <ArrowRight className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={isAnonymous ? undefined : onOpenProfile}
          className={
            isAnonymous
              ? 'flex min-w-0 flex-1 items-center gap-2.5 rounded-xl py-1 pl-2 text-right cursor-default'
              : 'flex min-w-0 flex-1 items-center gap-2.5 rounded-xl py-1 pl-2 text-right transition-opacity hover:opacity-85 active:opacity-75'
          }
        >
          <div className="relative shrink-0">
            {isAnonymous ? (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-elevated text-text-secondary">
                <UserRound className="h-5 w-5" />
              </span>
            ) : (
              <>
                <Avatar
                  name={name}
                  size="md"
                  className="bg-gradient-to-br from-primary to-primary-hover text-text-on-brand ring-0"
                />
                {isOnline && (
                  <span
                    aria-label="آنلاین"
                    className="absolute bottom-0 left-0 h-2.5 w-2.5 rounded-full border-2 border-surface bg-success"
                  />
                )}
              </>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-sm font-extrabold text-text-primary">
                {isAnonymous ? 'کاربر ناشناس' : name}
              </h1>
              {isLocked && (
                <span
                  title="گفتگوی خصوصی و رمزنگاری‌شده"
                  className="inline-flex shrink-0 items-center text-primary"
                >
                  <Lock className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
              )}
              {isMuted && (
                <span title="بی‌صدا شده" className="inline-flex shrink-0 text-text-muted">
                  <BellOff className="h-3 w-3" />
                </span>
              )}
            </div>
            <p className="truncate text-[11px] font-medium text-text-muted">
              {isAnonymous
                ? 'گفتگوی سریع • هویت پنهان'
                : isMuted
                  ? 'اعلان‌ها بی‌صدا شده'
                  : lastSeen}
            </p>
          </div>
        </button>

        {isAnonymous && onRevealIdentity && (
          <button
            type="button"
            onClick={onRevealIdentity}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/35 bg-primary-soft px-2.5 py-1 text-[11px] font-extrabold text-primary transition-colors hover:bg-primary/20 active:scale-95"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>نمایش اطلاعات</span>
          </button>
        )}
      </div>

      <DropdownMenu
        align="end"
        items={menuItems}
        trigger={
          <span
            role="button"
            aria-label="منوی گفتگو"
            className="flex h-9 w-9 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary"
          >
            <MoreVertical className="h-5 w-5" />
          </span>
        }
      />
    </header>
  )
}
