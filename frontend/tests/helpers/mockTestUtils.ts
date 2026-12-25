import { expect } from 'vitest'
import { ServiceError } from '@/lib/serviceError'
import { createMockServices } from '@/mocks/createMockServices'
import { isMockDatabase, MOCK_STORAGE_KEY, type MockDatabase } from '@/mocks/mockDatabase'
import { createMemoryStorage, type MockStorage } from '@/mocks/mockStorage'

export const TEST_NOW = new Date('2026-12-25T12:00:00.000Z')
export const TEST_NOW_ISO = TEST_NOW.toISOString()

export function createTestServices(
  options: { storage?: MockStorage; latencyMs?: number; now?: () => Date } = {},
) {
  const storage = options.storage ?? createMemoryStorage()
  const services = createMockServices({
    storage,
    latencyMs: options.latencyMs ?? 0,
    now: options.now ?? (() => new Date(TEST_NOW.getTime())),
  })
  if (!services.mock) throw new Error('Mock services must expose mock controls')

  return { services, mock: services.mock, storage }
}

export async function expectServiceError(
  promise: Promise<unknown>,
  expected: { code: string; status: number; details?: Record<string, unknown> },
) {
  let caught: unknown
  try {
    await promise
  } catch (error) {
    caught = error
  }

  expect(caught).toBeInstanceOf(ServiceError)
  if (!(caught instanceof ServiceError)) throw new Error('Expected a ServiceError')
  expect(caught.code).toBe(expected.code)
  expect(caught.status).toBe(expected.status)
  expect(caught.requestId).toMatch(/^mock-req-\d+$/)
  if (expected.details) expect(caught.details).toMatchObject(expected.details)
  return caught
}

export function readStoredMockDatabase(storage: MockStorage): MockDatabase {
  const raw = storage.getItem(MOCK_STORAGE_KEY)
  if (raw === null) throw new Error('Expected mock database to be persisted')

  const parsed: unknown = JSON.parse(raw)
  if (!isMockDatabase(parsed)) throw new Error('Stored mock database is invalid')
  return parsed
}
