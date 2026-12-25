import {
  Bell,
  CalendarDays,
  CalendarRange,
  ChartColumn,
  Columns3,
  FileText,
  FolderKanban,
  History,
  LayoutDashboard,
  List as ListIcon,
  ListChecks,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface BreadcrumbItem {
  label: string
  to?: string
}

export interface WorkspacePageConfig {
  segment: string
  title: string
  icon: LucideIcon
  group: 'primary' | 'utility'
  description: string
  placeholder: string
}

export interface ProjectViewConfig {
  segment: string
  title: string
  icon: LucideIcon
  description: string
}

export interface ShellContext {
  title: string
  description: string
  breadcrumbs: BreadcrumbItem[]
  projectId?: string
  projectView?: ProjectViewConfig
}

export const PREVIEW_PROJECT_ID = 'workspace-preview'

export const WORKSPACE_PAGES: WorkspacePageConfig[] = [
  {
    segment: 'overview',
    title: 'Overview',
    icon: LayoutDashboard,
    group: 'primary',
    description: 'A calm control center for project health, priority work and delivery risk.',
    placeholder:
      'Project health reasons, priority work, workload and recent activity will come together in this overview once workspace data is connected.',
  },
  {
    segment: 'my-work',
    title: 'My Work',
    icon: ListChecks,
    group: 'primary',
    description: 'Keep today, upcoming, overdue and unscheduled work within reach.',
    placeholder:
      'Today, upcoming, overdue and unscheduled groups will live here, along with a persistent personal timer indicator.',
  },
  {
    segment: 'projects',
    title: 'Projects',
    icon: FolderKanban,
    group: 'primary',
    description: 'Find, organize and open the projects that move the workspace forward.',
    placeholder:
      'Project search, filters, cards and creation controls will live here. Open the preview project to explore project navigation now.',
  },
  {
    segment: 'calendar',
    title: 'Calendar',
    icon: CalendarDays,
    group: 'primary',
    description: 'See deadlines and scheduled work across the workspace.',
    placeholder: 'Month and agenda views, date navigation and deadline cues will live here.',
  },
  {
    segment: 'team',
    title: 'Team',
    icon: Users,
    group: 'primary',
    description: 'Understand roles, membership and team capacity.',
    placeholder:
      'Member lists, invitation controls and capacity views will live here, without rankings or invasive monitoring.',
  },
  {
    segment: 'insights',
    title: 'Insights',
    icon: ChartColumn,
    group: 'primary',
    description: 'Read progress, time and delivery signals with clear evidence.',
    placeholder:
      'Progress, status, time and capacity charts will live here with text and table alternatives.',
  },
  {
    segment: 'activity',
    title: 'Activity',
    icon: History,
    group: 'primary',
    description: 'Follow important changes across the workspace in order.',
    placeholder: 'Chronological workspace activity, filters and pagination will appear here.',
  },
  {
    segment: 'notifications',
    title: 'Notifications',
    icon: Bell,
    group: 'utility',
    description: 'Review assignments, mentions and due-date reminders.',
    placeholder: 'The persistent notification inbox, read state and preferences will appear here.',
  },
  {
    segment: 'settings',
    title: 'Settings',
    icon: Settings,
    group: 'utility',
    description: 'Shape workspace preferences and your working environment.',
    placeholder:
      'Profile, workspace, notification and preference controls will appear here; appearance controls are already active in the shell.',
  },
]

export const PROJECT_VIEWS: ProjectViewConfig[] = [
  {
    segment: 'summary',
    title: 'Summary',
    icon: FileText,
    description:
      'Key progress, health reasoning, dates and outstanding risks for this project will live here.',
  },
  {
    segment: 'board',
    title: 'Board',
    icon: Columns3,
    description:
      'Workflow stages, task cards, quick add and accessible move controls will live here.',
  },
  {
    segment: 'list',
    title: 'List',
    icon: ListIcon,
    description: 'A sortable, filterable task list with stacked mobile rows will live here.',
  },
  {
    segment: 'timeline',
    title: 'Timeline',
    icon: CalendarRange,
    description:
      'Known task deadlines and project dates will be laid out here; unscheduled work stays separate.',
  },
  {
    segment: 'activity',
    title: 'Activity',
    icon: History,
    description: 'Project-specific changes and collaboration history will appear here.',
  },
]

export function getProjectPath(projectId: string, segment: string) {
  return `/projects/${projectId}/${segment}`
}

export function getProjectDisplayName(projectId?: string) {
  if (!projectId) return 'Project workspace'

  let decoded: string
  try {
    decoded = decodeURIComponent(projectId)
  } catch {
    decoded = projectId
  }

  const words = decoded.replace(/[-_]+/g, ' ').trim()
  if (!words) return 'Project workspace'

  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function resolveShellContext(pathname: string): ShellContext {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  const segments = normalized.split('/').filter(Boolean)
  const rootSegment = segments[0]
  const projectId = segments[1]
  const viewSegment = segments[2]

  if (rootSegment === 'projects' && projectId && viewSegment && segments.length === 3) {
    const projectView = PROJECT_VIEWS.find((view) => view.segment === viewSegment)

    if (projectView) {
      const projectName = getProjectDisplayName(projectId)

      return {
        title: projectView.title,
        description: projectView.description,
        projectId,
        projectView,
        breadcrumbs: [
          { label: 'Workspace', to: '/overview' },
          { label: 'Projects', to: '/projects' },
          {
            label: projectName,
            to:
              projectView.segment === 'summary' ? undefined : getProjectPath(projectId, 'summary'),
          },
          { label: projectView.title },
        ],
      }
    }
  }

  const page = WORKSPACE_PAGES.find((item) => `/${item.segment}` === normalized)
  if (page) {
    return {
      title: page.title,
      description: page.description,
      breadcrumbs: [{ label: 'Workspace', to: '/overview' }, { label: page.title }],
    }
  }

  if (normalized === '/forbidden') {
    return {
      title: 'Access restricted',
      description: 'This area is restricted for the current role.',
      breadcrumbs: [{ label: 'Workspace', to: '/overview' }, { label: 'Access restricted' }],
    }
  }

  return {
    title: 'Page not found',
    description: 'The requested page could not be found.',
    breadcrumbs: [{ label: 'Workspace', to: '/overview' }, { label: 'Page not found' }],
  }
}
