import { useEffect, useState } from 'react'
import {
  formatResetCountdown,
  formatResetDurationShort,
  getSecondsUntilMidnight,
} from '@/lib/gemEconomy'

export function useMidnightCountdown(enabled = true) {
  const [secondsLeft, setSecondsLeft] = useState(() => getSecondsUntilMidnight())

  useEffect(() => {
    if (!enabled) return
    const id = window.setInterval(() => {
      setSecondsLeft(getSecondsUntilMidnight())
    }, 1000)
    return () => window.clearInterval(id)
  }, [enabled])

  return {
    secondsLeft,
    clockLabel: formatResetCountdown(secondsLeft),
    shortLabel: formatResetDurationShort(secondsLeft),
  }
}
