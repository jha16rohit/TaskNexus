import { Plus } from 'lucide-react'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Input } from '@/components/Input'
import { Select } from '@/components/Select'
import { Skeleton } from '@/components/Skeleton'
import { StatusIndicator, type StatusTone } from '@/components/StatusIndicator'
import type { ToastTone } from '@/components/toast-context'
import { PreviewSection } from './PreviewSection'

const statuses: Array<{ label: string; tone: StatusTone; context: string }> = [
  { label: 'Backlog', tone: 'neutral', context: 'Not enough data or not started' },
  { label: 'In progress', tone: 'info', context: 'Work underway' },
  { label: 'On track', tone: 'success', context: 'Healthy progress' },
  { label: 'At risk', tone: 'warning', context: 'Needs attention' },
  { label: 'Delayed', tone: 'danger', context: 'Blocked or overdue' },
]

interface ButtonsSectionProps {
  onOpenDialog: () => void
  onShowToast: (tone: ToastTone) => void
}

export function ButtonsSection({ onOpenDialog, onShowToast }: ButtonsSectionProps) {
  return (
    <PreviewSection
      id="buttons"
      title="Buttons & focus states"
      description="Primary actions use the cobalt accent once per decision area; secondary and ghost actions step back. Every button supports hover, active, disabled, loading and keyboard focus."
    >
      <div className="space-y-4 rounded-panel border border-border bg-surface p-5">
        <div className="flex flex-wrap gap-3">
          <Button onClick={onOpenDialog}>Open dialog</Button>
          <Button variant="secondary" onClick={() => onShowToast('success')}>
            Show success toast
          </Button>
          <Button variant="ghost" onClick={() => onShowToast('info')}>
            Show info toast
          </Button>
          <Button variant="danger" onClick={() => onShowToast('danger')}>
            Show error toast
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => onShowToast('warning')}>
            Show warning toast
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Create item"
            onClick={() => onShowToast('info')}
          >
            <Plus aria-hidden="true" className="size-[18px]" />
          </Button>
          <Button isLoading>Saving changes</Button>
          <Button variant="secondary" disabled>
            Unavailable
          </Button>
        </div>

        <p className="text-caption text-muted">
          Use Tab to inspect the shared 2px focus outline. Loading buttons keep their label, set
          aria-busy and stay disabled until the action finishes; disabled actions need a visible
          explanation in context.
        </p>
      </div>
    </PreviewSection>
  )
}

export function FormControlsSection() {
  return (
    <PreviewSection
      id="forms"
      title="Form controls"
      description="Labels stay visible, hints explain format and errors are associated with aria-describedby and aria-invalid. Control borders meet 3:1 non-text contrast in both themes."
    >
      <div className="grid gap-4 rounded-panel border border-border bg-surface p-5 sm:grid-cols-2">
        <Input
          label="Full name"
          placeholder="e.g. Priya Nair"
          hint="Use the name your team will recognize."
          autoComplete="name"
        />
        <Input
          label="Work email"
          type="email"
          defaultValue="priya@"
          error="Enter a complete email address, such as priya@studio.example."
          autoComplete="email"
        />
        <Select
          label="Default project view"
          defaultValue="board"
          hint="Choose how projects open for you."
        >
          <option value="board">Board</option>
          <option value="list">List</option>
          <option value="timeline">Timeline</option>
        </Select>
        <Select
          label="Workspace role"
          defaultValue=""
          error="Select a role before sending the invitation."
        >
          <option value="" disabled>
            Select a role
          </option>
          <option value="member">Member</option>
          <option value="manager">Project manager</option>
          <option value="admin">Workspace admin</option>
        </Select>
        <Input
          label="Workspace slug"
          defaultValue="northwind-studio"
          disabled
          hint="Disabled fields remain readable and are skipped in the tab order."
          fieldClassName="sm:col-span-2"
        />
      </div>
    </PreviewSection>
  )
}

export function StatusSection() {
  return (
    <PreviewSection
      id="status"
      title="Status indicators"
      description="Each status pairs an icon with a text label, so meaning never depends on color alone."
    >
      <div className="rounded-panel border border-border bg-surface p-5">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {statuses.map(({ label, tone, context }) => (
            <li
              key={label}
              className="flex flex-col items-start gap-2 rounded-control border border-border bg-canvas p-3"
            >
              <StatusIndicator tone={tone}>{label}</StatusIndicator>
              <span className="text-caption text-muted">{context}</span>
            </li>
          ))}
        </ul>
      </div>
    </PreviewSection>
  )
}

export function CardsSection() {
  return (
    <PreviewSection
      id="cards"
      title="Cards"
      description="Flat surfaces with 1px borders carry structure. Use 12px panels for grouped UI and 16px feature cards for summary or landing highlights."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-caption font-medium tracking-wide text-muted uppercase">
                Panel card
              </p>
              <h3 className="mt-1 text-title-sm font-semibold text-ink">Delivery health</h3>
            </div>
            <StatusIndicator tone="success">On track</StatusIndicator>
          </div>
          <p className="mt-3 text-body text-muted">
            Use panels for project summaries, task details and grouped settings. Content stays
            scannable with generous spacing and a single clear heading.
          </p>
        </Card>

        <Card variant="feature" className="p-5">
          <p className="text-caption font-medium tracking-wide text-muted uppercase">
            Feature card
          </p>
          <h3 className="mt-1 text-title-sm font-semibold text-ink">Decisions first</h3>
          <p className="mt-3 text-body text-muted">
            Reserve feature cards for a small number of high-value summaries. The larger 16px radius
            signals a more prominent surface without adding heavy elevation.
          </p>
        </Card>
      </div>
    </PreviewSection>
  )
}

export function FeedbackSection() {
  return (
    <PreviewSection
      id="feedback"
      title="Loading & feedback"
      description="Skeletons mirror the final content shape and stop animating under reduced motion. Dialogs and toasts are triggered from the buttons section above."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <div role="status" aria-label="Loading project summary" className="space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3.5 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-9 w-28" />
            <span className="sr-only">Loading project summary…</span>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-title-sm font-semibold text-ink">Overlay behavior</h3>
          <ul className="mt-3 space-y-2 text-body text-muted">
            <li>
              Dialogs use the native dialog element for focus trapping, Escape dismissal and focus
              restoration.
            </li>
            <li>
              Toasts pause auto-dismiss on hover or focus, cap stacking at three and announce
              through status or alert roles.
            </li>
            <li>
              Reduced motion removes entrance, pulse and transition animation while preserving state
              changes.
            </li>
          </ul>
        </Card>
      </div>
    </PreviewSection>
  )
}
