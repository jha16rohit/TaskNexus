import type {
  ActivityEvent,
  Attachment,
  Comment,
  Dependency,
  Invitation,
  Notification,
  Project,
  ProjectMembership,
  Stage,
  Subtask,
  Task,
  TimeEntry,
  User,
  Workspace,
  WorkspaceMembership,
} from '@/types/domain'
import type { MockStorage } from './mockStorage'

export const MOCK_STORAGE_KEY = 'tasknexus.mock-db.v1'
export const MOCK_SCHEMA_VERSION = 1

export interface MockDatabase {
  schemaVersion: typeof MOCK_SCHEMA_VERSION
  meta: {
    nextSequence: number
  }
  session: {
    activeMembershipId: string
  }
  users: User[]
  workspaces: Workspace[]
  memberships: WorkspaceMembership[]
  invitations: Invitation[]
  projects: Project[]
  projectMemberships: ProjectMembership[]
  stages: Stage[]
  tasks: Task[]
  subtasks: Subtask[]
  dependencies: Dependency[]
  timeEntries: TimeEntry[]
  comments: Comment[]
  attachments: Attachment[]
  notifications: Notification[]
  activityEvents: ActivityEvent[]
}

type SeedFactory = () => MockDatabase

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isMockDatabase(value: unknown): value is MockDatabase {
  if (!isRecord(value)) return false
  if (value.schemaVersion !== MOCK_SCHEMA_VERSION) return false
  if (!isRecord(value.meta) || typeof value.meta.nextSequence !== 'number') return false
  if (!isRecord(value.session) || typeof value.session.activeMembershipId !== 'string') return false
  const activeMembershipId = value.session.activeMembershipId

  const arrays = [
    'users',
    'workspaces',
    'memberships',
    'invitations',
    'projects',
    'projectMemberships',
    'stages',
    'tasks',
    'subtasks',
    'dependencies',
    'timeEntries',
    'comments',
    'attachments',
    'notifications',
    'activityEvents',
  ]
  if (!arrays.every((key) => Array.isArray(value[key]))) return false

  const memberships = value.memberships as WorkspaceMembership[]
  return memberships.some((membership) => membership.id === activeMembershipId)
}

export function persistMockDatabase(storage: MockStorage, database: MockDatabase) {
  storage.setItem(MOCK_STORAGE_KEY, JSON.stringify(database))
}

export function resetMockDatabase(storage: MockStorage, createSeed: SeedFactory): MockDatabase {
  const seed = createSeed()
  persistMockDatabase(storage, seed)
  return seed
}

export function loadMockDatabase(storage: MockStorage, createSeed: SeedFactory): MockDatabase {
  const raw = storage.getItem(MOCK_STORAGE_KEY)
  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw)
      if (isMockDatabase(parsed)) return parsed
    } catch {
      // Corrupt or partial local data falls through to the deterministic seed.
    }
  }

  return resetMockDatabase(storage, createSeed)
}
