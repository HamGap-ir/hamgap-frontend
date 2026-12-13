import { useCallback, useEffect, useRef, useState } from 'react'

/** Shared auto-dismissing toast state with unmount cleanup. */
export function useToast(defaultDurationMs = 2400) {
  const [toast, setToast] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const clearToast = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setToast(null)
  }, [])

  const showToast = useCallback(
    (msg: string, durationMs = defaultDurationMs) => {
      setToast(msg)
      if (timerRef.current) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        setToast(null)
        timerRef.current = null
      }, durationMs)
    },
    [defaultDurationMs],
  )

  return { toast, showToast, clearToast }
}
