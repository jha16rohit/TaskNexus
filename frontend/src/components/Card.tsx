import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

export type CardVariant = 'panel' | 'feature'

interface CardProps extends ComponentPropsWithoutRef<'div'> {
  variant?: CardVariant
}

const variantClasses: Record<CardVariant, string> = {
  panel: 'rounded-panel',
  feature: 'rounded-feature',
}

export function Card({ variant = 'panel', className, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cn('border border-border bg-surface', variantClasses[variant], className)}
    />
  )
}
