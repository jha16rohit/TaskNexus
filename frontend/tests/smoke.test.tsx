import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/router'

describe('application smoke test', () => {
  it('renders the design-system preview on the initial route', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/'] })
    render(<RouterProvider router={router} />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'TaskNexus design foundation' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Color tokens' })).toBeInTheDocument()
  })
})
