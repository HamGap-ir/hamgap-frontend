const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const

/**
 * Converts all ASCII digits (0-9) in a string or number to Persian digits (۰-۹).
 */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit)
}

/**
 * Normalizes Persian (۰-۹) and Arabic-Indic (٠-٩) digits to ASCII (0-9) for state/API.
 */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
}

/**
 * Formats a numeric toman amount with Persian thousands separators and unit.
 */
export function formatToman(amount: number): string {
  return `${toPersianDigits(Math.round(amount).toLocaleString('en-US')).replace(/,/g, '٬')} تومان`
}

/**
 * Formats a numeric toman amount converted to Rial (× 10) with Persian digits and separators.
 */
export function formatRial(tomanAmount: number): string {
  return `${toPersianDigits(Math.round(tomanAmount * 10).toLocaleString('en-US')).replace(/,/g, '٬')} ریال`
}

const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'] as const
const TEENS = [
  'ده',
  'یازده',
  'دوازده',
  'سیزده',
  'چهارده',
  'پانزده',
  'شانزده',
  'هفده',
  'هجده',
  'نوزده',
] as const
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'] as const
const HUNDREDS = [
  '',
  'صد',
  'دویست',
  'سیصد',
  'چهارصد',
  'پانصد',
  'ششصد',
  'هفتصد',
  'هشتصد',
  'نهصد',
] as const
const SCALE = ['', 'هزار', 'میلیون', 'میلیارد'] as const

function chunkToPersianWords(n: number): string {
  const parts: string[] = []
  const h = Math.floor(n / 100)
  const rem = n % 100
  if (h > 0) parts.push(HUNDREDS[h])
  if (rem >= 10 && rem < 20) {
    parts.push(TEENS[rem - 10])
  } else {
    const t = Math.floor(rem / 10)
    const o = rem % 10
    if (t > 0) parts.push(TENS[t])
    if (o > 0) parts.push(ONES[o])
  }
  return parts.join(' و ')
}

/**
 * Converts a non-negative integer into Persian words (up to billions).
 */
export function numberToPersianWords(value: number): string {
  if (!Number.isFinite(value)) return 'صفر'
  const safe = Math.floor(Math.abs(value))
  if (safe === 0) return 'صفر'
  const groups: string[] = []
  let num = safe
  let scaleIdx = 0
  while (num > 0 && scaleIdx < SCALE.length) {
    const chunk = num % 1000
    if (chunk > 0) {
      const scale = SCALE[scaleIdx]
      // Say «هزار» instead of «یک هزار» for 1000–1999 (when it is the leading group).
      const words =
        chunk === 1 && scaleIdx === 1 && num < 1000 ? '' : chunkToPersianWords(chunk)
      groups.unshift(scale ? (words ? `${words} ${scale}` : scale) : words)
    }
    num = Math.floor(num / 1000)
    scaleIdx += 1
  }
  return groups.join(' و ')
}
