import type { ReactNode } from 'react'

interface PreviewSectionProps {
  id: string
  title: string
  description?: string
  children: ReactNode
}

export function PreviewSection({ id, title, description, children }: PreviewSectionProps) {
  const headingId = `${id}-heading`

  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <div className="space-y-1">
        <h2 id={headingId} className="text-title font-semibold text-ink">
          {title}
        </h2>
        {description ? <p className="max-w-3xl text-body text-muted">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}
