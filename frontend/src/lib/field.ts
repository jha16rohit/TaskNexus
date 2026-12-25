import type { ReactNode } from 'react'

export function getFieldDescribedBy(
  id: string,
  hint: ReactNode,
  error?: string,
): string | undefined {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}
