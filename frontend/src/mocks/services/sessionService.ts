import type { RequestOptions, SessionService } from '@/types/services'
import { buildSessionSnapshot } from '../mockHelpers'
import type { MockRuntime } from '../mockRuntime'

export function createSessionService(runtime: MockRuntime): SessionService {
  function getSession(options?: RequestOptions) {
    return runtime.service('read', (database) => buildSessionSnapshot(database), options)
  }

  return { getSession }
}
