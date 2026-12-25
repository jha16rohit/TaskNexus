import { PREVIEW_PROJECT_ID, getProjectPath, type WorkspacePageConfig } from './shellConfig'
import { ShellPreviewCard } from './ShellPreviewCard'

export function WorkspaceShellPage({ page }: { page: WorkspacePageConfig }) {
  const isOverview = page.segment === 'overview'
  const isProjects = page.segment === 'projects'

  return (
    <section aria-labelledby="page-title" className="space-y-8">
      <header className="max-w-3xl space-y-3">
        <p className="flex items-center gap-2 text-caption font-semibold tracking-[0.14em] text-accent uppercase">
          <span aria-hidden="true" className="h-px w-5 bg-accent" />
          Workspace
        </p>
        <h1
          id="page-title"
          className="text-title font-semibold tracking-tight text-ink sm:text-title-lg"
        >
          {page.title}
        </h1>
        <p className="text-body-lg text-muted">{page.description}</p>
      </header>

      <ShellPreviewCard
        icon={page.icon}
        title={`${page.title} shell is ready`}
        description={page.placeholder}
        primaryAction={
          isProjects
            ? {
                label: 'Open preview project',
                to: getProjectPath(PREVIEW_PROJECT_ID, 'summary'),
              }
            : isOverview
              ? {
                  label: 'Open project workspace',
                  to: getProjectPath(PREVIEW_PROJECT_ID, 'summary'),
                }
              : undefined
        }
        secondaryAction={
          isOverview
            ? { label: 'Browse projects', to: '/projects' }
            : isProjects
              ? undefined
              : { label: 'Back to overview', to: '/overview' }
        }
      />
    </section>
  )
}
