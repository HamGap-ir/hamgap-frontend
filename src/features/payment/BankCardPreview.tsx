import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'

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

/**
 * Finalized HamGap lapis-navy metallic bank card preview
 * with brushed metal texture, soft brand glows & concentric bank arcs.
 */
export function BankCardPreview({
  cardNumber,
  ownerName,
  bankName,
  onCopy,
}: BankCardPreviewProps) {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)
  const groups = formatCardGroups(cardNumber)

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

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#161F33] via-[#12192B] to-[#1A1324] p-5 text-white ring-1 ring-primary/30 shadow-[0_14px_34px_rgba(14,20,34,0.45)]">
      {/* Brushed metallic finish + top glint + brand ambient glows + concentric arcs */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.45) 0 1px, transparent 1px 3px)',
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -start-10 h-48 w-60 rounded-full bg-primary/28 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -end-10 h-48 w-56 rounded-full bg-accent/22 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 420 260"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]"
      >
        <circle cx="355" cy="215" r="115" stroke="#E2E8F0" strokeWidth="1" />
        <circle cx="355" cy="215" r="82" stroke="#E2E8F0" strokeWidth="0.8" />
        <circle cx="355" cy="215" r="50" stroke="#E2E8F0" strokeWidth="0.7" />
      </svg>

      <div className="relative flex flex-col gap-5">
        {/* Top Row: Bank Name + Gold EMV Chip & Contactless NFC */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-extrabold tracking-tight">{bankName}</p>
            <p className="mt-0.5 text-[11px] font-medium text-white/60">
              شبکه شتاب • کارت‌به‌کارت
            </p>
          </div>

          <div className="flex items-center gap-2.5" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              className="text-white/55"
            >
              <path
                d="M8.5 15.5a5 5 0 0 1 0-7M12 18a8.5 8.5 0 0 1 0-12M15.5 20.5a12 12 0 0 1 0-17"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>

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
              <rect
                x="16"
                y="10"
                width="10"
                height="12"
                rx="2"
                fill="none"
                stroke="#6E5019"
                strokeWidth="0.9"
                strokeOpacity="0.6"
              />
            </svg>
          </div>
        </div>

        {/* Embossed-style 16-digit Card Number */}
        <div
          dir="ltr"
          className="flex items-center justify-between gap-2 px-1 py-2 text-center text-lg font-extrabold tracking-[0.14em] text-white/95 tabular-nums [text-shadow:0_1px_2px_rgba(0,0,0,0.75)] sm:text-xl"
        >
          {groups.map((grp, idx) => (
            <span key={idx}>{grp}</span>
          ))}
        </div>

        {/* Bottom Row: Cardholder Name + Copy Button */}
        <div className="flex items-end justify-between gap-2 border-t border-white/10 pt-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-white/55">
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
                ? 'border-white/35 bg-white/25 text-white'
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
  )
}
