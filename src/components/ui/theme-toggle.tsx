import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useThemeStore } from '@/stores/useThemeStore'

interface ThemeToggleButtonProps {
  variant?: 'icon' | 'sidebar'
  className?: string
}

/** Lightweight Light/Dark toggle button without heavy View-Transition overhead. */
export function ThemeToggleButton({
  variant = 'icon',
  className,
}: ThemeToggleButtonProps) {
  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const isDark = theme === 'dark'

  const icon = isDark ? (
    <Sun className="h-4 w-4 text-highlight transition-transform duration-150" />
  ) : (
    <Moon className="h-4 w-4 text-primary transition-transform duration-150" />
  )

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className={cn(
          'inline-flex h-10 w-full items-center justify-between rounded-xl border border-border bg-surface-elevated/70 px-3.5 text-xs font-semibold text-text-primary transition-colors hover:bg-surface-elevated active:scale-[0.98]',
          className,
        )}
      >
        <span>{isDark ? 'حالت روز (روشن)' : 'حالت شب (تیره)'}</span>
        {icon}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="تغییر تم"
      className={cn(
        'relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-primary transition-colors before:absolute before:-inset-1 before:content-[""] hover:bg-surface-elevated active:scale-95',
        className,
      )}
    >
      {icon}
    </button>
  )
}
