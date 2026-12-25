import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/router'

describe('application smoke test', () => {
  it('redirects the root route to the app shell overview', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/'] })
    render(<RouterProvider router={router} />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/overview')
    expect(screen.getByRole('navigation', { name: 'Workspace navigation' })).toBeInTheDocument()
  })

  it('keeps the design-system preview reachable at /design', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/design'] })
    render(<RouterProvider router={router} />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'TaskNexus design foundation' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Color tokens' })).toBeInTheDocument()
  })
})
