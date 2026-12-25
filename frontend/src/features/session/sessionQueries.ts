import { queryOptions } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import type { TaskNexusServices } from '@/types/services'

export function sessionQueryOptions(services: TaskNexusServices) {
  return queryOptions({
    queryKey: queryKeys.session(),
    queryFn: ({ signal }) => services.session.getSession({ signal }),
  })
}
