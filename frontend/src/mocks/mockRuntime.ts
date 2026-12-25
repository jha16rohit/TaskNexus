import { ServiceError } from '@/lib/serviceError'
import type { MockFailureTarget, MockRuntimeInfo, RequestOptions } from '@/types/services'
import {
  loadMockDatabase,
  MOCK_SCHEMA_VERSION,
  MOCK_STORAGE_KEY,
  persistMockDatabase,
  resetMockDatabase,
  type MockDatabase,
} from './mockDatabase'
import type { MockStorage } from './mockStorage'

export const DEFAULT_MOCK_LATENCY_MS = 150

export interface MockRuntimeOptions {
  storage: MockStorage
  createSeed: () => MockDatabase
  now: () => Date
  latencyMs: number
}

export interface MockOperationContext {
  now: Date
}

type OperationKind = 'read' | 'write'

function createAbortError() {
  return new DOMException('The operation was aborted.', 'AbortError')
}

function wait(ms: number, signal?: AbortSignal) {
  if (signal?.aborted) return Promise.reject(createAbortError())
  if (ms <= 0) return Promise.resolve()

  return new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer)
      reject(createAbortError())
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export class MockRuntime {
  private database: MockDatabase
  private readonly storage: MockStorage
  private readonly createSeed: () => MockDatabase
  private readonly now: () => Date
  private latencyMs: number
  private pendingFailure: MockFailureTarget | null = null
  private requestCounter = 0

  constructor(options: MockRuntimeOptions) {
    this.storage = options.storage
    this.createSeed = options.createSeed
    this.now = options.now
    this.latencyMs = options.latencyMs
    this.database = loadMockDatabase(this.storage, this.createSeed)
  }

  getInfo(): MockRuntimeInfo {
    return {
      mode: 'mock',
      storageKey: MOCK_STORAGE_KEY,
      schemaVersion: MOCK_SCHEMA_VERSION,
      latencyMs: this.latencyMs,
      pendingFailure: this.pendingFailure,
    }
  }

  setLatencyMs(latencyMs: number) {
    if (!Number.isInteger(latencyMs) || latencyMs < 0 || latencyMs > 10_000) {
      throw new ServiceError({
        code: 'VALIDATION_ERROR',
        status: 400,
        message: 'Latency must be an integer between 0 and 10000 milliseconds.',
      })
    }

    this.latencyMs = latencyMs
    return this.getInfo()
  }

  failNext(target: MockFailureTarget) {
    this.pendingFailure = target
    return this.getInfo()
  }

  async service<T>(
    kind: OperationKind,
    work: (database: MockDatabase, context: MockOperationContext) => T,
    options?: RequestOptions,
  ): Promise<T> {
    const requestId = this.nextRequestId()
    const { signal } = options ?? {}

    try {
      await wait(this.latencyMs, signal)
      this.throwIfFailureScheduled(kind, requestId)
      return this.execute(kind, work, requestId)
    } catch (error) {
      if (error instanceof ServiceError) throw error.withRequestId(requestId)
      throw error
    }
  }

  async control<T>(
    kind: OperationKind,
    work: (database: MockDatabase, context: MockOperationContext) => T,
    signal?: AbortSignal,
  ): Promise<T> {
    await wait(this.latencyMs, signal)
    return this.execute(kind, work, this.nextRequestId())
  }

  async resetData(signal?: AbortSignal): Promise<MockDatabase> {
    await wait(this.latencyMs, signal)
    this.database = resetMockDatabase(this.storage, this.createSeed)
    this.pendingFailure = null
    return structuredClone(this.database)
  }

  private throwIfFailureScheduled(kind: OperationKind, requestId: string) {
    const shouldFail =
      this.pendingFailure === 'request' || (this.pendingFailure === 'mutation' && kind === 'write')
    if (!shouldFail) return

    this.pendingFailure = null
    throw new ServiceError({
      code: 'SIMULATED_FAILURE',
      status: 503,
      message: 'The mock adapter simulated a network failure. Retry the request.',
      requestId,
    })
  }

  private execute<T>(
    kind: OperationKind,
    work: (database: MockDatabase, context: MockOperationContext) => T,
    requestId: string,
  ): T {
    try {
      if (kind === 'read') {
        return structuredClone(work(this.database, { now: this.now() }))
      }

      const draft = structuredClone(this.database)
      const result = work(draft, { now: this.now() })
      this.database = draft
      persistMockDatabase(this.storage, this.database)
      return structuredClone(result)
    } catch (error) {
      if (error instanceof ServiceError) throw error.withRequestId(requestId)
      throw error
    }
  }

  private nextRequestId() {
    this.requestCounter += 1
    return `mock-req-${String(this.requestCounter).padStart(4, '0')}`
  }
}
