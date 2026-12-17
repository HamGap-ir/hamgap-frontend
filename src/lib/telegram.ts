interface TelegramWebApp {
  ready?: () => void
  expand?: () => void
  disableVerticalSwipes?: () => void
  HapticFeedback?: {
    impactOccurred?: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void
    notificationOccurred?: (type: 'error' | 'success' | 'warning') => void
  }
}

interface TelegramWindow {
  Telegram?: {
    WebApp?: TelegramWebApp
  }
}

function getWebApp(): TelegramWebApp | undefined {
  if (typeof window === 'undefined') return undefined
  return (window as unknown as TelegramWindow).Telegram?.WebApp
}

export function isTelegramMiniApp(): boolean {
  return Boolean(getWebApp())
}

export function initTelegramMiniApp(): void {
  const webApp = getWebApp()
  if (!webApp) return
  try {
    webApp.ready?.()
    webApp.expand?.()
    webApp.disableVerticalSwipes?.()
  } catch {
    // Ignore errors in non-Telegram or older WebView environments
  }
}

export function hapticImpact(style: 'light' | 'medium' | 'heavy' = 'light'): void {
  try {
    getWebApp()?.HapticFeedback?.impactOccurred?.(style)
  } catch {
    // Ignore unsupported haptic calls
  }
}

export function hapticNotify(type: 'error' | 'success' | 'warning'): void {
  try {
    getWebApp()?.HapticFeedback?.notificationOccurred?.(type)
  } catch {
    // Ignore unsupported haptic calls
  }
}
