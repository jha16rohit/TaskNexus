import type { ComponentPropsWithRef } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'icon'

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary:
    'border border-control bg-surface text-ink hover:border-control-hover hover:bg-surface-subtle',
  ghost: 'text-ink hover:bg-surface-subtle',
  danger: 'bg-danger text-on-danger hover:bg-danger-hover',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 text-label',
  md: 'min-h-11 px-4 text-body',
  icon: 'size-11 p-0',
}

export function Button({
  ref,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-[color,background-color,border-color] duration-150 disabled:pointer-events-none disabled:opacity-55 motion-reduce:transition-none',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
    >
      {isLoading ? (
        <LoaderCircle aria-hidden="true" className="size-[18px] motion-safe:animate-spin" />
      ) : null}
      {children}
    </button>
  )
}
