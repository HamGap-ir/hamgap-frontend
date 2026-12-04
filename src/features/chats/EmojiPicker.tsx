import { useEffect, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface RawEmojiItem {
  unicode: string
  label: string
  group?: number
  tags?: string[]
}

const RECENT_STORAGE_KEY = 'hamgap:recent-emojis'
const MAX_RECENT = 24

const CATEGORIES: { id: string; group?: number; label: string; icon: string }[] = [
  { id: 'recent', label: 'اخیر', icon: '🕒' },
  { id: '0', group: 0, label: 'لبخندها', icon: '😀' },
  { id: '1', group: 1, label: 'افراد', icon: '👋' },
  { id: '3', group: 3, label: 'طبیعت', icon: '🌿' },
  { id: '4', group: 4, label: 'خوراکی', icon: '🍕' },
  { id: '5', group: 5, label: 'سفر', icon: '✈️' },
  { id: '6', group: 6, label: 'فعالیت', icon: '⚽' },
  { id: '7', group: 7, label: 'اشیا', icon: '💡' },
  { id: '8', group: 8, label: 'نمادها', icon: '❤️' },
  { id: '9', group: 9, label: 'پرچم‌ها', icon: '🏳️' },
]

function loadRecentEmojis(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function saveRecentEmoji(emoji: string) {
  try {
    const current = loadRecentEmojis().filter((e) => e !== emoji)
    const next = [emoji, ...current].slice(0, MAX_RECENT)
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage quota errors
  }
}

export interface EmojiPickerProps {
  onSelect: (emoji: string) => void
  className?: string
  maxHeightClass?: string
}

export function EmojiPicker({
  onSelect,
  className,
  maxHeightClass = 'h-56',
}: EmojiPickerProps) {
  const [items, setItems] = useState<RawEmojiItem[] | null>(null)
  const [recent, setRecent] = useState<string[]>(() => loadRecentEmojis())
  const [activeCat, setActiveCat] = useState<string>(() =>
    loadRecentEmojis().length > 0 ? 'recent' : '0',
  )
  const [query, setQuery] = useState('')

  useEffect(() => {
    let cancelled = false
    import('emojibase-data/en/compact.json').then((mod) => {
      if (cancelled) return
      const data = (mod.default ?? mod) as RawEmojiItem[]
      setItems(
        data.filter((item) => typeof item.group === 'number' && item.group !== 2),
      )
    })
    return () => {
      cancelled = true
    }
  }, [])

  const visibleCategories = useMemo(
    () => CATEGORIES.filter((cat) => cat.id !== 'recent' || recent.length > 0),
    [recent.length],
  )

  const displayedEmojis = useMemo(() => {
    if (!items) return []
    const q = query.trim().toLowerCase()
    if (q) {
      return items
        .filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.tags?.some((t) => t.toLowerCase().includes(q)),
        )
        .slice(0, 120)
    }

    if (activeCat === 'recent') {
      return recent.map((unicode) => ({ unicode, label: unicode }))
    }

    const groupNum = Number(activeCat)
    return items.filter((item) => item.group === groupNum)
  }, [items, query, activeCat, recent])

  const handlePick = (emoji: string) => {
    saveRecentEmoji(emoji)
    setRecent((prev) => [emoji, ...prev.filter((e) => e !== emoji)].slice(0, MAX_RECENT))
    onSelect(emoji)
  }

  const activeCategoryLabel =
    query.trim()
      ? 'نتایج جستجو'
      : (visibleCategories.find((c) => c.id === activeCat)?.label ?? 'ایموجی‌ها')

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm',
        className,
      )}
    >
      {/* Search Bar */}
      <div className="flex items-center gap-2 border-b border-border/70 px-2.5 py-1.5">
        <Search className="h-3.5 w-3.5 shrink-0 text-text-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی ایموجی (مثلاً heart, smile)..."
          className="w-full bg-transparent text-xs text-text-primary placeholder:text-text-muted focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="پاک کردن جستجو"
            className="text-text-muted hover:text-text-primary"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category Tabs */}
      {!query.trim() && (
        <div className="flex items-center justify-between gap-0.5 overflow-x-auto border-b border-border/70 bg-surface-elevated/40 px-1.5 py-1">
          {visibleCategories.map((cat) => {
            const isActive = activeCat === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                title={cat.label}
                aria-label={cat.label}
                onClick={() => setActiveCat(cat.id)}
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm transition-colors',
                  isActive
                    ? 'bg-primary-soft text-primary ring-1 ring-primary/30'
                    : 'opacity-75 hover:bg-surface-elevated hover:opacity-100',
                )}
              >
                {cat.icon}
              </button>
            )
          })}
        </div>
      )}

      {/* Active Category Label + Emoji Grid */}
      <div className={cn('overflow-y-auto p-2', maxHeightClass)}>
        <p className="mb-1.5 px-1 text-[11px] font-bold text-text-muted">
          {activeCategoryLabel}
        </p>

        {!items ? (
          <div className="flex h-32 items-center justify-center text-xs text-text-muted">
            در حال بارگذاری ایموجی‌ها...
          </div>
        ) : displayedEmojis.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-xs text-text-muted">
            ایموجی مورد نظر پیدا نشد
          </div>
        ) : (
          <div className="grid grid-cols-8 gap-1">
            {displayedEmojis.map((item, idx) => (
              <button
                key={`${item.unicode}-${idx}`}
                type="button"
                title={item.label}
                onClick={() => handlePick(item.unicode)}
                className="flex h-8 w-full items-center justify-center rounded-lg text-xl transition-transform hover:bg-surface-elevated active:scale-90"
              >
                {item.unicode}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
