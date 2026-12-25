import { createMockServices } from '@/mocks/createMockServices'
import type { DataMode, TaskNexusServices } from '@/types/services'
import { ServiceError } from './serviceError'

export type DataModeResolution =
  { kind: 'mock' } | { kind: 'api-unavailable' } | { kind: 'invalid'; raw: string }

export function resolveDataMode(
  raw: string | undefined = import.meta.env.VITE_DATA_MODE,
): DataModeResolution {
  const normalized = raw?.trim().toLowerCase()

  if (!normalized || normalized === 'mock') return { kind: 'mock' }
  if (normalized === 'api') return { kind: 'api-unavailable' }
  return { kind: 'invalid', raw: raw ?? '' }
}

export function createServicesForMode(mode: DataMode): TaskNexusServices {
  if (mode === 'api') {
    throw new ServiceError({
      code: 'API_MODE_UNAVAILABLE',
      status: 503,
      message:
        'API data mode is reserved for Phase C and is disabled in Phase A. No network request was sent.',
    })
  }

  return createMockServices()
}
