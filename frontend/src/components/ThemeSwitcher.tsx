import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useTheme } from '@/hooks/useTheme'
import type { ThemePreference } from './theme-context'

interface ThemeOption {
  value: ThemePreference
  label: string
  icon: LucideIcon
}

const themeOptions: ThemeOption[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

interface ThemeSwitcherProps {
  className?: string
  labelClassName?: string
}

export function ThemeSwitcher({ className, labelClassName = '' }: ThemeSwitcherProps) {
  const { preference, setPreference } = useTheme()

  return (
    <div role="group" aria-label="Theme" className={cn('grid gap-1', className)}>
      {themeOptions.map((option) => {
        const Icon = option.icon
        const isActive = preference === option.value

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            title={`Theme: ${option.label}`}
            onClick={() => setPreference(option.value)}
            className={cn(
              'inline-flex min-h-9 min-w-0 items-center justify-center gap-1.5 rounded-control border px-1.5 text-caption font-medium transition-[color,background-color,border-color] duration-150 motion-reduce:transition-none',
              isActive
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-transparent text-muted hover:bg-surface-subtle hover:text-ink',
            )}
          >
            <Icon aria-hidden="true" className="size-[18px] shrink-0" />
            <span className={labelClassName}>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
