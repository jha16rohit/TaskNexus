import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '@/app/router'
import { readStoredMockDatabase } from './helpers/mockTestUtils'

function renderAt(initialPath: string) {
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
  return render(<RouterProvider router={router} />)
}

function installMatchMedia() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: false,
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
  installMatchMedia()
  window.localStorage.clear()
  delete document.documentElement.dataset.theme
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete document.documentElement.dataset.theme
})

describe('mock mode controls', () => {
  it('labels mock mode, switches role, resets fixtures and persists across reload', async () => {
    const { unmount } = renderAt('/overview')

    const sidebar = () => within(screen.getByRole('complementary'))
    const mockButton = await screen.findByRole('button', { name: /mock mode/i })
    expect(mockButton).toBeInTheDocument()
    expect(await sidebar().findByText('Maya Chen')).toBeInTheDocument()
    expect(sidebar().getByText('Owner')).toBeInTheDocument()
    expect(sidebar().getByText('Northstar Studio')).toBeInTheDocument()
    expect(screen.getByText('Mock data · saved in this browser')).toBeInTheDocument()

    fireEvent.click(mockButton)
    const dialog = await screen.findByRole('dialog', { name: 'Mock data controls' })
    expect(
      within(dialog).getByText(/Phase A runs entirely on local demo data/i),
    ).toBeInTheDocument()

    const mayaButton = await within(dialog).findByRole('button', { name: /Maya Chen/ })
    expect(mayaButton).toHaveAttribute('aria-pressed', 'true')
    expect(mayaButton).toBeDisabled()
    const samButton = within(dialog).getByRole('button', { name: /Sam Rivera/ })
    expect(samButton).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(samButton)
    expect(await sidebar().findByText('Sam Rivera')).toBeInTheDocument()
    expect(sidebar().getByText('Member')).toBeInTheDocument()
    expect(screen.getByText('Mock identity switched')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /mock mode/i })).toBeInTheDocument()
    expect(readStoredMockDatabase(window.localStorage).session.activeMembershipId).toBe(
      'mem_northstar_sam',
    )
    expect(dialog).not.toHaveAttribute('open')

    fireEvent.click(screen.getByRole('button', { name: /mock mode/i }))
    const reopenedDialog = await screen.findByRole('dialog', { name: 'Mock data controls' })
    const activeSam = await within(reopenedDialog).findByRole('button', { name: /Sam Rivera/ })
    expect(activeSam).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(within(reopenedDialog).getByRole('button', { name: 'Reset demo data' }))
    expect(within(reopenedDialog).getByText(/Reset all local mock changes/i)).toBeInTheDocument()
    fireEvent.click(within(reopenedDialog).getByRole('button', { name: 'Confirm reset' }))
    expect(await screen.findByText('Mock data reset')).toBeInTheDocument()
    expect(await sidebar().findByText('Maya Chen')).toBeInTheDocument()
    expect(sidebar().getByText('Owner')).toBeInTheDocument()
    expect(reopenedDialog).not.toHaveAttribute('open')
    expect(readStoredMockDatabase(window.localStorage).session.activeMembershipId).toBe(
      'mem_northstar_maya',
    )

    fireEvent.click(screen.getByRole('button', { name: /mock mode/i }))
    const thirdDialog = await screen.findByRole('dialog', { name: 'Mock data controls' })
    fireEvent.click(await within(thirdDialog).findByRole('button', { name: /Priya Nair/ }))
    expect(await sidebar().findByText('Priya Nair')).toBeInTheDocument()
    expect(sidebar().getByText('Project manager')).toBeInTheDocument()
    unmount()

    const reloaded = renderAt('/overview')
    expect(await sidebar().findByText('Priya Nair')).toBeInTheDocument()
    expect(sidebar().getByText('Project manager')).toBeInTheDocument()
    expect(readStoredMockDatabase(window.localStorage).session.activeMembershipId).toBe(
      'mem_northstar_priya',
    )
    reloaded.unmount()
  })
})
