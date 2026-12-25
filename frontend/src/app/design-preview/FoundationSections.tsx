import { Clock, Menu, Plus, Search } from 'lucide-react'
import { cn } from '@/lib/cn'
import { PreviewSection } from './PreviewSection'

const colorTokens = [
  { label: 'Canvas', token: '--color-canvas', className: 'bg-canvas' },
  { label: 'Surface', token: '--color-surface', className: 'bg-surface' },
  { label: 'Subtle surface', token: '--color-surface-subtle', className: 'bg-surface-subtle' },
  { label: 'Text primary', token: '--color-ink', className: 'bg-ink' },
  { label: 'Text muted', token: '--color-muted', className: 'bg-muted' },
  { label: 'Border', token: '--color-border', className: 'bg-border' },
  { label: 'Control border', token: '--color-control', className: 'bg-control' },
  { label: 'Accent', token: '--color-accent', className: 'bg-accent' },
  { label: 'Accent soft', token: '--color-accent-soft', className: 'bg-accent-soft' },
  { label: 'Success', token: '--color-success', className: 'bg-success' },
  { label: 'Success soft', token: '--color-success-soft', className: 'bg-success-soft' },
  { label: 'Warning', token: '--color-warning', className: 'bg-warning' },
  { label: 'Warning soft', token: '--color-warning-soft', className: 'bg-warning-soft' },
  { label: 'Danger', token: '--color-danger', className: 'bg-danger' },
  { label: 'Danger soft', token: '--color-danger-soft', className: 'bg-danger-soft' },
]

const typeSpecimens = [
  {
    name: 'Display',
    spec: '40 / 48 · landing only',
    className: 'text-display font-semibold',
    sample: 'Calm control.',
  },
  {
    name: 'Title large',
    spec: '32 / 40 · page titles',
    className: 'text-title-lg font-semibold',
    sample: 'TaskNexus design foundation',
  },
  {
    name: 'Title',
    spec: '24 / 32 · sections',
    className: 'text-title font-semibold',
    sample: 'Project health',
  },
  {
    name: 'Title small',
    spec: '20 / 28 · cards & dialogs',
    className: 'text-title-sm font-semibold',
    sample: 'Delivery summary',
  },
  {
    name: 'Body large',
    spec: '16 / 24 · lead text',
    className: 'text-body-lg',
    sample: 'A calm control center for team execution.',
  },
  {
    name: 'Body',
    spec: '14 / 22 · default UI copy',
    className: 'text-body',
    sample: 'Task details, descriptions and supporting information.',
  },
  {
    name: 'Label',
    spec: '13 / 18 · controls',
    className: 'text-label font-medium',
    sample: 'Due date',
  },
  {
    name: 'Caption',
    spec: '12 / 16 · metadata',
    className: 'text-caption',
    sample: 'Updated 4 minutes ago',
  },
]

const spacingSteps = [4, 8, 12, 16, 20, 24, 32, 40, 48]

const radii = [
  { label: 'Control', token: 'rounded-control', value: '8px' },
  { label: 'Panel', token: 'rounded-panel', value: '12px' },
  { label: 'Feature', token: 'rounded-feature', value: '16px' },
]

const breakpoints = [
  { label: 'Base', value: '360+' },
  { label: 'sm', value: '480px' },
  { label: 'md', value: '768px' },
  { label: 'lg', value: '1024px' },
  { label: 'xl', value: '1440px' },
  { label: '2xl', value: '1920px' },
]

const motionTokens = [
  { label: 'Fast', value: '120ms', usage: 'Controls' },
  { label: 'Base', value: '180ms', usage: 'Entrances' },
  { label: 'Panel', value: '240ms', usage: 'Toasts & overlays' },
  { label: 'Data', value: '320ms', usage: 'Progress & charts' },
]

export function ColorsSection() {
  return (
    <PreviewSection
      id="colors"
      title="Color tokens"
      description="Semantic tokens switch together between light and dark themes. Status colors always appear with an icon and text label, never alone."
    >
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {colorTokens.map(({ label, token, className }) => (
          <li key={token} className="rounded-panel border border-border bg-surface p-3">
            <div
              aria-hidden="true"
              className={cn('h-10 rounded-control border border-border', className)}
            />
            <p className="mt-3 text-label font-medium text-ink">{label}</p>
            <p className="font-mono text-caption break-words text-muted">{token}</p>
          </li>
        ))}
      </ul>
    </PreviewSection>
  )
}

export function TypographySection() {
  return (
    <PreviewSection
      id="typography"
      title="Typography & iconography"
      description="A compact, legible type ramp built on the system font stack. Icons come from Lucide and stay subordinate to text labels."
    >
      <div className="rounded-panel border border-border bg-surface px-5">
        <ul className="divide-y divide-border">
          {typeSpecimens.map(({ name, spec, className, sample }) => (
            <li
              key={name}
              className="grid gap-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-baseline sm:gap-4"
            >
              <div>
                <p className="text-label font-medium text-ink">{name}</p>
                <p className="text-caption text-muted">{spec}</p>
              </div>
              <p className={cn('break-words text-ink', className)}>{sample}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-panel border border-border bg-surface px-5 py-4">
        <span className="flex items-center gap-2 text-label text-muted">
          <Clock aria-hidden="true" className="size-[18px]" />
          18px inline
        </span>
        <span className="flex items-center gap-2 text-label text-muted">
          <Search aria-hidden="true" className="size-[18px]" />
          18px control
        </span>
        <span className="flex items-center gap-2 text-label text-muted">
          <Plus aria-hidden="true" className="size-5" />
          20px emphasis
        </span>
        <span className="flex items-center gap-2 text-label text-muted">
          <Menu aria-hidden="true" className="size-5" />
          20px navigation
        </span>
        <p className="w-full text-caption text-muted">
          Lucide line icons: 18px inline, 20px emphasis or navigation. Decorative icons are hidden
          from assistive technology; icon-only buttons always carry an accessible label.
        </p>
      </div>

      <div className="rounded-panel border border-border bg-surface px-5 py-4">
        <p className="text-label font-medium text-ink">Tabular numerals</p>
        <p className="mt-1 text-title font-semibold tabular-nums text-ink">
          02:14:36 <span className="text-muted">·</span> 68%
        </p>
        <p className="mt-1 text-caption text-muted">
          Use tabular numerals for timers, durations and comparable metrics.
        </p>
      </div>
    </PreviewSection>
  )
}

export function ShapeMotionSection() {
  return (
    <PreviewSection
      id="shape-motion"
      title="Spacing, shape & motion"
      description="A 4px spacing grid, deliberate corner radii and a small motion vocabulary keep the interface calm and predictable."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-panel border border-border bg-surface p-5">
            <h3 className="text-body font-semibold text-ink">Spacing — 4px base grid</h3>
            <ul className="mt-3 space-y-2">
              {spacingSteps.map((step) => (
                <li key={step} className="flex items-center gap-3">
                  <span className="w-10 shrink-0 text-caption tabular-nums text-muted">
                    {step}px
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 rounded-full bg-accent"
                    style={{ width: `${step}px` }}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-panel border border-border bg-surface p-5">
            <h3 className="text-body font-semibold text-ink">Breakpoints</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {breakpoints.map(({ label, value }) => (
                <li
                  key={label}
                  className="rounded-control border border-border bg-surface-subtle px-2.5 py-1 text-caption text-muted"
                >
                  <span className="font-medium text-ink">{label}</span> {value}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-caption text-muted">
              Mobile-first: base covers 360–479px; sm, md, lg, xl and 2xl follow the approved test
              widths.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-panel border border-border bg-surface p-5">
            <h3 className="text-body font-semibold text-ink">Shape & elevation</h3>
            <div className="mt-3 flex flex-wrap gap-4">
              {radii.map(({ label, token, value }) => (
                <div key={label} className="text-center">
                  <div
                    aria-hidden="true"
                    className={cn('h-12 w-16 border border-border bg-surface-subtle', token)}
                  />
                  <p className="mt-1.5 text-caption font-medium text-ink">{label}</p>
                  <p className="text-caption text-muted">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-panel bg-surface p-3 shadow-popover">
                <p className="text-caption font-medium text-ink">Popover</p>
                <p className="text-caption text-muted">Toasts, menus</p>
              </div>
              <div className="rounded-panel bg-surface p-3 shadow-drawer">
                <p className="text-caption font-medium text-ink">Drawer</p>
                <p className="text-caption text-muted">Dialogs, panels</p>
              </div>
            </div>
          </div>

          <div className="rounded-panel border border-border bg-surface p-5">
            <h3 className="text-body font-semibold text-ink">Motion</h3>
            <dl className="mt-3 space-y-1.5">
              {motionTokens.map(({ label, value, usage }) => (
                <div key={label} className="flex items-baseline justify-between gap-3 text-caption">
                  <dt className="text-muted">
                    <span className="font-medium text-ink">{label}</span> · {usage}
                  </dt>
                  <dd className="shrink-0 tabular-nums text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-caption text-muted">
              Animate transform, opacity or color only; reduced motion removes non-essential
              animation and transitions.
            </p>
          </div>
        </div>
      </div>
    </PreviewSection>
  )
}
