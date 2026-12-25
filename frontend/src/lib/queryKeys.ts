export interface TaskQueryScope {
  projectId?: string
  assigneeId?: string | null
  includeArchived?: boolean
}

export const queryKeys = {
  session: () => ['session'] as const,
  mockIdentities: () => ['mock', 'identities'] as const,
  workspaceRoot: (workspaceId: string) => ['workspace', workspaceId] as const,
  members: (workspaceId: string) => ['workspace', workspaceId, 'members'] as const,
  projects: (workspaceId: string, includeArchived = false) =>
    ['workspace', workspaceId, 'projects', { includeArchived }] as const,
  project: (workspaceId: string, projectId: string) =>
    ['workspace', workspaceId, 'project', projectId] as const,
  stages: (workspaceId: string, projectId: string) =>
    ['workspace', workspaceId, 'project', projectId, 'stages'] as const,
  tasks: (workspaceId: string, scope: TaskQueryScope = {}) =>
    ['workspace', workspaceId, 'tasks', scope] as const,
}
