import { useContext } from 'react'
import { ServicesContext } from '@/app/providers/services-context'

export function useServices() {
  const services = useContext(ServicesContext)

  if (!services) {
    throw new Error('useServices must be used within a DataProvider')
  }

  return services
}
