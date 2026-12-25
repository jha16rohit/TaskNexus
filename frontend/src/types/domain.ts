export const WORKSPACE_ROLES = ['owner', 'admin', 'member', 'viewer'] as const
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number]

export const PROJECT_ROLES = ['manager', 'member', 'viewer'] as const
export type ProjectRole = (typeof PROJECT_ROLES)[number]

export const EFFECTIVE_ROLES = ['owner', 'admin', 'project_manager', 'member', 'viewer'] as const
export type EffectiveRole = (typeof EFFECTIVE_ROLES)[number]

export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export const TIME_ENTRY_SOURCES = ['timer', 'manual'] as const
export type TimeEntrySource = (typeof TIME_ENTRY_SOURCES)[number]

export const NOTIFICATION_TYPES = [
  'assignment',
  'mention',
  'due_soon',
  'invitation',
  'comment',
] as const
export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

export const ACTIVITY_ACTIONS = [
  'workspace.created',
  'project.created',
  'project.updated',
  'project.archived',
  'project.restored',
  'task.created',
  'task.updated',
  'task.archived',
  'task.restored',
  'task.moved',
  'task.comment_added',
  'time.entry_logged',
  'member.joined',
  'invitation.sent',
] as const
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number]

export type DateOnly = string
export type IsoDateTime = string

export interface NotificationPreferences {
  assignments: boolean
  mentions: boolean
  dueSoon: boolean
  weeklyDigest: boolean
}

export interface UserPreferences {
  notifications: NotificationPreferences
}

export interface User {
  id: string
  email: string
  name: string
  timezone: string
  preferences: UserPreferences
  createdAt: IsoDateTime
}

export interface Workspace {
  id: string
  ownerId: string
  name: string
  timezone: string
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

export interface WorkspaceMembership {
  id: string
  workspaceId: string
  userId: string
  role: WorkspaceRole
  status: 'active' | 'inactive'
  weeklyCapacityHours: number
  joinedAt: IsoDateTime
}

export interface Invitation {
  id: string
  workspaceId: string
  email: string
  role: Exclude<WorkspaceRole, 'owner'>
  status: 'pending' | 'accepted' | 'revoked' | 'expired'
  invitedByUserId: string
  expiresAt: IsoDateTime
  acceptedAt: IsoDateTime | null
  createdAt: IsoDateTime
}

export interface Project {
  id: string
  workspaceId: string
  name: string
  description: string
  deadline: DateOnly | null
  archivedAt: IsoDateTime | null
  version: number
  createdByMembershipId: string
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

export interface ProjectMembership {
  projectId: string
  workspaceMembershipId: string
  role: ProjectRole
  joinedAt: IsoDateTime
}

export interface Stage {
  id: string
  projectId: string
  name: string
  order: number
  isCompletion: boolean
  isDefault: boolean
  isActive: boolean
}

export interface Task {
  id: string
  projectId: string
  stageId: string
  /** WorkspaceMembership id of the primary assignee, or null when unassigned. */
  assigneeId: string | null
  title: string
  description: string
  priority: TaskPriority
  deadline: DateOnly | null
  estimateMinutes: number | null
  position: number
  version: number
  archivedAt: IsoDateTime | null
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

export interface Subtask {
  id: string
  taskId: string
  title: string
  completedAt: IsoDateTime | null
  position: number
}

export interface Dependency {
  predecessorTaskId: string
  successorTaskId: string
  createdAt: IsoDateTime
}

export interface TimeEntry {
  id: string
  taskId: string
  userId: string
  startedAt: IsoDateTime
  endedAt: IsoDateTime | null
  source: TimeEntrySource
  note: string | null
  editedAt: IsoDateTime | null
  editedByUserId: string | null
}

export interface Comment {
  id: string
  taskId: string
  authorId: string
  body: string
  createdAt: IsoDateTime
  editedAt: IsoDateTime | null
}

export interface Attachment {
  id: string
  taskId: string
  uploaderId: string
  fileName: string
  mimeType: string
  sizeBytes: number
  visibility: 'private'
  createdAt: IsoDateTime
}

export interface Notification {
  id: string
  recipientId: string
  workspaceId: string
  type: NotificationType
  entityType: 'task' | 'project' | 'invitation' | 'comment'
  entityId: string
  title: string
  createdAt: IsoDateTime
  readAt: IsoDateTime | null
}

export type ActivityMetadata = Record<string, string | number | boolean | null>

export interface ActivityEvent {
  id: string
  workspaceId: string
  projectId: string | null
  actorId: string
  action: ActivityAction
  entityType: 'project' | 'task' | 'comment' | 'time_entry' | 'membership' | 'workspace'
  entityId: string
  metadata: ActivityMetadata
  createdAt: IsoDateTime
}

export interface WorkspaceMemberRecord {
  membership: WorkspaceMembership
  user: User
  projectRoles: Array<{ projectId: string; role: ProjectRole }>
}
