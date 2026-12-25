import { QueryClient } from '@tanstack/react-query'
import { isRetryableServiceError } from './serviceError'

export const QUERY_STALE_TIME_MS = 30_000
export const QUERY_GC_TIME_MS = 5 * 60_000

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        gcTime: QUERY_GC_TIME_MS,
        retry: (failureCount, error) => failureCount < 1 && isRetryableServiceError(error),
      },
      mutations: {
        retry: false,
      },
    },
  })
}
