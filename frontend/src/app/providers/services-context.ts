import { createContext } from 'react'
import type { TaskNexusServices } from '@/types/services'

export const ServicesContext = createContext<TaskNexusServices | null>(null)
