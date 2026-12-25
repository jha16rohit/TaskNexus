import { ServiceError } from '@/lib/serviceError'
import type {
  MockControlsService,
  MockIdentity,
  MockRuntimeInfo,
  RequestOptions,
  SessionSnapshot,
} from '@/types/services'
import { buildMockIdentity, buildSessionSnapshot } from '../mockHelpers'
import type { MockRuntime } from '../mockRuntime'

export function createMockControlsService(runtime: MockRuntime): MockControlsService {
  function getRuntimeInfo(): Promise<MockRuntimeInfo> {
    return Promise.resolve(runtime.getInfo())
  }

  function listIdentities(options?: RequestOptions): Promise<MockIdentity[]> {
    return runtime.control(
      'read',
      (database) =>
        database.memberships
          .filter((membership) => membership.status === 'active')
          .map((membership) => buildMockIdentity(database, membership)),
      options?.signal,
    )
  }

  function switchIdentity(
    membershipId: string,
    options?: RequestOptions,
  ): Promise<SessionSnapshot> {
    return runtime.control(
      'write',
      (database) => {
        const membership = database.memberships.find(
          (item) => item.id === membershipId && item.status === 'active',
        )
        if (!membership) {
          throw new ServiceError({
            code: 'NOT_FOUND',
            status: 404,
            message: 'Mock identity was not found.',
          })
        }

        database.session.activeMembershipId = membership.id
        return buildSessionSnapshot(database)
      },
      options?.signal,
    )
  }

  async function resetData(options?: RequestOptions): Promise<SessionSnapshot> {
    const database = await runtime.resetData(options?.signal)
    return buildSessionSnapshot(database)
  }

  function setLatencyMs(latencyMs: number): Promise<MockRuntimeInfo> {
    return Promise.resolve().then(() => runtime.setLatencyMs(latencyMs))
  }

  function failNextRequest(): Promise<MockRuntimeInfo> {
    return Promise.resolve().then(() => runtime.failNext('request'))
  }

  function failNextMutation(): Promise<MockRuntimeInfo> {
    return Promise.resolve().then(() => runtime.failNext('mutation'))
  }

  return {
    getRuntimeInfo,
    listIdentities,
    switchIdentity,
    resetData,
    setLatencyMs,
    failNextRequest,
    failNextMutation,
  }
}
