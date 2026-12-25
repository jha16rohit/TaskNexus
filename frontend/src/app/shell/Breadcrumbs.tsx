import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { BreadcrumbItem } from './shellConfig'

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const earlyAncestorCutoff = items.length > 2 ? items.length - 2 : 1

  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1.5 text-label">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          const hideOnMobile = index < earlyAncestorCutoff

          return (
            <li
              key={`${item.label}-${index}`}
              className={cn(
                'min-w-0 items-center gap-1.5',
                hideOnMobile ? 'hidden md:flex' : 'flex',
              )}
            >
              {isLast ? (
                <span
                  aria-current="page"
                  title={item.label}
                  className="truncate font-medium text-ink"
                >
                  {item.label}
                </span>
              ) : item.to ? (
                <Link
                  to={item.to}
                  title={item.label}
                  className="truncate rounded-sm text-muted transition-[color] duration-150 hover:text-ink motion-reduce:transition-none"
                >
                  {item.label}
                </Link>
              ) : (
                <span title={item.label} className="truncate text-muted">
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-control" />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
