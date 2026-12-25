import type { ComponentPropsWithoutRef } from 'react'
import { Circle, CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

const toneConfig = {
  neutral: { Icon: Circle, className: 'bg-surface-subtle text-muted' },
  info: { Icon: Info, className: 'bg-accent-soft text-accent' },
  success: { Icon: CircleCheck, className: 'bg-success-soft text-success' },
  warning: { Icon: TriangleAlert, className: 'bg-warning-soft text-warning' },
  danger: { Icon: CircleAlert, className: 'bg-danger-soft text-danger' },
} as const

export type StatusTone = keyof typeof toneConfig

interface StatusIndicatorProps extends ComponentPropsWithoutRef<'span'> {
  tone?: StatusTone
  children: string
}

export function StatusIndicator({
  tone = 'neutral',
  className,
  children,
  ...props
}: StatusIndicatorProps) {
  const { Icon, className: toneClassName } = toneConfig[tone]

  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-medium whitespace-nowrap',
        toneClassName,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-[18px] shrink-0" />
      <span>{children}</span>
    </span>
  )
}
