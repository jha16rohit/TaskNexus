import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { App } from './App'
import { DesignSystemPreview } from './design-preview/DesignSystemPreview'
import { AppShell } from './shell/AppShell'
import { ProjectIndexRedirect } from './shell/ProjectIndexRedirect'
import { ProjectShellPage } from './shell/ProjectShellPage'
import { ForbiddenPage, NotFoundPage } from './shell/StatusPages'
import { WorkspaceShellPage } from './shell/WorkspaceShellPage'
import { PROJECT_VIEWS, WORKSPACE_PAGES } from './shell/shellConfig'

export const routes: RouteObject[] = [
  {
    element: <App />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Navigate to="/overview" replace /> },
          ...WORKSPACE_PAGES.map((page) => ({
            path: page.segment,
            element: <WorkspaceShellPage page={page} />,
          })),
          {
            path: 'projects/:projectId',
            element: <ProjectIndexRedirect />,
          },
          ...PROJECT_VIEWS.map((view) => ({
            path: `projects/:projectId/${view.segment}`,
            element: <ProjectShellPage view={view} />,
          })),
          { path: 'forbidden', element: <ForbiddenPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      { path: 'design', element: <DesignSystemPreview /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
