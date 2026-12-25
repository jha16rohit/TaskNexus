import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

export function Skeleton({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      aria-hidden="true"
      {...props}
      className={cn(
        'animate-pulse rounded-control bg-surface-subtle motion-reduce:animate-none',
        className,
      )}
    />
  )
}
