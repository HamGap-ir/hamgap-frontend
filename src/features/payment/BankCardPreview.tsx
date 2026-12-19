import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

type CardThemeVariant =
  | 'classic-bank'
  | 'titanium-light'
  | 'hamgap-turquoise'
  | 'hamgap-lapis'

const CARD_VARIANTS: { id: CardThemeVariant; label: string }[] = [
  { id: 'classic-bank', label: 'کلاسیک بانکی' },
  { id: 'titanium-light', label: 'تیتانیوم روشن' },
  { id: 'hamgap-turquoise', label: 'فیروزه‌ای هم‌گپ' },
  { id: 'hamgap-lapis', label: 'لاجوردی هم‌گپ' },
]

interface BankCardPreviewProps {
  cardNumber: string
  ownerName: string
  bankName: string
  onCopy: () => void
}

function formatCardGroups(raw: string): string[] {
  const digits = raw.replace(/\D/g, '').slice(0, 16)
  const groups: string[] = []
  for (let i = 0; i < digits.length; i += 4) {
    groups.push(toPersianDigits(digits.slice(i, i + 4)))
  }
  return groups
}

function CardBackgroundLayer({ variant }: { variant: CardThemeVariant }) {
  if (variant === 'classic-bank') {
    return (
      <>
        {/* Subtle horizontal metallic brushing + platinum rim highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.45) 0 1px, transparent 1px 3px)',
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -start-12 h-52 w-72 rotate-12 rounded-full bg-white/[0.06] blur-2xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 420 260"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
        >
          <circle cx="355" cy="215" r="115" stroke="#E2E8F0" strokeWidth="1" />
          <circle cx="355" cy="215" r="82" stroke="#E2E8F0" strokeWidth="0.8" />
          <circle cx="355" cy="215" r="50" stroke="#E2E8F0" strokeWidth="0.7" />
        </svg>
      </>
    )
  }

  if (variant === 'titanium-light') {
    return (
      <>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.7) 0 1px, transparent 1px 3px)',
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -start-10 h-56 w-72 rotate-12 rounded-full bg-white/75 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -end-10 h-48 w-56 rounded-full bg-[#9CA3AF]/25 blur-2xl"
        />
      </>
    )
  }

  if (variant === 'hamgap-lapis') {
    return (
      <>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -start-10 h-48 w-60 rounded-full bg-primary/30 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -end-10 h-48 w-56 rounded-full bg-accent/25 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 240 160"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
        >
          <defs>
            <pattern id="girihLapis" width="48" height="48" patternUnits="userSpaceOnUse">
              <path
                d="M24 0L36 12L48 24L36 36L24 48L12 36L0 24L12 12Z"
                stroke="#F5E1A4"
                strokeWidth="0.75"
              />
              <circle cx="24" cy="24" r="3" stroke="#F5E1A4" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="240" height="160" fill="url(#girihLapis)" />
        </svg>
      </>
    )
  }

  // 'hamgap-turquoise': deep Persian turquoise matching HamGap brand palette
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -start-10 h-48 w-64 rotate-12 rounded-full bg-highlight/15 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -end-8 h-44 w-52 rounded-full bg-primary/35 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 240 160"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]"
      >
        <defs>
          <pattern id="girihTurquoise" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M24 0L36 12L48 24L36 36L24 48L12 36L0 24L12 12Z"
              stroke="#FEF08A"
              strokeWidth="0.75"
            />
            <path
              d="M24 8L32 24L24 40L16 24Z"
              stroke="#FEF08A"
              strokeWidth="0.55"
            />
            <circle cx="24" cy="24" r="2.8" stroke="#FEF08A" strokeWidth="0.55" />
          </pattern>
        </defs>
        <rect width="240" height="160" fill="url(#girihTurquoise)" />
      </svg>
    </>
  )
}

export function BankCardPreview({
  cardNumber,
  ownerName,
  bankName,
  onCopy,
}: BankCardPreviewProps) {
  const [variant, setVariant] = useState<CardThemeVariant>('hamgap-lapis')
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)
  const groups = formatCardGroups(cardNumber)
  const isLight = variant === 'titanium-light'

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyClick = () => {
    onCopy()
    setCopied(true)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800)
  }

  const surfaceClass: Record<CardThemeVariant, string> = {
    'classic-bank':
      'bg-gradient-to-br from-[#2B303A] via-[#1C2028] to-[#111318] text-white ring-1 ring-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.42)]',
    'titanium-light':
      'bg-gradient-to-br from-[#F8F9FA] via-[#E9ECEF] to-[#D5DAE0] text-[#111827] ring-1 ring-black/10 shadow-[0_12px_30px_rgba(0,0,0,0.16)]',
    'hamgap-turquoise':
      'bg-gradient-to-br from-[#0F6E6C] via-[#0B4F50] to-[#082E33] text-white ring-1 ring-highlight/30 shadow-[0_14px_34px_rgba(8,46,51,0.45)]',
    'hamgap-lapis':
      'bg-gradient-to-br from-[#161F33] via-[#12192B] to-[#1A1324] text-white ring-1 ring-primary/30 shadow-[0_14px_34px_rgba(14,20,34,0.45)]',
  }

  return (
    <div className="flex flex-col gap-2.5">
      {import.meta.env.DEV && (
        <div className="flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-border bg-surface p-1">
          {CARD_VARIANTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setVariant(item.id)}
              className={cn(
                'rounded-xl px-2.5 py-1 text-xs font-bold transition-colors',
                variant === item.id
                  ? 'bg-primary text-text-on-brand shadow-2xs'
                  : 'text-text-muted hover:text-text-primary',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div
        className={cn(
          'relative overflow-hidden rounded-3xl p-5 transition-all duration-300',
          surfaceClass[variant],
        )}
      >
        <CardBackgroundLayer variant={variant} />

        <div className="relative flex flex-col gap-5">
          {/* Top Row: Bank Name + Real Gold EMV Chip & Contactless NFC */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-extrabold tracking-tight">{bankName}</p>
              <p
                className={cn(
                  'mt-0.5 text-[11px] font-medium',
                  isLight ? 'text-[#4B5563]' : 'text-white/60',
                )}
              >
                شبکه شتاب • کارت‌به‌کارت
              </p>
            </div>

            <div className="flex items-center gap-2.5" aria-hidden="true">
              {/* Contactless NFC Waves */}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                className={isLight ? 'text-[#4B5563]/75' : 'text-white/55'}
              >
                <path
                  d="M8.5 15.5a5 5 0 0 1 0-7M12 18a8.5 8.5 0 0 1 0-12M15.5 20.5a12 12 0 0 1 0-17"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>

              {/* Realistic Metallic Gold EMV Chip */}
              <svg width="42" height="32" viewBox="0 0 42 32" fill="none" className="drop-shadow-xs">
                <defs>
                  <linearGradient id="emvGold" x1="0" y1="0" x2="42" y2="32" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F5E1A4" />
                    <stop offset="48%" stopColor="#D6AE5C" />
                    <stop offset="100%" stopColor="#9E7630" />
                  </linearGradient>
                </defs>
                <rect x="0.75" y="0.75" width="40.5" height="30.5" rx="6" fill="url(#emvGold)" stroke="#8B6828" strokeWidth="1" />
                <path
                  d="M14 1V31M28 1V31M1 11H14M28 11H41M1 21H14M28 21H41M14 16H28"
                  stroke="#6E5019"
                  strokeWidth="0.9"
                  strokeOpacity="0.65"
                />
                <rect x="16" y="10" width="10" height="12" rx="2" fill="none" stroke="#6E5019" strokeWidth="0.9" strokeOpacity="0.6" />
              </svg>
            </div>
          </div>

          {/* Embossed-style 16-digit Card Number */}
          <div
            dir="ltr"
            className={cn(
              'flex items-center justify-between gap-2 px-1 py-2 text-center text-lg font-extrabold tracking-[0.14em] tabular-nums sm:text-xl',
              isLight
                ? 'text-[#111827] [text-shadow:0_1px_0_rgba(255,255,255,0.85)]'
                : 'text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.75)]',
            )}
          >
            {groups.map((grp, idx) => (
              <span key={idx}>{grp}</span>
            ))}
          </div>

          {/* Bottom Row: Cardholder Name + Copy Button */}
          <div
            className={cn(
              'flex items-end justify-between gap-2 border-t pt-3',
              isLight ? 'border-black/10' : 'border-white/10',
            )}
          >
            <div className="min-w-0">
              <p
                className={cn(
                  'text-[11px] font-medium',
                  isLight ? 'text-[#6B7280]' : 'text-white/55',
                )}
              >
                نام دارنده کارت
              </p>
              <p className="mt-0.5 truncate text-sm font-bold">{ownerName}</p>
            </div>

            <button
              type="button"
              onClick={handleCopyClick}
              className={cn(
                'inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold backdrop-blur-xs transition-colors active:scale-95',
                copied
                  ? isLight
                    ? 'border-black/25 bg-black/10 text-[#111827]'
                    : 'border-white/35 bg-white/25 text-white'
                  : isLight
                    ? 'border-black/15 bg-black/5 text-[#111827] hover:bg-black/10'
                    : 'border-white/15 bg-white/10 text-white hover:bg-white/20',
              )}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>کپی شماره کارت</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
