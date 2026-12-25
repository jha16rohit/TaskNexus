import { canCreateProject, canManageProject, canReadProject } from '@/lib/access'
import { createDefaultStages } from '@/lib/defaultStages'
import { ServiceError } from '@/lib/serviceError'
import type { Project, Stage } from '@/types/domain'
import type {
  CreateProjectInput,
  ProjectListQuery,
  ProjectService,
  RequestOptions,
  SetProjectArchivedInput,
  UpdateProjectInput,
} from '@/types/services'
import {
  appendActivity,
  archivedProjectConflict,
  forbidden,
  nextEntityId,
  requireActiveContext,
  requireProjectInActiveWorkspace,
} from '../mockHelpers'
import type { MockRuntime } from '../mockRuntime'
import {
  assertExpectedVersion,
  optionalText,
  requireText,
  validateDeadline,
} from '../mockValidation'

function requireReadableProject(
  database: Parameters<typeof requireProjectInActiveWorkspace>[0],
  projectId: string,
) {
  const { context, project } = requireProjectInActiveWorkspace(database, projectId)
  if (!canReadProject(context.membership, context.projectMemberships, project.id)) {
    forbidden('You do not have access to this project.')
  }
  return { context, project }
}

function requireManageableProject(
  database: Parameters<typeof requireProjectInActiveWorkspace>[0],
  projectId: string,
) {
  const { context, project } = requireProjectInActiveWorkspace(database, projectId)
  if (!canManageProject(context.membership, context.projectMemberships, project.id)) {
    forbidden('Only workspace owners, admins, or this project manager can manage the project.')
  }
  return { context, project }
}

export function createProjectService(runtime: MockRuntime): ProjectService {
  function listProjects(query: ProjectListQuery = {}, options?: RequestOptions) {
    return runtime.service(
      'read',
      (database) => {
        const context = requireActiveContext(database)
        return database.projects.filter(
          (project) =>
            project.workspaceId === context.workspace.id &&
            (query.includeArchived || project.archivedAt === null) &&
            canReadProject(context.membership, context.projectMemberships, project.id),
        )
      },
      options,
    )
  }

  function getProject(projectId: string, options?: RequestOptions) {
    return runtime.service(
      'read',
      (database) => requireReadableProject(database, projectId).project,
      options,
    )
  }

  function listStages(projectId: string, options?: RequestOptions): Promise<Stage[]> {
    return runtime.service(
      'read',
      (database) => {
        requireReadableProject(database, projectId)
        return database.stages
          .filter((stage) => stage.projectId === projectId)
          .sort((left, right) => left.order - right.order)
      },
      options,
    )
  }

  function createProject(input: CreateProjectInput, options?: RequestOptions): Promise<Project> {
    return runtime.service(
      'write',
      (database, { now }) => {
        const context = requireActiveContext(database)
        if (!canCreateProject(context.membership)) {
          forbidden('Only workspace owners and admins can create projects.')
        }

        const nowIso = now.toISOString()
        const project: Project = {
          id: nextEntityId(database, 'prj'),
          workspaceId: context.workspace.id,
          name: requireText(input.name, 'Project name', 80),
          description: optionalText(input.description, '', 'Project description', 2000),
          deadline: validateDeadline(input.deadline ?? null),
          archivedAt: null,
          version: 1,
          createdByMembershipId: context.membership.id,
          createdAt: nowIso,
          updatedAt: nowIso,
        }

        database.projects.push(project)
        database.stages.push(...createDefaultStages(project.id))
        database.projectMemberships.push({
          projectId: project.id,
          workspaceMembershipId: context.membership.id,
          role: 'manager',
          joinedAt: nowIso,
        })
        appendActivity(database, {
          workspaceId: context.workspace.id,
          projectId: project.id,
          actorId: context.user.id,
          action: 'project.created',
          entityType: 'project',
          entityId: project.id,
          metadata: { name: project.name },
          createdAt: nowIso,
        })

        return project
      },
      options,
    )
  }

  function updateProject(input: UpdateProjectInput, options?: RequestOptions): Promise<Project> {
    return runtime.service(
      'write',
      (database, { now }) => {
        const { context, project } = requireManageableProject(database, input.projectId)
        if (project.archivedAt) archivedProjectConflict()
        assertExpectedVersion(project.version, input.expectedVersion, 'The project')

        const nowIso = now.toISOString()
        if (input.name !== undefined) project.name = requireText(input.name, 'Project name', 80)
        if (input.description !== undefined) {
          project.description = optionalText(
            input.description,
            project.description,
            'Project description',
            2000,
          )
        }
        if (input.deadline !== undefined) project.deadline = validateDeadline(input.deadline)
        project.version += 1
        project.updatedAt = nowIso
        appendActivity(database, {
          workspaceId: context.workspace.id,
          projectId: project.id,
          actorId: context.user.id,
          action: 'project.updated',
          entityType: 'project',
          entityId: project.id,
          metadata: { name: project.name },
          createdAt: nowIso,
        })

        return project
      },
      options,
    )
  }

  function setProjectArchived(
    input: SetProjectArchivedInput,
    options?: RequestOptions,
  ): Promise<Project> {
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

        const { context, project } = requireManageableProject(database, input.projectId)
        assertExpectedVersion(project.version, input.expectedVersion, 'The project')
        if ((project.archivedAt !== null) === input.archived) return project

        const nowIso = now.toISOString()
        project.archivedAt = input.archived ? nowIso : null
        project.version += 1
        project.updatedAt = nowIso
        appendActivity(database, {
          workspaceId: context.workspace.id,
          projectId: project.id,
          actorId: context.user.id,
          action: input.archived ? 'project.archived' : 'project.restored',
          entityType: 'project',
          entityId: project.id,
          metadata: { name: project.name },
          createdAt: nowIso,
        })

        return project
      },
      options,
    )
  }

  return { listProjects, getProject, listStages, createProject, updateProject, setProjectArchived }
}
