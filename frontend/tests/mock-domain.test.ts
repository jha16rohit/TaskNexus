import { describe, expect, it } from 'vitest'
import { getEffectiveRole } from '@/lib/access'
import {
  calculateProjectCompletion,
  calculateProjectHealth,
  calculateTaskEffort,
  calculateWorkspaceWorkload,
  getBlockedTaskIds,
} from '@/lib/calculations'
import type { Dependency, TimeEntry } from '@/types/domain'
import { createFixtureDatabase, FIXTURE_REFERENCE_NOW, FIXTURE_WEEK_START } from '@/mocks/fixtures'

function requireById<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) throw new Error(`Missing fixture record: ${id}`)
  return item
}

function hasDependencyCycle(dependencies: Dependency[]) {
  const byPredecessor = new Map<string, string[]>()
  for (const dependency of dependencies) {
    const next = byPredecessor.get(dependency.predecessorTaskId) ?? []
    next.push(dependency.successorTaskId)
    byPredecessor.set(dependency.predecessorTaskId, next)
  }

  const visiting = new Set<string>()
  const visited = new Set<string>()

  function visit(taskId: string): boolean {
    if (visiting.has(taskId)) return true
    if (visited.has(taskId)) return false
    visiting.add(taskId)
    const hasCycle = (byPredecessor.get(taskId) ?? []).some(visit)
    visiting.delete(taskId)
    visited.add(taskId)
    return hasCycle
  }

  return [...byPredecessor.keys()].some(visit)
}

describe('mock fixture domain and calculations', () => {
  it('builds deterministic fixtures with two isolated workspaces and valid relationships', () => {
    const database = createFixtureDatabase()
    const secondCopy = createFixtureDatabase()

    expect(database).toEqual(secondCopy)
    expect(database.workspaces.map((workspace) => workspace.id)).toEqual([
      'ws_northstar',
      'ws_cedar',
    ])
    expect(database.projects).toHaveLength(7)
    expect(database.tasks).toHaveLength(37)
    expect(database.memberships).toHaveLength(10)

    const userById = new Map(database.users.map((user) => [user.id, user]))
    const projectById = new Map(database.projects.map((project) => [project.id, project]))
    const stageById = new Map(database.stages.map((stage) => [stage.id, stage]))
    const membershipById = new Map(
      database.memberships.map((membership) => [membership.id, membership]),
    )

    for (const workspace of database.workspaces) {
      const workspaceMemberships = database.memberships.filter(
        (membership) => membership.workspaceId === workspace.id,
      )
      const roles = new Set(workspaceMemberships.map((membership) => membership.role))
      expect(roles).toEqual(new Set(['owner', 'admin', 'member', 'viewer']))
      expect(userById.has(workspace.ownerId)).toBe(true)
    }

    expect(
      getEffectiveRole(
        requireById(database.memberships, 'mem_northstar_priya'),
        database.projectMemberships,
      ),
    ).toBe('project_manager')
    expect(
      getEffectiveRole(
        requireById(database.memberships, 'mem_northstar_sam'),
        database.projectMemberships,
      ),
    ).toBe('member')
    expect(
      getEffectiveRole(
        requireById(database.memberships, 'mem_northstar_elena'),
        database.projectMemberships,
      ),
    ).toBe('viewer')
    expect(
      getEffectiveRole(
        requireById(database.memberships, 'mem_cedar_aisha'),
        database.projectMemberships,
      ),
    ).toBe('project_manager')

    for (const project of database.projects) {
      const projectStages = database.stages.filter((stage) => stage.projectId === project.id)
      expect(projectStages).toHaveLength(5)
      expect(projectStages.filter((stage) => stage.isCompletion)).toHaveLength(1)
      expect(projectStages.filter((stage) => stage.isDefault)).toHaveLength(1)
    }

    for (const task of database.tasks) {
      const project = projectById.get(task.projectId)
      const stage = stageById.get(task.stageId)
      expect(project).toBeDefined()
      expect(stage?.projectId).toBe(task.projectId)

      if (task.assigneeId) {
        const membership = membershipById.get(task.assigneeId)
        expect(membership?.workspaceId).toBe(project?.workspaceId)
        expect(membership?.status).toBe('active')
      }
    }

    for (const projectMembership of database.projectMemberships) {
      const project = projectById.get(projectMembership.projectId)
      const membership = membershipById.get(projectMembership.workspaceMembershipId)
      expect(project).toBeDefined()
      expect(membership?.workspaceId).toBe(project?.workspaceId)
    }

    for (const dependency of database.dependencies) {
      const predecessor = requireById(database.tasks, dependency.predecessorTaskId)
      const successor = requireById(database.tasks, dependency.successorTaskId)
      expect(predecessor.projectId).toBe(successor.projectId)
      expect(predecessor.id).not.toBe(successor.id)
    }
    expect(hasDependencyCycle(database.dependencies)).toBe(false)

    for (const entry of database.timeEntries) {
      expect(requireById(database.tasks, entry.taskId)).toBeDefined()
      expect(requireById(database.users, entry.userId)).toBeDefined()
    }

    const mutated = createFixtureDatabase()
    requireById(mutated.tasks, 'tsk_web_audit').title = 'Changed'
    expect(requireById(createFixtureDatabase().tasks, 'tsk_web_audit').title).not.toBe('Changed')
  })

  it('matches fixture completion data and excludes archived tasks', () => {
    const database = createFixtureDatabase()
    const expected: Record<
      string,
      { completedTasks: number; eligibleTasks: number; percent: number }
    > = {
      prj_website: { completedTasks: 3, eligibleTasks: 8, percent: 37.5 },
      prj_onboarding: { completedTasks: 2, eligibleTasks: 6, percent: 33.3 },
      prj_launch: { completedTasks: 4, eligibleTasks: 8, percent: 50 },
      prj_brand: { completedTasks: 3, eligibleTasks: 3, percent: 100 },
      prj_legacy: { completedTasks: 0, eligibleTasks: 2, percent: 0 },
      prj_portal: { completedTasks: 1, eligibleTasks: 6, percent: 16.7 },
      prj_retreat: { completedTasks: 0, eligibleTasks: 3, percent: 0 },
    }

    for (const [projectId, metric] of Object.entries(expected)) {
      expect(calculateProjectCompletion(projectId, database.tasks, database.stages)).toEqual(metric)
    }
  })

  it('calculates project health states and reasons from fixture data', () => {
    const database = createFixtureDatabase()

    function healthFor(projectId: string) {
      const project = requireById(database.projects, projectId)
      const workspace = requireById(database.workspaces, project.workspaceId)
      return calculateProjectHealth({
        project,
        tasks: database.tasks,
        stages: database.stages,
        dependencies: database.dependencies,
        timeZone: workspace.timezone,
        now: new Date(FIXTURE_REFERENCE_NOW),
      })
    }

    const website = healthFor('prj_website')
    expect(website.status).toBe('at_risk')
    expect(website.reasons).toEqual([
      { code: 'blocked_active_tasks', count: 1 },
      { code: 'due_soon_tasks', count: 4 },
    ])
    expect(website.counts).toEqual({
      eligibleTasks: 8,
      completedTasks: 3,
      incompleteTasks: 5,
      overdueTasks: 0,
      blockedActiveTasks: 1,
      dueSoonTasks: 4,
    })
    expect(website.asOfDate).toBe('2026-12-25')
    expect(website.lastUpdatedAt).toBe('2026-12-24T15:20:00.000Z')

    const onboarding = healthFor('prj_onboarding')
    expect(onboarding.status).toBe('delayed')
    expect(onboarding.reasons).toEqual([
      { code: 'project_deadline_passed' },
      { code: 'overdue_tasks', count: 2 },
    ])
    expect(onboarding.counts).toMatchObject({
      eligibleTasks: 6,
      completedTasks: 2,
      overdueTasks: 2,
      blockedActiveTasks: 0,
      dueSoonTasks: 0,
    })

    const launch = healthFor('prj_launch')
    expect(launch.status).toBe('on_track')
    expect(launch.reasons).toEqual([{ code: 'on_track' }])
    expect(launch.counts).toMatchObject({
      eligibleTasks: 8,
      completedTasks: 4,
      overdueTasks: 0,
      blockedActiveTasks: 0,
      dueSoonTasks: 0,
    })

    const brand = healthFor('prj_brand')
    expect(brand.status).toBe('completed')
    expect(brand.reasons).toEqual([{ code: 'project_completed' }])
    expect(brand.counts.incompleteTasks).toBe(0)

    const legacy = healthFor('prj_legacy')
    expect(legacy.status).toBe('archived')
    expect(legacy.reasons).toEqual([{ code: 'project_archived' }])

    const portal = healthFor('prj_portal')
    expect(portal.status).toBe('delayed')
    expect(portal.reasons).toEqual([{ code: 'overdue_tasks', count: 1 }])
    expect(portal.counts).toEqual({
      eligibleTasks: 6,
      completedTasks: 1,
      incompleteTasks: 5,
      overdueTasks: 1,
      blockedActiveTasks: 0,
      dueSoonTasks: 3,
    })
    expect(portal.asOfDate).toBe('2026-12-25')

    const retreat = healthFor('prj_retreat')
    expect(retreat.status).toBe('not_enough_data')
    expect(retreat.reasons).toEqual([{ code: 'no_dated_work' }])
    expect(retreat.completion.percent).toBe(0)
  })

  it('identifies blocked work through dependency data', () => {
    const database = createFixtureDatabase()
    const blockedIds = getBlockedTaskIds(database.tasks, database.stages, database.dependencies)

    expect([...blockedIds].sort()).toEqual(['tsk_launch_retro', 'tsk_portal_docs', 'tsk_web_cms'])
    expect(blockedIds.has('tsk_web_homepage')).toBe(false)
    expect(blockedIds.has('tsk_web_cms')).toBe(true)
  })

  it('compares estimated and logged effort, including an active timer entry', () => {
    const database = createFixtureDatabase()
    const now = new Date(FIXTURE_REFERENCE_NOW)

    expect(
      calculateTaskEffort(requireById(database.tasks, 'tsk_web_audit'), database.timeEntries, now),
    ).toEqual({ estimatedMinutes: 180, actualMinutes: 210, remainingMinutes: 0 })
    expect(
      calculateTaskEffort(
        requireById(database.tasks, 'tsk_web_homepage'),
        database.timeEntries,
        now,
      ),
    ).toEqual({ estimatedMinutes: 600, actualMinutes: 240, remainingMinutes: 360 })
    expect(
      calculateTaskEffort(requireById(database.tasks, 'tsk_web_qa'), database.timeEntries, now),
    ).toEqual({ estimatedMinutes: null, actualMinutes: 0, remainingMinutes: null })

    const activeEntry: TimeEntry = {
      id: 'tme_test_active',
      taskId: 'tsk_web_homepage',
      userId: 'usr_sam',
      startedAt: '2026-12-25T08:00:00.000Z',
      endedAt: null,
      source: 'timer',
      note: null,
      editedAt: null,
      editedByUserId: null,
    }
    expect(
      calculateTaskEffort(
        requireById(database.tasks, 'tsk_web_homepage'),
        [...database.timeEntries, activeEntry],
        now,
      ),
    ).toEqual({ estimatedMinutes: 600, actualMinutes: 300, remainingMinutes: 300 })
  })

  it('calculates weekly workload against capacity for both workspaces', () => {
    const database = createFixtureDatabase()
    const now = new Date(FIXTURE_REFERENCE_NOW)

    const northstar = calculateWorkspaceWorkload({
      workspaceId: 'ws_northstar',
      memberships: database.memberships,
      users: database.users,
      projects: database.projects,
      tasks: database.tasks,
      stages: database.stages,
      timeEntries: database.timeEntries,
      weekStart: FIXTURE_WEEK_START,
      now,
    })
    expect(northstar.weekEnd).toBe('2026-12-27')
    expect(northstar.members).toHaveLength(5)
    expect(northstar.overloadedCount).toBe(1)
    expect(northstar.unestimatedOpenTaskCount).toBe(1)

    const sam = northstar.members.find((member) => member.membershipId === 'mem_northstar_sam')
    expect(sam).toMatchObject({
      userName: 'Sam Rivera',
      weeklyCapacityHours: 12,
      openAssignedTaskCount: 6,
      weekTaskCount: 4,
      estimatedRemainingMinutes: 900,
      estimatedRemainingHours: 15,
      unestimatedWeekTaskCount: 1,
      unestimatedOpenTaskCount: 1,
      overloaded: true,
      utilizationPercent: 125,
    })

    const priya = northstar.members.find((member) => member.membershipId === 'mem_northstar_priya')
    expect(priya).toMatchObject({
      weeklyCapacityHours: 40,
      openAssignedTaskCount: 4,
      weekTaskCount: 2,
      estimatedRemainingMinutes: 360,
      estimatedRemainingHours: 6,
      unestimatedWeekTaskCount: 0,
      unestimatedOpenTaskCount: 0,
      overloaded: false,
      utilizationPercent: 15,
    })

    const jonas = northstar.members.find((member) => member.membershipId === 'mem_northstar_jonas')
    expect(jonas).toMatchObject({
      openAssignedTaskCount: 1,
      weekTaskCount: 0,
      estimatedRemainingHours: 0,
      overloaded: false,
    })

    const cedar = calculateWorkspaceWorkload({
      workspaceId: 'ws_cedar',
      memberships: database.memberships,
      users: database.users,
      projects: database.projects,
      tasks: database.tasks,
      stages: database.stages,
      timeEntries: database.timeEntries,
      weekStart: FIXTURE_WEEK_START,
      now,
    })
    expect(cedar.members).toHaveLength(5)
    expect(cedar.overloadedCount).toBe(1)
    expect(cedar.unestimatedOpenTaskCount).toBe(2)

    const daniel = cedar.members.find((member) => member.membershipId === 'mem_cedar_daniel')
    expect(daniel).toMatchObject({
      userName: 'Daniel Ortiz',
      weeklyCapacityHours: 10,
      openAssignedTaskCount: 4,
      weekTaskCount: 3,
      estimatedRemainingMinutes: 720,
      estimatedRemainingHours: 12,
      unestimatedWeekTaskCount: 1,
      unestimatedOpenTaskCount: 2,
      overloaded: true,
      utilizationPercent: 120,
    })

    const aisha = cedar.members.find((member) => member.membershipId === 'mem_cedar_aisha')
    expect(aisha).toMatchObject({
      weeklyCapacityHours: 32,
      openAssignedTaskCount: 2,
      weekTaskCount: 1,
      estimatedRemainingMinutes: 240,
      estimatedRemainingHours: 4,
      unestimatedWeekTaskCount: 0,
      unestimatedOpenTaskCount: 0,
      overloaded: false,
      utilizationPercent: 12.5,
    })
  })
})
