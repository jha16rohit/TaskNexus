import type {
  DateOnly,
  EffectiveRole,
  Project,
  ProjectMembership,
  ProjectRole,
  Stage,
  Task,
  TaskPriority,
  User,
  Workspace,
  WorkspaceMemberRecord,
  WorkspaceMembership,
  WorkspaceRole,
} from './domain'

export type DataMode = 'mock' | 'api'

export interface RequestOptions {
  signal?: AbortSignal
}

export interface SessionSnapshot {
  user: User
  workspace: Workspace
  membership: WorkspaceMembership
  effectiveRole: EffectiveRole
  projectMemberships: ProjectMembership[]
}

export type MockFailureTarget = 'request' | 'mutation'

export interface MockRuntimeInfo {
  mode: 'mock'
  storageKey: string
  schemaVersion: number
  latencyMs: number
  pendingFailure: MockFailureTarget | null
}

export interface MockIdentity {
  membershipId: string
  userId: string
  userName: string
  userEmail: string
  workspaceId: string
  workspaceName: string
  workspaceRole: WorkspaceRole
  effectiveRole: EffectiveRole
  weeklyCapacityHours: number
  projectRoles: Array<{ projectId: string; role: ProjectRole }>
}

export interface ProjectListQuery {
  includeArchived?: boolean
}

export interface CreateProjectInput {
  name: string
  description?: string
  deadline?: DateOnly | null
}

export interface UpdateProjectInput {
  projectId: string
  expectedVersion: number
  name?: string
  description?: string
  deadline?: DateOnly | null
}

export interface SetProjectArchivedInput {
  projectId: string
  archived: boolean
  expectedVersion: number
}

export interface TaskListQuery {
  projectId?: string
  /** undefined = any assignee, null = unassigned, string = membership id */
  assigneeId?: string | null
  includeArchived?: boolean
}

export interface CreateTaskInput {
  projectId: string
  title: string
  description?: string
  stageId?: string
  assigneeId?: string | null
  priority?: TaskPriority
  deadline?: DateOnly | null
  estimateMinutes?: number | null
}

export interface UpdateTaskInput {
  taskId: string
  expectedVersion: number
  title?: string
  description?: string
  assigneeId?: string | null
  priority?: TaskPriority
  deadline?: DateOnly | null
  estimateMinutes?: number | null
}

export interface SetTaskArchivedInput {
  taskId: string
  archived: boolean
  expectedVersion: number
}

export interface SessionService {
  getSession(options?: RequestOptions): Promise<SessionSnapshot>
}

export interface WorkspaceService {
  listMembers(options?: RequestOptions): Promise<WorkspaceMemberRecord[]>
}

export interface ProjectService {
  listProjects(query?: ProjectListQuery, options?: RequestOptions): Promise<Project[]>
  getProject(projectId: string, options?: RequestOptions): Promise<Project>
  listStages(projectId: string, options?: RequestOptions): Promise<Stage[]>
  createProject(input: CreateProjectInput, options?: RequestOptions): Promise<Project>
  updateProject(input: UpdateProjectInput, options?: RequestOptions): Promise<Project>
  setProjectArchived(input: SetProjectArchivedInput, options?: RequestOptions): Promise<Project>
}

export interface TaskService {
  listTasks(query?: TaskListQuery, options?: RequestOptions): Promise<Task[]>
  getTask(taskId: string, options?: RequestOptions): Promise<Task>
  createTask(input: CreateTaskInput, options?: RequestOptions): Promise<Task>
  updateTask(input: UpdateTaskInput, options?: RequestOptions): Promise<Task>
  setTaskArchived(input: SetTaskArchivedInput, options?: RequestOptions): Promise<Task>
}

export interface MockControlsService {
  getRuntimeInfo(options?: RequestOptions): Promise<MockRuntimeInfo>
  listIdentities(options?: RequestOptions): Promise<MockIdentity[]>
  switchIdentity(membershipId: string, options?: RequestOptions): Promise<SessionSnapshot>
  resetData(options?: RequestOptions): Promise<SessionSnapshot>
  setLatencyMs(latencyMs: number): Promise<MockRuntimeInfo>
  failNextRequest(): Promise<MockRuntimeInfo>
  failNextMutation(): Promise<MockRuntimeInfo>
}

export interface TaskNexusServices {
  readonly mode: DataMode
  readonly session: SessionService
  readonly workspace: WorkspaceService
  readonly projects: ProjectService
  readonly tasks: TaskService
  readonly mock: MockControlsService | null
}

export const SERVICE_ERROR_CODES = [
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'SIMULATED_FAILURE',
  'API_MODE_UNAVAILABLE',
] as const
export type ServiceErrorCode = (typeof SERVICE_ERROR_CODES)[number]
