import { getEffectiveRole } from '@/lib/access'
import { ServiceError } from '@/lib/serviceError'
import type {
  ActivityEvent,
  ProjectMembership,
  User,
  Workspace,
  WorkspaceMembership,
} from '@/types/domain'
import type { MockIdentity, SessionSnapshot } from '@/types/services'
import type { MockDatabase } from './mockDatabase'

export interface ActiveMockContext {
  user: User
  workspace: Workspace
  membership: WorkspaceMembership
  projectMemberships: ProjectMembership[]
}

export function requireActiveContext(database: MockDatabase): ActiveMockContext {
  const membership = database.memberships.find(
    (item) => item.id === database.session.activeMembershipId && item.status === 'active',
  )
  if (!membership) {
    throw new ServiceError({
      code: 'UNAUTHORIZED',
      status: 401,
      message: 'The active mock session is missing or inactive.',
    })
  }

  const user = database.users.find((item) => item.id === membership.userId)
  const workspace = database.workspaces.find((item) => item.id === membership.workspaceId)
  if (!user || !workspace) {
    throw new ServiceError({
      code: 'UNAUTHORIZED',
      status: 401,
      message: 'The active mock session references missing data.',
    })
  }

  return {
    user,
    workspace,
    membership,
    projectMemberships: database.projectMemberships.filter((item) =>
      database.projects.some(
        (project) => project.id === item.projectId && project.workspaceId === workspace.id,
      ),
    ),
  }
}

export function buildSessionSnapshot(database: MockDatabase): SessionSnapshot {
  const context = requireActiveContext(database)

  return {
    user: structuredClone(context.user),
    workspace: structuredClone(context.workspace),
    membership: structuredClone(context.membership),
    effectiveRole: getEffectiveRole(context.membership, context.projectMemberships),
    projectMemberships: structuredClone(context.projectMemberships),
  }
}

export function buildMockIdentity(
  database: MockDatabase,
  membership: WorkspaceMembership,
): MockIdentity {
  const user = database.users.find((item) => item.id === membership.userId)
  const workspace = database.workspaces.find((item) => item.id === membership.workspaceId)
  if (!user || !workspace) {
    throw new ServiceError({
      code: 'NOT_FOUND',
      status: 404,
      message: 'Mock identity is missing its user or workspace.',
    })
  }

  const projectMemberships = database.projectMemberships.filter(
    (item) =>
      item.workspaceMembershipId === membership.id &&
      database.projects.some(
        (project) => project.id === item.projectId && project.workspaceId === workspace.id,
      ),
  )

  return {
    membershipId: membership.id,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    workspaceId: workspace.id,
    workspaceName: workspace.name,
    workspaceRole: membership.role,
    effectiveRole: getEffectiveRole(membership, projectMemberships),
    weeklyCapacityHours: membership.weeklyCapacityHours,
    projectRoles: projectMemberships.map((item) => ({
      projectId: item.projectId,
      role: item.role,
    })),
  }
}

export function requireProjectInActiveWorkspace(database: MockDatabase, projectId: string) {
  const context = requireActiveContext(database)
  const project = database.projects.find(
    (item) => item.id === projectId && item.workspaceId === context.workspace.id,
  )
  if (!project) {
    throw new ServiceError({
      code: 'NOT_FOUND',
      status: 404,
      message: 'Project was not found in the active workspace.',
    })
  }

  return { context, project }
}

export function requireTaskInActiveWorkspace(database: MockDatabase, taskId: string) {
  const context = requireActiveContext(database)
  const task = database.tasks.find((item) => item.id === taskId)
  if (!task) {
    throw new ServiceError({ code: 'NOT_FOUND', status: 404, message: 'Task was not found.' })
  }

  const project = database.projects.find(
    (item) => item.id === task.projectId && item.workspaceId === context.workspace.id,
  )
  if (!project) {
    throw new ServiceError({
      code: 'NOT_FOUND',
      status: 404,
      message: 'Task was not found in the active workspace.',
    })
  }

  return { context, task, project }
}

export function nextEntityId(database: MockDatabase, prefix: string) {
  const sequence = database.meta.nextSequence
  database.meta.nextSequence += 1
  return `${prefix}_${sequence}`
}

export function appendActivity(database: MockDatabase, event: Omit<ActivityEvent, 'id'>) {
  database.activityEvents.push({
    id: nextEntityId(database, 'act'),
    ...event,
  })
}

export function forbidden(message: string): never {
  throw new ServiceError({ code: 'FORBIDDEN', status: 403, message })
}

export function archivedProjectConflict(): never {
  throw new ServiceError({
    code: 'CONFLICT',
    status: 409,
    message: 'Archived projects are read-only. Restore the project before making changes.',
    details: { reason: 'project_archived' },
  })
}
