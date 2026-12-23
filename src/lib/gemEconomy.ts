import { toPersianDigits } from '@/lib/persian'

// TODO(owner): load gem costs, daily fair-use cap & Free/Paid limits from backend config
export const DAILY_GEM_LIMIT = 60

export const GEM_COSTS = {
  exploreLike: 2,
  quickChatRandom: 1,
  quickChatGender: 3,
  directChatPublicId: 5,
} as const

export const PLAN_LIMITS = {
  free: {
    chatPhotosPerThread: 1,
    voiceMaxSeconds: 10 * 60,
    profilePhotos: 2,
  },
  paid: {
    chatPhotosPerThread: 5,
    voiceMaxSeconds: 30 * 60,
    profilePhotos: 6,
  },
} as const

// TODO(owner): use server resetAt ISO timestamp instead of local midnight
export function getSecondsUntilMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  )
  return Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000))
}

export function formatResetCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(clamped / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  const seconds = clamped % 60
  const hh = String(hours).padStart(2, '0')
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return toPersianDigits(`${hh}:${mm}:${ss}`)
}

export function formatResetDurationShort(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  if (clamped < 60) return 'کمتر از یک دقیقه'
  const hours = Math.floor(clamped / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  if (hours > 0 && minutes > 0) {
    return `${toPersianDigits(hours)} ساعت و ${toPersianDigits(minutes)} دقیقه`
  }
  if (hours > 0) {
    return `${toPersianDigits(hours)} ساعت`
  }
  return `${toPersianDigits(minutes)} دقیقه`
}
