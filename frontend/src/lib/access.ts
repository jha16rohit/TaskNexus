import type {
  EffectiveRole,
  ProjectMembership,
  ProjectRole,
  WorkspaceMembership,
} from '@/types/domain'

export const EFFECTIVE_ROLE_LABELS: Record<EffectiveRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  project_manager: 'Project manager',
  member: 'Member',
  viewer: 'Viewer',
}

export function getProjectRole(
  projectMemberships: ProjectMembership[],
  membershipId: string,
  projectId: string,
): ProjectRole | null {
  return (
    projectMemberships.find(
      (item) => item.workspaceMembershipId === membershipId && item.projectId === projectId,
    )?.role ?? null
  )
}

export function getEffectiveRole(
  membership: WorkspaceMembership,
  projectMemberships: ProjectMembership[],
): EffectiveRole {
  if (membership.role !== 'member') return membership.role

  const managesProject = projectMemberships.some(
    (item) => item.workspaceMembershipId === membership.id && item.role === 'manager',
  )

  return managesProject ? 'project_manager' : 'member'
}

export function canCreateProject(membership: WorkspaceMembership) {
  return membership.role === 'owner' || membership.role === 'admin'
}

export function canReadProject(
  membership: WorkspaceMembership,
  projectMemberships: ProjectMembership[],
  projectId: string,
) {
  if (membership.role === 'owner' || membership.role === 'admin') return true
  return getProjectRole(projectMemberships, membership.id, projectId) !== null
}

export function canManageProject(
  membership: WorkspaceMembership,
  projectMemberships: ProjectMembership[],
  projectId: string,
) {
  if (membership.role === 'owner' || membership.role === 'admin') return true
  if (membership.role !== 'member') return false
  return getProjectRole(projectMemberships, membership.id, projectId) === 'manager'
}

export function canEditProjectTasks(
  membership: WorkspaceMembership,
  projectMemberships: ProjectMembership[],
  projectId: string,
) {
  if (membership.role === 'owner' || membership.role === 'admin') return true
  if (membership.role !== 'member') return false

  const projectRole = getProjectRole(projectMemberships, membership.id, projectId)
  return projectRole === 'manager' || projectRole === 'member'
}
