import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '@/app/router'

function renderAt(initialPath: string) {
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
  render(<RouterProvider router={router} />)
  return router
}

function installMatchMedia(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
  installMatchMedia(false)
  window.localStorage.clear()
  delete document.documentElement.dataset.theme
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete document.documentElement.dataset.theme
})

describe('responsive application shell and navigation', () => {
  it('navigates workspace and project routes with active states and breadcrumbs', async () => {
    const router = renderAt('/')

    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()

    const workspaceNav = screen.getByRole('navigation', { name: 'Workspace navigation' })
    expect(within(workspaceNav).getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    fireEvent.click(within(workspaceNav).getByRole('link', { name: 'Projects' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/projects')

    fireEvent.click(screen.getByRole('link', { name: 'Open preview project' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Workspace preview' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/projects/workspace-preview/summary')

    const projectViews = screen.getByRole('navigation', { name: 'Project views' })
    fireEvent.click(within(projectViews).getByRole('link', { name: 'Board' }))
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Board view shell' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/projects/workspace-preview/board')

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumbs).getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'href',
      '/projects',
    )
    expect(within(breadcrumbs).getByRole('link', { name: 'Workspace preview' })).toHaveAttribute(
      'href',
      '/projects/workspace-preview/summary',
    )
    expect(within(breadcrumbs).getByText('Board')).toHaveAttribute('aria-current', 'page')

    const updatedWorkspaceNav = screen.getByRole('navigation', { name: 'Workspace navigation' })
    expect(within(updatedWorkspaceNav).getByRole('link', { name: 'Board' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('opens and closes the create shell-preview dialog', async () => {
    renderAt('/overview')
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Create' }))
    const dialog = await screen.findByRole('dialog', { name: 'Create in TaskNexus' })
    expect(dialog).toHaveAttribute('open')
    expect(
      within(dialog).getByText(
        'Project and task creation flows connect as the workspace screens arrive.',
      ),
    ).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close dialog' }))
    expect(dialog).not.toHaveAttribute('open')
  })

  it('opens the mobile drawer and navigates from it', async () => {
    const router = renderAt('/overview')
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    const drawer = await screen.findByRole('dialog', { name: 'TaskNexus navigation' })
    expect(drawer).toBeInTheDocument()

    fireEvent.click(within(drawer).getByRole('link', { name: 'Team' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Team' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/team')
    expect(screen.queryByRole('dialog', { name: 'TaskNexus navigation' })).not.toBeInTheDocument()
  })

  it('opens the search overlay with Ctrl+K and navigates from results', async () => {
    const router = renderAt('/overview')
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const dialog = await screen.findByRole('dialog', { name: 'Search and commands' })
    const input = within(dialog).getByRole('combobox', {
      name: 'Search pages and commands',
    })
    expect(input).toHaveFocus()

    fireEvent.change(input, { target: { value: 'team' } })
    expect(within(dialog).getAllByRole('option')).toHaveLength(1)
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(await screen.findByRole('heading', { level: 1, name: 'Team' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/team')
    expect(screen.queryByRole('dialog', { name: 'Search and commands' })).not.toBeInTheDocument()
  })

  it('supports keyboard navigation for appearance commands in the search overlay', async () => {
    installMatchMedia(false)
    renderAt('/overview')
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Search and commands' }))
    const dialog = await screen.findByRole('dialog', { name: 'Search and commands' })
    const input = within(dialog).getByRole('combobox', {
      name: 'Search pages and commands',
    })

    fireEvent.change(input, { target: { value: 'theme' } })
    expect(within(dialog).getAllByRole('option')).toHaveLength(3)
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem('tasknexus.theme')).toBe('dark')
  })

  it('shows an empty search state and closes the search overlay with Escape', async () => {
    renderAt('/overview')
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const dialog = await screen.findByRole('dialog', { name: 'Search and commands' })
    const input = within(dialog).getByRole('combobox', {
      name: 'Search pages and commands',
    })

    fireEvent.change(input, { target: { value: 'no-such-command-xyz' } })
    expect(within(dialog).queryAllByRole('option')).toHaveLength(0)
    expect(
      within(dialog).getByText('No pages or commands match “no-such-command-xyz”.'),
    ).toBeInTheDocument()

    fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: 'Search and commands' })).not.toBeInTheDocument()
  })

  it('persists theme preferences and resolves the system theme', async () => {
    installMatchMedia(false)
    window.localStorage.setItem('tasknexus.theme', 'dark')
    renderAt('/overview')
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()
    expect(document.documentElement.dataset.theme).toBe('dark')

    const themeGroup = screen.getByRole('group', { name: 'Theme' })
    expect(within(themeGroup).getByRole('button', { name: 'Dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    fireEvent.click(within(themeGroup).getByRole('button', { name: 'Light' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem('tasknexus.theme')).toBe('light')

    fireEvent.click(within(themeGroup).getByRole('button', { name: 'System' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem('tasknexus.theme')).toBe('system')
  })

  it('renders the forbidden layout inside the shell', async () => {
    renderAt('/forbidden')
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: "You don't have access to this area",
      }),
    ).toBeInTheDocument()
  })

  it('renders the not-found layout inside the shell', async () => {
    renderAt('/does-not-exist')
    expect(
      await screen.findByRole('heading', { level: 1, name: "We couldn't find that page" }),
    ).toBeInTheDocument()
    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumbs).getByText('Page not found')).toHaveAttribute('aria-current', 'page')
  })
})
