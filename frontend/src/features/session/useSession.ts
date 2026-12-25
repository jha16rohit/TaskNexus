import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/hooks/useServices'
import { sessionQueryOptions } from './sessionQueries'

export function useSession() {
  const services = useServices()
  return useQuery(sessionQueryOptions(services))
}
