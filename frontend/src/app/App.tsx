import { useMemo, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { DataModeNotice } from '@/app/DataModeNotice'
import { DataProvider } from '@/app/providers/DataProvider'
import { ThemeProvider } from '@/components/ThemeProvider'
import { ToastProvider } from '@/components/ToastProvider'
import { createServicesForMode, resolveDataMode } from '@/lib/dataMode'
import { createQueryClient } from '@/lib/queryClient'

function MockModeApp() {
  const [queryClient] = useState(createQueryClient)
  const services = useMemo(() => createServicesForMode('mock'), [])

  return (
    <ToastProvider>
      <DataProvider services={services} queryClient={queryClient}>
        <Outlet />
      </DataProvider>
    </ToastProvider>
  )
}

export function App() {
  const resolution = resolveDataMode(import.meta.env.VITE_DATA_MODE)

  return (
    <ThemeProvider>
      {resolution.kind === 'mock' ? <MockModeApp /> : <DataModeNotice resolution={resolution} />}
    </ThemeProvider>
  )
}
