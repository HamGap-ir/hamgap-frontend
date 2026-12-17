import { Moon, Sun } from 'lucide-react'
import type { MouseEvent } from 'react'
import { RippleButton } from '@/components/animations/ripple-button'
import { cn } from '@/lib/cn'
import { useThemeStore } from '@/stores/useThemeStore'

interface ThemeToggleButtonProps {
  variant?: 'icon' | 'sidebar'
  className?: string
}

/**
 * Animated Light/Dark toggle button that passes its center coordinates
 * to trigger a Telegram-style circular View-Transition wave.
 */
export function ThemeToggleButton({
  variant = 'icon',
  className,
}: ThemeToggleButtonProps) {
  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const isDark = theme === 'dark'

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    })
  }

  const animatedIcons = (
    <span className="relative flex h-4 w-4 items-center justify-center">
      <Sun
        className={cn(
          'absolute h-4 w-4 text-highlight transition-all duration-300 ease-out',
          isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-0 rotate-90 opacity-0',
        )}
      />
      <Moon
        className={cn(
          'absolute h-4 w-4 text-primary transition-all duration-300 ease-out',
          isDark ? 'scale-0 -rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100',
        )}
      />
    </span>
  )

  const rippleColor = isDark
    ? 'rgba(244, 185, 66, 0.28)'
    : 'rgba(20, 184, 166, 0.25)'

  if (variant === 'sidebar') {
    return (
      <RippleButton
        type="button"
        onClick={handleClick}
        rippleColor={rippleColor}
        className={cn(
          'inline-flex h-10 w-full items-center justify-between rounded-xl border border-border bg-surface-elevated/70 px-3.5 text-xs font-semibold text-text-primary transition-colors hover:bg-surface-elevated active:scale-[0.98]',
          className,
        )}
      >
        <span>{isDark ? 'حالت روز (روشن)' : 'حالت شب (تیره)'}</span>
        {animatedIcons}
      </RippleButton>
    )
  }

  return (
    <RippleButton
      type="button"
      onClick={handleClick}
      rippleColor={rippleColor}
      aria-label="تغییر تم"
      className={cn(
        'relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-primary transition-colors before:absolute before:-inset-1 before:content-[""] hover:bg-surface-elevated active:scale-95',
        className,
      )}
    >
      {animatedIcons}
    </RippleButton>
  )
}
