import type { ServiceErrorCode } from '@/types/services'

export interface ServiceErrorInit {
  code: ServiceErrorCode
  status: number
  message: string
  details?: Record<string, unknown>
  requestId?: string
}

export class ServiceError extends Error {
  readonly code: ServiceErrorCode
  readonly status: number
  readonly details?: Record<string, unknown>
  readonly requestId: string

  constructor(init: ServiceErrorInit) {
    super(init.message)
    this.name = 'ServiceError'
    this.code = init.code
    this.status = init.status
    this.details = init.details
    this.requestId = init.requestId ?? 'request-unassigned'
  }

  withRequestId(requestId: string): ServiceError {
    return new ServiceError({
      code: this.code,
      status: this.status,
      message: this.message,
      details: this.details,
      requestId,
    })
  }
}

export function isRetryableServiceError(error: unknown) {
  if (error instanceof ServiceError) return error.status >= 500
  return true
}
