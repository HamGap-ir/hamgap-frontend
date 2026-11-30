import { Moon, Sun } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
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
  const { theme, toggleTheme } = useThemeStore()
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

  if (variant === 'sidebar') {
    return (
      <Button
        variant="outline"
        onClick={handleClick}
        className={cn('w-full justify-between bg-surface-elevated/70 px-3.5 text-xs', className)}
      >
        <span>{isDark ? 'حالت روز (روشن)' : 'حالت شب (تیره)'}</span>
        {animatedIcons}
      </Button>
    )
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleClick}
      aria-label="تغییر تم"
      className={cn('h-9 w-9', className)}
    >
      {animatedIcons}
    </Button>
  )
}
