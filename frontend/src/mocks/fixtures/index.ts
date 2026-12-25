import { MOCK_SCHEMA_VERSION, type MockDatabase } from '../mockDatabase'
import {
  fixtureActivityEvents,
  fixtureAttachments,
  fixtureComments,
  fixtureNotifications,
  fixtureTimeEntries,
} from './collaboration'
import {
  fixtureDependencies,
  fixtureProjectMemberships,
  fixtureProjects,
  fixtureStages,
  fixtureSubtasks,
  fixtureTasks,
} from './projects'
import {
  fixtureInvitations,
  fixtureMemberships,
  fixtureUsers,
  fixtureWorkspaces,
} from './workspaces'

export const FIXTURE_REFERENCE_NOW = '2026-12-25T09:00:00.000Z'
export const FIXTURE_WEEK_START = '2026-12-21'

export function createFixtureDatabase(): MockDatabase {
  return {
    schemaVersion: MOCK_SCHEMA_VERSION,
    meta: { nextSequence: 1000 },
    session: { activeMembershipId: 'mem_northstar_maya' },
    users: structuredClone(fixtureUsers),
    workspaces: structuredClone(fixtureWorkspaces),
    memberships: structuredClone(fixtureMemberships),
    invitations: structuredClone(fixtureInvitations),
    projects: structuredClone(fixtureProjects),
    projectMemberships: structuredClone(fixtureProjectMemberships),
    stages: structuredClone(fixtureStages),
    tasks: structuredClone(fixtureTasks),
    subtasks: structuredClone(fixtureSubtasks),
    dependencies: structuredClone(fixtureDependencies),
    timeEntries: structuredClone(fixtureTimeEntries),
    comments: structuredClone(fixtureComments),
    attachments: structuredClone(fixtureAttachments),
    notifications: structuredClone(fixtureNotifications),
    activityEvents: structuredClone(fixtureActivityEvents),
  }
}
