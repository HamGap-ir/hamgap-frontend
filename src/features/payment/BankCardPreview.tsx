import { Copy, CreditCard } from 'lucide-react'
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

export function BankCardPreview({
  cardNumber,
  ownerName,
  bankName,
  onCopy,
}: BankCardPreviewProps) {
  const groups = formatCardGroups(cardNumber)

  return (
    <div className="relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-primary via-primary-hover to-primary-hover p-5 text-text-on-brand shadow-overlay">
      {/* Decorative Ambient Glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -start-10 h-36 w-36 rounded-full bg-white/15 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -end-8 h-40 w-40 rounded-full bg-black/20 blur-2xl"
      />

      <div className="relative flex flex-col gap-5">
        {/* Top Row: Bank + Card Chip */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/20 backdrop-blur-xs">
              <CreditCard className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-extrabold">{bankName}</p>
              <p className="text-xs text-text-on-brand/85">انتقال کارت‌به‌کارت</p>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="flex h-7 w-10 items-center justify-center rounded-lg border border-white/35 bg-white/15"
          >
            <span className="h-4 w-6 rounded-sm border border-white/45" />
          </span>
        </div>

        {/* 16-digit Card Number (Vazirmatn font + tabular-nums) */}
        <div
          dir="ltr"
          className="flex items-center justify-between gap-2 rounded-2xl bg-black/25 px-4 py-3 text-center text-lg font-extrabold tracking-[0.12em] tabular-nums backdrop-blur-xs sm:text-xl"
        >
          {groups.map((grp, idx) => (
            <span key={idx}>{grp}</span>
          ))}
        </div>

        {/* Bottom Row: Owner + 1-Tap Copy */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-text-on-brand/85">به نام</p>
            <p className="truncate text-sm font-extrabold">{ownerName}</p>
          </div>

          <button
            type="button"
            onClick={onCopy}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-black/25 px-3.5 py-2 text-xs font-extrabold text-text-on-brand backdrop-blur-xs transition-colors hover:bg-black/35 active:scale-95"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>کپی شماره کارت</span>
          </button>
        </div>
      </div>
    </div>
  )
}
