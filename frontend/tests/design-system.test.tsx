import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Dialog } from '@/components/Dialog'
import { Input } from '@/components/Input'
import { Select } from '@/components/Select'
import { Skeleton } from '@/components/Skeleton'
import { StatusIndicator } from '@/components/StatusIndicator'
import { ToastProvider } from '@/components/ToastProvider'
import { useToast } from '@/hooks/useToast'

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

function ToastTrigger() {
  const { toast } = useToast()

  return (
    <button
      type="button"
      onClick={() =>
        toast({
          tone: 'success',
          title: 'Changes saved',
          description: 'Project settings updated.',
        })
      }
    >
      Trigger toast
    </button>
  )
}

function DialogHarness() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Confirm change"
        description="Review before continuing."
        footer={
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        }
      >
        <p>Dialog body</p>
      </Dialog>
    </>
  )
}

describe('design-system primitives', () => {
  it('marks loading buttons busy and prevents clicks', () => {
    const onClick = vi.fn()
    render(
      <Button isLoading onClick={onClick}>
        Save changes
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Save changes' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('associates input hints and errors with the control', () => {
    const { rerender } = render(<Input label="Work email" hint="Use your work address." />)
    const input = screen.getByLabelText('Work email')

    expect(input).toHaveAccessibleDescription('Use your work address.')
    expect(input).not.toHaveAttribute('aria-invalid')

    rerender(<Input label="Work email" error="Enter a complete email address." />)

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter a complete email address.')
  })

  it('associates select hints and exposes options', () => {
    render(
      <Select label="Project view" hint="Choose a default view." defaultValue="board">
        <option value="board">Board</option>
        <option value="list">List</option>
      </Select>,
    )

    const select = screen.getByLabelText('Project view')
    expect(select).toHaveValue('board')
    expect(select).toHaveAccessibleDescription('Choose a default view.')
  })

  it('renders status text alongside an aria-hidden icon', () => {
    const { container } = render(<StatusIndicator tone="warning">At risk</StatusIndicator>)

    expect(screen.getByText('At risk')).toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('marks skeleton placeholders as decorative and applies card variants', () => {
    const { container } = render(
      <Card variant="feature">
        <Skeleton className="h-4 w-24" />
      </Card>,
    )

    expect(container.firstElementChild).toHaveClass('rounded-feature')
    expect(container.querySelector('.animate-pulse')).toHaveAttribute('aria-hidden', 'true')
  })

  it('shows and dismisses accessible toasts', () => {
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Trigger toast' }))

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Changes saved')
    expect(status).toHaveTextContent('Project settings updated.')

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(screen.queryByText('Changes saved')).not.toBeInTheDocument()
  })

  it('opens and closes a labelled dialog', () => {
    render(<DialogHarness />)

    fireEvent.click(screen.getByRole('button', { name: 'Open dialog' }))

    const dialog = screen.getByRole('dialog', { name: 'Confirm change' })
    expect(dialog).toHaveAttribute('open')
    expect(dialog).toHaveAccessibleDescription('Review before continuing.')

    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }))
    expect(dialog).not.toHaveAttribute('open')
  })
})
