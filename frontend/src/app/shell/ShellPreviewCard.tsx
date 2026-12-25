import { Link } from 'react-router-dom'
import { FolderKanban, Palette, Search, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/Card'

interface CardAction {
  label: string
  to: string
}

interface ShellPreviewCardProps {
  icon: LucideIcon
  title: string
  description: string
  primaryAction?: CardAction
  secondaryAction?: CardAction
}

const primaryLinkClasses =
  'inline-flex min-h-11 items-center justify-center rounded-control bg-accent px-4 text-body font-medium text-on-accent transition-[background-color] duration-150 hover:bg-accent-hover motion-reduce:transition-none'
const secondaryLinkClasses =
  'inline-flex min-h-11 items-center justify-center rounded-control border border-control bg-surface px-4 text-body font-medium text-ink transition-[color,background-color,border-color] duration-150 hover:border-control-hover hover:bg-surface-subtle motion-reduce:transition-none'

export function ShellPreviewCard({
  icon: Icon,
  title,
  description,
  primaryAction,
  secondaryAction,
}: ShellPreviewCardProps) {
  return (
    <Card variant="feature" className="overflow-hidden">
      <div className="grid xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="p-6 sm:p-8">
          <span
            aria-hidden="true"
            className="inline-flex size-11 items-center justify-center rounded-control border border-border bg-accent-soft text-accent"
          >
            <Icon className="size-5" />
          </span>
          <h2 className="mt-5 text-title-sm font-semibold tracking-tight text-ink">{title}</h2>
          <p className="mt-2 max-w-2xl text-body text-muted">{description}</p>
          {primaryAction || secondaryAction ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {primaryAction ? (
                <Link to={primaryAction.to} className={primaryLinkClasses}>
                  {primaryAction.label}
                </Link>
              ) : null}
              {secondaryAction ? (
                <Link to={secondaryAction.to} className={secondaryLinkClasses}>
                  {secondaryAction.label}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="border-t border-border bg-surface-subtle/60 p-6 sm:p-7 xl:border-t-0 xl:border-l">
          <p className="text-caption font-semibold tracking-[0.12em] text-muted uppercase">
            Shell shortcuts
          </p>
          <ul className="mt-4 space-y-4">
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-control bg-surface text-muted"
              >
                <Search className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-label font-semibold text-ink">Search and jump</p>
                <p className="mt-0.5 text-caption text-muted">
                  Use Ctrl K or the header search button.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-control bg-surface text-muted"
              >
                <FolderKanban className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-label font-semibold text-ink">Project context</p>
                <p className="mt-0.5 text-caption text-muted">
                  Open a project to use its tabs and breadcrumbs.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-control bg-surface text-muted"
              >
                <Palette className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-label font-semibold text-ink">Theme control</p>
                <p className="mt-0.5 text-caption text-muted">
                  Switch light, dark or system in the sidebar or menu.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </Card>
  )
}
