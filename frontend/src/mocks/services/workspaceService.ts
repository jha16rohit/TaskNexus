import { ServiceError } from '@/lib/serviceError'
import type { WorkspaceMemberRecord } from '@/types/domain'
import type { RequestOptions, WorkspaceService } from '@/types/services'
import { requireActiveContext } from '../mockHelpers'
import type { MockRuntime } from '../mockRuntime'

export function createWorkspaceService(runtime: MockRuntime): WorkspaceService {
  function listMembers(options?: RequestOptions): Promise<WorkspaceMemberRecord[]> {
    return runtime.service(
      'read',
      (database) => {
        const context = requireActiveContext(database)

        return database.memberships
          .filter((membership) => membership.workspaceId === context.workspace.id)
          .map((membership) => {
            const user = database.users.find((item) => item.id === membership.userId)
            if (!user) {
              throw new ServiceError({
                code: 'NOT_FOUND',
                status: 404,
                message: 'A workspace member is missing its user record.',
              })
            }

            return {
              membership,
              user,
              projectRoles: database.projectMemberships
                .filter((item) => item.workspaceMembershipId === membership.id)
                .map((item) => ({ projectId: item.projectId, role: item.role })),
            }
          })
      },
      options,
    )
  }

  return { listMembers }
}
