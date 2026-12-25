import type {
  DateOnly,
  Dependency,
  Project,
  Stage,
  Task,
  TimeEntry,
  User,
  WorkspaceMembership,
  WorkspaceRole,
} from '@/types/domain'
import { addDaysToDateOnly, daysBetweenDateOnly, getDateOnlyInTimeZone } from './dateOnly'

export interface CompletionMetric {
  completedTasks: number
  eligibleTasks: number
  percent: number | null
}

export type ProjectHealthStatus =
  'delayed' | 'at_risk' | 'on_track' | 'not_enough_data' | 'completed' | 'archived'

export type ProjectHealthReasonCode =
  | 'project_archived'
  | 'project_completed'
  | 'project_deadline_passed'
  | 'overdue_tasks'
  | 'blocked_active_tasks'
  | 'due_soon_tasks'
  | 'on_track'
  | 'no_tasks'
  | 'no_active_tasks'
  | 'no_dated_work'

export interface ProjectHealthReason {
  code: ProjectHealthReasonCode
  count?: number
}

export interface ProjectHealthCounts {
  eligibleTasks: number
  completedTasks: number
  incompleteTasks: number
  overdueTasks: number
  blockedActiveTasks: number
  dueSoonTasks: number
}

export interface ProjectHealth {
  status: ProjectHealthStatus
  reasons: ProjectHealthReason[]
  counts: ProjectHealthCounts
  completion: CompletionMetric
  asOfDate: DateOnly
  lastUpdatedAt: string
}

export interface ProjectHealthInput {
  project: Project
  tasks: Task[]
  stages: Stage[]
  dependencies: Dependency[]
  timeZone: string
  now: Date
  dueSoonDays?: number
}

export interface TaskEffort {
  estimatedMinutes: number | null
  actualMinutes: number
  remainingMinutes: number | null
}

export interface WorkloadInput {
  workspaceId: string
  memberships: WorkspaceMembership[]
  users: User[]
  projects: Project[]
  tasks: Task[]
  stages: Stage[]
  timeEntries: TimeEntry[]
  weekStart: DateOnly
  now: Date
}

export interface MemberWorkload {
  membershipId: string
  userId: string
  userName: string
  workspaceRole: WorkspaceRole
  weeklyCapacityHours: number
  weekStart: DateOnly
  weekEnd: DateOnly
  openAssignedTaskCount: number
  weekTaskCount: number
  estimatedRemainingMinutes: number
  estimatedRemainingHours: number
  unestimatedWeekTaskCount: number
  unestimatedOpenTaskCount: number
  overloaded: boolean
  utilizationPercent: number | null
}

export interface WorkspaceWorkload {
  weekStart: DateOnly
  weekEnd: DateOnly
  members: MemberWorkload[]
  overloadedCount: number
  unestimatedOpenTaskCount: number
}

function isCompletedStage(stage: Stage | undefined) {
  return stage?.isCompletion === true
}

function hasUnfinishedPredecessor(
  taskId: string,
  taskById: Map<string, Task>,
  stageById: Map<string, Stage>,
  dependenciesBySuccessor: Map<string, Dependency[]>,
) {
  const dependencies = dependenciesBySuccessor.get(taskId) ?? []

  return dependencies.some((dependency) => {
    const predecessor = taskById.get(dependency.predecessorTaskId)
    if (!predecessor || predecessor.archivedAt) return false
    return !isCompletedStage(stageById.get(predecessor.stageId))
  })
}

export function getBlockedTaskIds(
  tasks: Task[],
  stages: Stage[],
  dependencies: Dependency[],
): Set<string> {
  const taskById = new Map(tasks.map((task) => [task.id, task]))
  const stageById = new Map(stages.map((stage) => [stage.id, stage]))
  const dependenciesBySuccessor = new Map<string, Dependency[]>()

  for (const dependency of dependencies) {
    const existing = dependenciesBySuccessor.get(dependency.successorTaskId) ?? []
    existing.push(dependency)
    dependenciesBySuccessor.set(dependency.successorTaskId, existing)
  }

  const blockedIds = new Set<string>()
  for (const task of tasks) {
    if (task.archivedAt || isCompletedStage(stageById.get(task.stageId))) continue
    if (hasUnfinishedPredecessor(task.id, taskById, stageById, dependenciesBySuccessor)) {
      blockedIds.add(task.id)
    }
  }

  return blockedIds
}

export function calculateProjectCompletion(
  projectId: string,
  tasks: Task[],
  stages: Stage[],
): CompletionMetric {
  const stageById = new Map(stages.map((stage) => [stage.id, stage]))
  const eligibleTasks = tasks.filter((task) => task.projectId === projectId && !task.archivedAt)
  const completedTasks = eligibleTasks.filter((task) =>
    isCompletedStage(stageById.get(task.stageId)),
  ).length

  return {
    completedTasks,
    eligibleTasks: eligibleTasks.length,
    percent:
      eligibleTasks.length === 0
        ? null
        : Math.round((completedTasks / eligibleTasks.length) * 1000) / 10,
  }
}

export function calculateProjectHealth({
  project,
  tasks,
  stages,
  dependencies,
  timeZone,
  now,
  dueSoonDays = 3,
}: ProjectHealthInput): ProjectHealth {
  const projectTasks = tasks.filter((task) => task.projectId === project.id)
  const projectStages = stages.filter((stage) => stage.projectId === project.id)
  const stageById = new Map(projectStages.map((stage) => [stage.id, stage]))
  const eligibleTasks = projectTasks.filter((task) => !task.archivedAt)
  const incompleteTasks = eligibleTasks.filter(
    (task) => !isCompletedStage(stageById.get(task.stageId)),
  )
  const completion = calculateProjectCompletion(project.id, projectTasks, projectStages)
  const blockedTaskIds = getBlockedTaskIds(projectTasks, projectStages, dependencies)
  const asOfDate = getDateOnlyInTimeZone(now, timeZone)
  const isOverdue = (task: Task) =>
    task.deadline !== null && daysBetweenDateOnly(asOfDate, task.deadline) < 0
  const isDueSoon = (task: Task) => {
    if (task.deadline === null) return false
    const difference = daysBetweenDateOnly(asOfDate, task.deadline)
    return difference >= 0 && difference <= dueSoonDays
  }

  const overdueTasks = incompleteTasks.filter(isOverdue)
  const dueSoonTasks = incompleteTasks.filter(isDueSoon)
  const blockedActiveTasks = incompleteTasks.filter(
    (task) => stageById.get(task.stageId)?.isActive === true && blockedTaskIds.has(task.id),
  )
  const projectDeadlinePassed =
    project.deadline !== null && daysBetweenDateOnly(asOfDate, project.deadline) < 0
  const counts: ProjectHealthCounts = {
    eligibleTasks: completion.eligibleTasks,
    completedTasks: completion.completedTasks,
    incompleteTasks: incompleteTasks.length,
    overdueTasks: overdueTasks.length,
    blockedActiveTasks: blockedActiveTasks.length,
    dueSoonTasks: dueSoonTasks.length,
  }
  const lastUpdatedAt = [project.updatedAt, ...eligibleTasks.map((task) => task.updatedAt)].reduce(
    (latest, value) => (value > latest ? value : latest),
    project.updatedAt,
  )
  const base = { counts, completion, asOfDate, lastUpdatedAt }

  if (project.archivedAt) {
    return { ...base, status: 'archived', reasons: [{ code: 'project_archived' }] }
  }

  if (completion.eligibleTasks === 0) {
    return {
      ...base,
      status: 'not_enough_data',
      reasons: [{ code: projectTasks.length === 0 ? 'no_tasks' : 'no_active_tasks' }],
    }
  }

  if (incompleteTasks.length === 0) {
    return { ...base, status: 'completed', reasons: [{ code: 'project_completed' }] }
  }

  if (projectDeadlinePassed || overdueTasks.length > 0) {
    const reasons: ProjectHealthReason[] = []
    if (projectDeadlinePassed) reasons.push({ code: 'project_deadline_passed' })
    if (overdueTasks.length > 0) reasons.push({ code: 'overdue_tasks', count: overdueTasks.length })
    return { ...base, status: 'delayed', reasons }
  }

  if (blockedActiveTasks.length > 0 || dueSoonTasks.length > 0) {
    const reasons: ProjectHealthReason[] = []
    if (blockedActiveTasks.length > 0) {
      reasons.push({ code: 'blocked_active_tasks', count: blockedActiveTasks.length })
    }
    if (dueSoonTasks.length > 0)
      reasons.push({ code: 'due_soon_tasks', count: dueSoonTasks.length })
    return { ...base, status: 'at_risk', reasons }
  }

  const hasDatedWork =
    project.deadline !== null || incompleteTasks.some((task) => task.deadline !== null)
  if (!hasDatedWork) {
    return { ...base, status: 'not_enough_data', reasons: [{ code: 'no_dated_work' }] }
  }

  return { ...base, status: 'on_track', reasons: [{ code: 'on_track' }] }
}

export function calculateTaskEffort(task: Task, timeEntries: TimeEntry[], now: Date): TaskEffort {
  const actualMinutes = timeEntries
    .filter((entry) => entry.taskId === task.id)
    .reduce((total, entry) => {
      const startedAt = Date.parse(entry.startedAt)
      const endedAt = entry.endedAt === null ? now.getTime() : Date.parse(entry.endedAt)
      if (Number.isNaN(startedAt) || Number.isNaN(endedAt)) return total
      return total + Math.max(0, Math.floor((endedAt - startedAt) / 60_000))
    }, 0)

  return {
    estimatedMinutes: task.estimateMinutes,
    actualMinutes,
    remainingMinutes:
      task.estimateMinutes === null ? null : Math.max(0, task.estimateMinutes - actualMinutes),
  }
}

export function calculateWorkspaceWorkload(input: WorkloadInput): WorkspaceWorkload {
  const { workspaceId, memberships, users, projects, tasks, stages, timeEntries, weekStart, now } =
    input
  const weekEnd = addDaysToDateOnly(weekStart, 6)
  const userById = new Map(users.map((user) => [user.id, user]))
  const stageById = new Map(stages.map((stage) => [stage.id, stage]))
  const activeProjects = projects.filter(
    (project) => project.workspaceId === workspaceId && project.archivedAt === null,
  )
  const projectById = new Map(activeProjects.map((project) => [project.id, project]))
  const activeMemberships = memberships.filter(
    (membership) => membership.workspaceId === workspaceId && membership.status === 'active',
  )
  const activeMembershipIds = new Set(activeMemberships.map((membership) => membership.id))
  const openTasks = tasks.filter(
    (task) =>
      !task.archivedAt &&
      projectById.has(task.projectId) &&
      task.assigneeId !== null &&
      activeMembershipIds.has(task.assigneeId) &&
      !isCompletedStage(stageById.get(task.stageId)),
  )

  const members = activeMemberships.map((membership): MemberWorkload => {
    const openAssignedTasks = openTasks.filter((task) => task.assigneeId === membership.id)
    const weekTasks = openAssignedTasks.filter(
      (task) => task.deadline !== null && task.deadline >= weekStart && task.deadline <= weekEnd,
    )
    let estimatedRemainingMinutes = 0
    let unestimatedWeekTaskCount = 0

    for (const task of weekTasks) {
      const effort = calculateTaskEffort(task, timeEntries, now)
      if (effort.remainingMinutes === null) {
        unestimatedWeekTaskCount += 1
      } else {
        estimatedRemainingMinutes += effort.remainingMinutes
      }
    }

    const estimatedRemainingHours = Math.round((estimatedRemainingMinutes / 60) * 100) / 100
    const user = userById.get(membership.userId)

    return {
      membershipId: membership.id,
      userId: membership.userId,
      userName: user?.name ?? 'Unknown member',
      workspaceRole: membership.role,
      weeklyCapacityHours: membership.weeklyCapacityHours,
      weekStart,
      weekEnd,
      openAssignedTaskCount: openAssignedTasks.length,
      weekTaskCount: weekTasks.length,
      estimatedRemainingMinutes,
      estimatedRemainingHours,
      unestimatedWeekTaskCount,
      unestimatedOpenTaskCount: openAssignedTasks.filter((task) => task.estimateMinutes === null)
        .length,
      overloaded: estimatedRemainingHours > membership.weeklyCapacityHours,
      utilizationPercent:
        membership.weeklyCapacityHours > 0
          ? Math.round((estimatedRemainingHours / membership.weeklyCapacityHours) * 1000) / 10
          : null,
    }
  })

  return {
    weekStart,
    weekEnd,
    members,
    overloadedCount: members.filter((member) => member.overloaded).length,
    unestimatedOpenTaskCount: members.reduce(
      (total, member) => total + member.unestimatedOpenTaskCount,
      0,
    ),
  }
}
