import type { TaskNexusServices } from '@/types/services'
import { createFixtureDatabase } from './fixtures'
import { DEFAULT_MOCK_LATENCY_MS, MockRuntime } from './mockRuntime'
import { resolveDefaultMockStorage, type MockStorage } from './mockStorage'
import { createMockControlsService } from './services/mockControlsService'
import { createProjectService } from './services/projectService'
import { createSessionService } from './services/sessionService'
import { createTaskService } from './services/taskService'
import { createWorkspaceService } from './services/workspaceService'

export interface CreateMockServicesOptions {
  storage?: MockStorage
  latencyMs?: number
  now?: () => Date
  createSeed?: () => ReturnType<typeof createFixtureDatabase>
}

export function createMockServices(options: CreateMockServicesOptions = {}): TaskNexusServices {
  const runtime = new MockRuntime({
    storage: options.storage ?? resolveDefaultMockStorage(),
    createSeed: options.createSeed ?? createFixtureDatabase,
    now: options.now ?? (() => new Date()),
    latencyMs: options.latencyMs ?? DEFAULT_MOCK_LATENCY_MS,
  })

  return {
    mode: 'mock',
    session: createSessionService(runtime),
    workspace: createWorkspaceService(runtime),
    projects: createProjectService(runtime),
    tasks: createTaskService(runtime),
    mock: createMockControlsService(runtime),
  }
}
