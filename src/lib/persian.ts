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
