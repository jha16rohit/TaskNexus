import { Link, NavLink, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/cn'
import {
  PREVIEW_PROJECT_ID,
  PROJECT_VIEWS,
  getProjectDisplayName,
  getProjectPath,
  type ProjectViewConfig,
} from './shellConfig'
import { ShellPreviewCard } from './ShellPreviewCard'

export function ProjectShellPage({ view }: { view: ProjectViewConfig }) {
  const params = useParams()
  const projectId = params.projectId ?? PREVIEW_PROJECT_ID
  const projectName = getProjectDisplayName(projectId)

  return (
    <section aria-labelledby="project-title" className="space-y-8">
      <header className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="flex items-center gap-2 text-caption font-semibold tracking-[0.14em] text-accent uppercase">
              <span aria-hidden="true" className="h-px w-5 bg-accent" />
              Project workspace
            </p>
            <h1
              id="project-title"
              className="text-title font-semibold tracking-tight text-ink sm:text-title-lg"
            >
              {projectName}
            </h1>
            <p className="text-body-lg text-muted">
              A focused workspace for project context, workflow and delivery signals.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-control px-3 text-label font-medium text-muted transition-[color,background-color] duration-150 hover:bg-surface-subtle hover:text-ink motion-reduce:transition-none"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All projects
          </Link>
        </div>

        <nav
          aria-label="Project views"
          className="rounded-panel border border-border bg-surface p-1.5"
        >
          <ul className="flex flex-wrap gap-1">
            {PROJECT_VIEWS.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.segment} className="min-w-0">
                  <NavLink
                    to={getProjectPath(projectId, item.segment)}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex min-h-10 items-center gap-2 rounded-control px-3 text-label font-medium transition-[color,background-color] duration-150 motion-reduce:transition-none',
                        isActive
                          ? 'bg-accent-soft text-accent'
                          : 'text-muted hover:bg-surface-subtle hover:text-ink',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          aria-hidden="true"
                          className={cn('size-[18px] shrink-0', isActive ? 'text-accent' : '')}
                        />
                        <span>{item.title}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>
      </header>

      <ShellPreviewCard
        icon={view.icon}
        title={`${view.title} view shell`}
        description={view.description}
        primaryAction={
          view.segment === 'summary'
            ? undefined
            : { label: 'Open summary', to: getProjectPath(projectId, 'summary') }
        }
        secondaryAction={{ label: 'Back to projects', to: '/projects' }}
      />
    </section>
  )
}
