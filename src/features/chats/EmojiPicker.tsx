import { useEffect, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface RawEmojiItem {
  unicode: string
  hexcode?: string
  label: string
  group?: number
  tags?: string[]
}

const tofuSupportCache = new Map<string, boolean>()
let tofuCanvasCtx: CanvasRenderingContext2D | null | undefined
let tofuRefPixels: Uint8ClampedArray | null = null

function isLikelyUnsupportedRange(hexcode?: string) {
  if (!hexcode) return false
  return (
    hexcode.startsWith('1FA') ||
    hexcode.includes('200D') ||
    hexcode.startsWith('1F97') ||
    hexcode.startsWith('1F9A') ||
    hexcode.startsWith('1F9C') ||
    hexcode.startsWith('1F6D') ||
    hexcode.startsWith('1F7F')
  )
}

function isEmojiRenderable(unicode: string, hexcode?: string): boolean {
  if (!isLikelyUnsupportedRange(hexcode)) return true
  const cached = tofuSupportCache.get(unicode)
  if (cached !== undefined) return cached

  if (typeof document === 'undefined') return true
  if (tofuCanvasCtx === undefined) {
    const canvas = document.createElement('canvas')
    canvas.width = 16
    canvas.height = 16
    tofuCanvasCtx = canvas.getContext('2d', { willReadFrequently: true })
    if (tofuCanvasCtx) {
      tofuCanvasCtx.font = '14px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'
      tofuCanvasCtx.textBaseline = 'top'
      tofuCanvasCtx.clearRect(0, 0, 16, 16)
      tofuCanvasCtx.fillText('\uFFFF', 0, 0)
      tofuRefPixels = tofuCanvasCtx.getImageData(0, 0, 16, 16).data
    }
  }

  if (!tofuCanvasCtx || !tofuRefPixels) {
    tofuSupportCache.set(unicode, true)
    return true
  }

  tofuCanvasCtx.clearRect(0, 0, 16, 16)
  tofuCanvasCtx.fillText(unicode, 0, 0)
  const pixels = tofuCanvasCtx.getImageData(0, 0, 16, 16).data

  let sameAsTofu = true
  let hasInk = false
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] > 0) hasInk = true
    if (
      pixels[i] !== tofuRefPixels[i] ||
      pixels[i + 1] !== tofuRefPixels[i + 1] ||
      pixels[i + 2] !== tofuRefPixels[i + 2] ||
      pixels[i + 3] !== tofuRefPixels[i + 3]
    ) {
      sameAsTofu = false
      break
    }
  }

  const ok = hasInk && !sameAsTofu
  tofuSupportCache.set(unicode, ok)
  return ok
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
  onClose?: () => void
  className?: string
  maxHeightClass?: string
}

export function EmojiPicker({
  onSelect,
  onClose,
  className,
  maxHeightClass = 'h-56',
}: EmojiPickerProps) {
  const [items, setItems] = useState<RawEmojiItem[] | null>(null)
  const [recent, setRecent] = useState<string[]>(() => loadRecentEmojis())
  const [displayedRecent, setDisplayedRecent] = useState<string[]>(() => loadRecentEmojis())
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
        data.filter(
          (item) =>
            typeof item.group === 'number' &&
            item.group !== 2 &&
            isEmojiRenderable(item.unicode, item.hexcode),
        ),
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
      return displayedRecent.map((unicode) => ({ unicode, label: unicode }))
    }

    const groupNum = Number(activeCat)
    return items.filter((item) => item.group === groupNum)
  }, [items, query, activeCat, displayedRecent])

  const handlePick = (emoji: string) => {
    saveRecentEmoji(emoji)
    const next = [emoji, ...recent.filter((e) => e !== emoji)].slice(0, MAX_RECENT)
    setRecent(next)
    if (activeCat !== 'recent') {
      setDisplayedRecent(next)
    }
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
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن ایموجی‌ها"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
          >
            <X className="h-4 w-4" />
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
                onClick={() => {
                  if (cat.id === 'recent') {
                    setDisplayedRecent(recent)
                  }
                  setActiveCat(cat.id)
                }}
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
        <p className="mb-1.5 px-1 text-xs font-bold text-text-muted">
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
