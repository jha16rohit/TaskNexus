import { NavLink } from 'react-router-dom'
import { LayoutGrid, type LucideIcon } from 'lucide-react'
import { Skeleton } from '@/components/Skeleton'
import { useSession } from '@/features/session/useSession'
import { EFFECTIVE_ROLE_LABELS } from '@/lib/access'
import { cn } from '@/lib/cn'
import {
  PROJECT_VIEWS,
  WORKSPACE_PAGES,
  getProjectDisplayName,
  getProjectPath,
} from './shellConfig'

interface ShellNavigationProps {
  projectId?: string
  compactAtTablet?: boolean
  onNavigate?: () => void
}

interface NavigationLinkProps {
  to: string
  icon: LucideIcon
  label: string
  compactAtTablet: boolean
  onNavigate?: () => void
  end?: boolean
}

function NavigationLink({
  to,
  icon: Icon,
  label,
  compactAtTablet,
  onNavigate,
  end = false,
}: NavigationLinkProps) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      title={compactAtTablet ? label : undefined}
      className={({ isActive }) =>
        cn(
          'relative flex min-h-11 items-center gap-3 rounded-control px-3 text-body font-medium transition-[color,background-color] duration-150 motion-reduce:transition-none',
          compactAtTablet ? 'justify-center lg:justify-start' : 'justify-start',
          isActive
            ? 'bg-accent-soft text-accent'
            : 'text-muted hover:bg-surface-subtle hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive ? (
            <span
              aria-hidden="true"
              className="absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-r-full bg-accent"
            />
          ) : null}
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          <span className={compactAtTablet ? 'sr-only lg:not-sr-only' : ''}>{label}</span>
        </>
      )}
    </NavLink>
  )
}

export function WorkspaceContextCard({ className }: { className?: string }) {
  const sessionQuery = useSession()
  const session = sessionQuery.data

  return (
    <div
      className={cn(
        'rounded-panel border border-border bg-surface-subtle/60 p-3 lg:p-4',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent"
        >
          <LayoutGrid className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-caption font-semibold tracking-[0.12em] text-muted uppercase">
            Mock workspace
          </p>
          {session ? (
            <>
              <p className="truncate text-body font-semibold text-ink">{session.workspace.name}</p>
              <p className="truncate text-caption text-muted">{session.user.name}</p>
              <p className="truncate text-caption text-muted">
                {EFFECTIVE_ROLE_LABELS[session.effectiveRole]}
              </p>
            </>
          ) : sessionQuery.isError ? (
            <>
              <p className="truncate text-body font-semibold text-ink">Workspace unavailable</p>
              <p className="truncate text-caption text-muted">Reload to retry the mock session</p>
            </>
          ) : (
            <>
              <p role="status" className="sr-only">
                Loading mock workspace
              </p>
              <Skeleton className="mt-1 h-5 w-32" />
              <Skeleton className="mt-1.5 h-3.5 w-24" />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export function ShellNavigation({
  projectId,
  compactAtTablet = false,
  onNavigate,
}: ShellNavigationProps) {
  const projectName = getProjectDisplayName(projectId)
  const labelVisibility = compactAtTablet ? 'sr-only lg:not-sr-only' : ''
  const primaryPages = WORKSPACE_PAGES.filter((page) => page.group === 'primary')

  return (
    <nav aria-label="Workspace navigation" className="space-y-6">
      <div>
        <p className="mb-2 px-3 text-caption font-semibold tracking-[0.12em] text-muted uppercase">
          <span className={labelVisibility}>Workspace</span>
        </p>
        <ul className="space-y-1">
          {primaryPages.map((page) => (
            <li key={page.segment}>
              <NavigationLink
                to={`/${page.segment}`}
                icon={page.icon}
                label={page.title}
                compactAtTablet={compactAtTablet}
                onNavigate={onNavigate}
                end={page.segment !== 'projects'}
              />
            </li>
          ))}
        </ul>
      </div>

      {projectId ? (
        <div className="border-t border-border pt-5">
          <p className="px-3 text-caption font-semibold tracking-[0.12em] text-muted uppercase">
            <span className={labelVisibility}>Project</span>
          </p>
          <p className="mt-1 mb-2 truncate px-3 text-label text-muted">
            <span className={labelVisibility}>{projectName}</span>
          </p>
          <ul className="space-y-1">
            {PROJECT_VIEWS.map((view) => (
              <li key={view.segment}>
                <NavigationLink
                  to={getProjectPath(projectId, view.segment)}
                  icon={view.icon}
                  label={view.title}
                  compactAtTablet={compactAtTablet}
                  onNavigate={onNavigate}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  )
}
