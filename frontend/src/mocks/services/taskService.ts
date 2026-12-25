import { canEditProjectTasks, canReadProject } from '@/lib/access'
import { ServiceError } from '@/lib/serviceError'
import type { Stage, Task } from '@/types/domain'
import type {
  CreateTaskInput,
  RequestOptions,
  SetTaskArchivedInput,
  TaskListQuery,
  TaskService,
  UpdateTaskInput,
} from '@/types/services'
import {
  appendActivity,
  archivedProjectConflict,
  forbidden,
  nextEntityId,
  requireActiveContext,
  requireProjectInActiveWorkspace,
  requireTaskInActiveWorkspace,
} from '../mockHelpers'
import type { MockRuntime } from '../mockRuntime'
import {
  assertExpectedVersion,
  optionalText,
  requireText,
  validateDeadline,
  validateEstimateMinutes,
  validatePriority,
} from '../mockValidation'
import type { MockDatabase } from '../mockDatabase'

function requireTaskAccess(database: MockDatabase, taskId: string, mode: 'read' | 'edit') {
  const result = requireTaskInActiveWorkspace(database, taskId)
  const { context, project } = result
  if (!canReadProject(context.membership, context.projectMemberships, project.id)) {
    forbidden('You do not have access to this task.')
  }
  if (
    mode === 'edit' &&
    !canEditProjectTasks(context.membership, context.projectMemberships, project.id)
  ) {
    forbidden('Your role cannot modify tasks in this project.')
  }
  return result
}

function validateAssigneeId(
  database: MockDatabase,
  workspaceId: string,
  assigneeId: string | null | undefined,
): string | null {
  if (assigneeId === undefined || assigneeId === null) return null
  if (typeof assigneeId !== 'string') {
    throw new ServiceError({
      code: 'VALIDATION_ERROR',
      status: 400,
      message: 'Assignee must reference an active workspace member.',
      details: { field: 'Assignee' },
    })
  }

  const membership = database.memberships.find(
    (item) =>
      item.id === assigneeId && item.workspaceId === workspaceId && item.status === 'active',
  )
  if (!membership) {
    throw new ServiceError({
      code: 'VALIDATION_ERROR',
      status: 400,
      message: 'Assignee must be an active member of this workspace.',
      details: { field: 'Assignee' },
    })
  }
  return membership.id
}

function resolveStage(database: MockDatabase, projectId: string, stageId?: string): Stage {
  const stage =
    stageId === undefined
      ? database.stages.find((item) => item.projectId === projectId && item.isDefault)
      : database.stages.find((item) => item.projectId === projectId && item.id === stageId)

  if (!stage) {
    throw new ServiceError({
      code: 'VALIDATION_ERROR',
      status: 400,
      message: stageId ? 'Stage must belong to this project.' : 'Project has no default stage.',
      details: { field: 'Stage' },
    })
  }
  return stage
}

export function createTaskService(runtime: MockRuntime): TaskService {
  function listTasks(query: TaskListQuery = {}, options?: RequestOptions): Promise<Task[]> {
    return runtime.service(
      'read',
      (database) => {
        const context = requireActiveContext(database)
        const targetProjectIds = new Set<string>()

        if (query.projectId !== undefined) {
          const { project } = requireProjectInActiveWorkspace(database, query.projectId)
          if (!canReadProject(context.membership, context.projectMemberships, project.id)) {
            forbidden('You do not have access to this project.')
          }
          targetProjectIds.add(project.id)
        } else {
          for (const project of database.projects) {
            if (project.workspaceId !== context.workspace.id || project.archivedAt) continue
            if (canReadProject(context.membership, context.projectMemberships, project.id)) {
              targetProjectIds.add(project.id)
            }
          }
        }

        return database.tasks.filter(
          (task) =>
            targetProjectIds.has(task.projectId) &&
            (query.includeArchived || task.archivedAt === null) &&
            (query.assigneeId === undefined || task.assigneeId === query.assigneeId),
        )
      },
      options,
    )
  }

  function getTask(taskId: string, options?: RequestOptions): Promise<Task> {
    return runtime.service(
      'read',
      (database) => requireTaskAccess(database, taskId, 'read').task,
      options,
    )
  }

  function createTask(input: CreateTaskInput, options?: RequestOptions): Promise<Task> {
    return runtime.service(
      'write',
      (database, { now }) => {
        const { context, project } = requireProjectInActiveWorkspace(database, input.projectId)
        if (!canReadProject(context.membership, context.projectMemberships, project.id)) {
          forbidden('You do not have access to this project.')
        }
        if (project.archivedAt) archivedProjectConflict()
        if (!canEditProjectTasks(context.membership, context.projectMemberships, project.id)) {
          forbidden('Your role cannot create tasks in this project.')
        }

        const stage = resolveStage(database, project.id, input.stageId)
        const stageTasks = database.tasks.filter(
          (task) => task.projectId === project.id && task.stageId === stage.id,
        )
        const position =
          stageTasks.reduce((highest, task) => Math.max(highest, task.position), -1) + 1
        const nowIso = now.toISOString()
        const task: Task = {
          id: nextEntityId(database, 'tsk'),
          projectId: project.id,
          stageId: stage.id,
          assigneeId: validateAssigneeId(database, context.workspace.id, input.assigneeId),
          title: requireText(input.title, 'Task title', 140),
          description: optionalText(input.description, '', 'Task description', 5000),
          priority: input.priority === undefined ? 'medium' : validatePriority(input.priority),
          deadline: validateDeadline(input.deadline ?? null),
          estimateMinutes: validateEstimateMinutes(input.estimateMinutes ?? null),
          position,
          version: 1,
          archivedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        }

        database.tasks.push(task)
        appendActivity(database, {
          workspaceId: context.workspace.id,
          projectId: project.id,
          actorId: context.user.id,
          action: 'task.created',
          entityType: 'task',
          entityId: task.id,
          metadata: { title: task.title },
          createdAt: nowIso,
        })

        return task
      },
      options,
    )
  }

  function updateTask(input: UpdateTaskInput, options?: RequestOptions): Promise<Task> {
    return runtime.service(
      'write',
      (database, { now }) => {
        const { context, task, project } = requireTaskAccess(database, input.taskId, 'edit')
        if (project.archivedAt) archivedProjectConflict()
        assertExpectedVersion(task.version, input.expectedVersion, 'The task')

        const nowIso = now.toISOString()
        if (input.title !== undefined) task.title = requireText(input.title, 'Task title', 140)
        if (input.description !== undefined) {
          task.description = optionalText(
            input.description,
            task.description,
            'Task description',
            5000,
          )
        }
        if (input.assigneeId !== undefined) {
          task.assigneeId = validateAssigneeId(database, context.workspace.id, input.assigneeId)
        }
        if (input.priority !== undefined) task.priority = validatePriority(input.priority)
        if (input.deadline !== undefined) task.deadline = validateDeadline(input.deadline)
        if (input.estimateMinutes !== undefined) {
          task.estimateMinutes = validateEstimateMinutes(input.estimateMinutes)
        }
        task.version += 1
        task.updatedAt = nowIso
        appendActivity(database, {
          workspaceId: context.workspace.id,
          projectId: project.id,
          actorId: context.user.id,
          action: 'task.updated',
          entityType: 'task',
          entityId: task.id,
          metadata: { title: task.title },
          createdAt: nowIso,
        })

        return task
      },
      options,
    )
  }

  function setTaskArchived(input: SetTaskArchivedInput, options?: RequestOptions): Promise<Task> {
    return runtime.service(
      'write',
      (database, { now }) => {
        if (typeof input.archived !== 'boolean') {
          throw new ServiceError({
            code: 'VALIDATION_ERROR',
            status: 400,
            message: 'Archived state must be true or false.',
          })
        }

        const { context, task, project } = requireTaskAccess(database, input.taskId, 'edit')
        if (project.archivedAt) archivedProjectConflict()
        assertExpectedVersion(task.version, input.expectedVersion, 'The task')
        if ((task.archivedAt !== null) === input.archived) return task

        const nowIso = now.toISOString()
        task.archivedAt = input.archived ? nowIso : null
        task.version += 1
        task.updatedAt = nowIso
        appendActivity(database, {
          workspaceId: context.workspace.id,
          projectId: project.id,
          actorId: context.user.id,
          action: input.archived ? 'task.archived' : 'task.restored',
          entityType: 'task',
          entityId: task.id,
          metadata: { title: task.title },
          createdAt: nowIso,
        })

        return task
      },
      options,
    )
  }

  return { listTasks, getTask, createTask, updateTask, setTaskArchived }
}
