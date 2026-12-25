import type { ReactNode } from 'react'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { TaskNexusServices } from '@/types/services'
import { ServicesContext } from './services-context'

interface DataProviderProps {
  services: TaskNexusServices
  queryClient: QueryClient
  children: ReactNode
}

export function DataProvider({ services, queryClient, children }: DataProviderProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>
    </QueryClientProvider>
  )
}
