import { afterEach, describe, expect, it, vi } from 'vitest'
import { createFixtureDatabase } from '@/mocks/fixtures'
import { MOCK_SCHEMA_VERSION, MOCK_STORAGE_KEY } from '@/mocks/mockDatabase'
import { createMemoryStorage } from '@/mocks/mockStorage'
import {
  createTestServices,
  expectServiceError,
  readStoredMockDatabase,
} from './helpers/mockTestUtils'

afterEach(() => {
  vi.useRealTimers()
})

describe('mock adapter runtime controls', () => {
  it('applies configurable latency, reports runtime info and respects abort signals', async () => {
    vi.useFakeTimers()
    const { services, mock } = createTestServices({ latencyMs: 40 })

    expect(await mock.getRuntimeInfo()).toMatchObject({
      mode: 'mock',
      storageKey: MOCK_STORAGE_KEY,
      schemaVersion: MOCK_SCHEMA_VERSION,
      latencyMs: 40,
      pendingFailure: null,
    })

    let settled = false
    const request = services.projects.listProjects().then((projects) => {
      settled = true
      return projects
    })
    await vi.advanceTimersByTimeAsync(39)
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await expect(request).resolves.toHaveLength(4)
    expect(settled).toBe(true)

    const controller = new AbortController()
    const abortedRequest = services.session.getSession({ signal: controller.signal })
    const abortedExpectation = expect(abortedRequest).rejects.toMatchObject({ name: 'AbortError' })
    controller.abort()
    await abortedExpectation

    expect(await mock.setLatencyMs(25)).toMatchObject({ latencyMs: 25 })
    await expect(mock.setLatencyMs(-1)).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 400,
    })
  })

  it('simulates request and mutation failures without corrupting persisted data', async () => {
    const { services, mock, storage } = createTestServices()

    await mock.failNextRequest()
    const failedRead = await expectServiceError(services.projects.listProjects(), {
      code: 'SIMULATED_FAILURE',
      status: 503,
    })
    expect(failedRead.requestId).toMatch(/^mock-req-\d+$/)
    expect((await mock.getRuntimeInfo()).pendingFailure).toBeNull()
    expect(await services.projects.listProjects()).toHaveLength(4)

    const tasksBefore = await services.tasks.listTasks({ projectId: 'prj_website' })
    const storageBefore = storage.getItem(MOCK_STORAGE_KEY)
    await mock.failNextMutation()
    expect((await mock.getRuntimeInfo()).pendingFailure).toBe('mutation')
    expect((await services.tasks.listTasks({ projectId: 'prj_website' })).length).toBe(
      tasksBefore.length,
    )
    expect((await mock.getRuntimeInfo()).pendingFailure).toBe('mutation')

    await expectServiceError(
      services.tasks.createTask({ projectId: 'prj_website', title: 'Should fail' }),
      { code: 'SIMULATED_FAILURE', status: 503 },
    )
    expect((await mock.getRuntimeInfo()).pendingFailure).toBeNull()
    expect(storage.getItem(MOCK_STORAGE_KEY)).toBe(storageBefore)
    expect((await services.tasks.listTasks({ projectId: 'prj_website' })).length).toBe(
      tasksBefore.length,
    )

    const created = await services.tasks.createTask({
      projectId: 'prj_website',
      title: 'Succeeds after failure',
    })
    expect(created.title).toBe('Succeeds after failure')
  })

  it('resets mock data and clears pending failures', async () => {
    const { services, mock, storage } = createTestServices()

    await mock.switchIdentity('mem_northstar_jonas')
    await services.projects.createProject({ name: 'Temporary' })
    expect((await services.projects.listProjects()).some((p) => p.name === 'Temporary')).toBe(true)

    await mock.failNextMutation()
    const resetSession = await mock.resetData()
    expect(resetSession).toMatchObject({
      effectiveRole: 'owner',
      workspace: { id: 'ws_northstar' },
      user: { id: 'usr_maya' },
    })
    expect((await mock.getRuntimeInfo()).pendingFailure).toBeNull()
    expect(readStoredMockDatabase(storage)).toEqual(createFixtureDatabase())
    expect((await services.projects.listProjects()).some((p) => p.name === 'Temporary')).toBe(false)

    const created = await services.projects.createProject({ name: 'After reset' })
    expect(created.name).toBe('After reset')
  })

  it('falls back to deterministic fixtures when local storage is corrupt or incompatible', async () => {
    const storage = createMemoryStorage()
    storage.setItem(MOCK_STORAGE_KEY, '{not-json')
    const first = createTestServices({ storage })
    expect((await first.services.session.getSession()).membership.id).toBe('mem_northstar_maya')
    expect(readStoredMockDatabase(storage)).toEqual(createFixtureDatabase())

    const wrongVersion: unknown = { ...createFixtureDatabase(), schemaVersion: 2 }
    storage.setItem(MOCK_STORAGE_KEY, JSON.stringify(wrongVersion))
    const second = createTestServices({ storage })
    expect((await second.services.session.getSession()).membership.id).toBe('mem_northstar_maya')
    expect(readStoredMockDatabase(storage)).toEqual(createFixtureDatabase())

    const invalidSession = createFixtureDatabase()
    invalidSession.session.activeMembershipId = 'mem_missing'
    storage.setItem(MOCK_STORAGE_KEY, JSON.stringify(invalidSession))
    createTestServices({ storage })
    expect(readStoredMockDatabase(storage).session.activeMembershipId).toBe('mem_northstar_maya')
  })
})
