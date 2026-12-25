import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DataModeNotice } from '@/app/DataModeNotice'
import { routes } from '@/app/router'
import { createServicesForMode, resolveDataMode } from '@/lib/dataMode'
import { queryKeys } from '@/lib/queryKeys'
import { createQueryClient, QUERY_GC_TIME_MS, QUERY_STALE_TIME_MS } from '@/lib/queryClient'
import { ServiceError } from '@/lib/serviceError'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('data mode boundary and query defaults', () => {
  it('resolves mock as the default while reserving api mode', () => {
    expect(resolveDataMode(undefined)).toEqual({ kind: 'mock' })
    expect(resolveDataMode('')).toEqual({ kind: 'mock' })
    expect(resolveDataMode('mock')).toEqual({ kind: 'mock' })
    expect(resolveDataMode(' MOCK ')).toEqual({ kind: 'mock' })
    expect(resolveDataMode('api')).toEqual({ kind: 'api-unavailable' })
    expect(resolveDataMode('staging')).toEqual({ kind: 'invalid', raw: 'staging' })
  })

  it('creates mock services by default and fails safely for api mode with no fetch', () => {
    window.localStorage.clear()
    const mockServices = createServicesForMode('mock')
    expect(mockServices.mode).toBe('mock')
    expect(mockServices.mock).toBeDefined()

    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    let caught: unknown
    try {
      createServicesForMode('api')
    } catch (error) {
      caught = error
    }

    expect(caught).toBeInstanceOf(ServiceError)
    if (caught instanceof ServiceError) {
      expect(caught.code).toBe('API_MODE_UNAVAILABLE')
      expect(caught.status).toBe(503)
      expect(caught.message).toMatch(/No network request was sent/i)
    }
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('scopes query keys and retries only transient service errors once', () => {
    const queryClient = createQueryClient()
    const defaults = queryClient.getDefaultOptions()
    expect(defaults.queries?.staleTime).toBe(QUERY_STALE_TIME_MS)
    expect(defaults.queries?.gcTime).toBe(QUERY_GC_TIME_MS)
    expect(defaults.mutations?.retry).toBe(false)

    const retry = defaults.queries?.retry
    expect(typeof retry).toBe('function')
    if (typeof retry === 'function') {
      const unavailable = new ServiceError({
        code: 'SIMULATED_FAILURE',
        status: 503,
        message: 'Unavailable',
      })
      const forbidden = new ServiceError({
        code: 'FORBIDDEN',
        status: 403,
        message: 'Forbidden',
      })
      expect(retry(0, unavailable)).toBe(true)
      expect(retry(1, unavailable)).toBe(false)
      expect(retry(0, forbidden)).toBe(false)
    }

    expect(queryKeys.projects('ws_northstar')).not.toEqual(queryKeys.projects('ws_cedar'))
    expect(queryKeys.tasks('ws_northstar', { projectId: 'prj_website' })).not.toEqual(
      queryKeys.tasks('ws_northstar', { projectId: 'prj_launch' }),
    )
  })

  it('renders clear notices for unavailable and invalid modes', () => {
    const { rerender } = render(<DataModeNotice resolution={{ kind: 'api-unavailable' }} />)
    expect(screen.getByRole('alert')).toHaveTextContent(/API mode is not available in Phase A/i)
    expect(screen.getByText(/No network request was sent/i)).toBeInTheDocument()

    rerender(<DataModeNotice resolution={{ kind: 'invalid', raw: 'staging' }} />)
    expect(screen.getByRole('heading', { name: 'Unknown data mode' })).toBeInTheDocument()
    expect(screen.getByText(/VITE_DATA_MODE="staging" is not supported/i)).toBeInTheDocument()
  })

  it('blocks the application shell in api mode without making a network request', () => {
    vi.stubEnv('VITE_DATA_MODE', 'api')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const router = createMemoryRouter(routes, { initialEntries: ['/overview'] })
    render(<RouterProvider router={router} />)

    expect(
      screen.getByRole('heading', { name: 'API mode is not available in Phase A' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'Workspace navigation' }),
    ).not.toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
