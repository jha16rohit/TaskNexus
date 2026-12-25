import { CircleAlert } from 'lucide-react'
import type { DataModeResolution } from '@/lib/dataMode'

type UnavailableResolution = Exclude<DataModeResolution, { kind: 'mock' }>

export function DataModeNotice({ resolution }: { resolution: UnavailableResolution }) {
  const isApiMode = resolution.kind === 'api-unavailable'
  const title = isApiMode ? 'API mode is not available in Phase A' : 'Unknown data mode'
  const description = isApiMode
    ? 'TaskNexus Phase A runs entirely against typed local mock data. No network request was sent. Set VITE_DATA_MODE=mock in frontend/.env and reload to continue.'
    : `VITE_DATA_MODE="${resolution.raw}" is not supported. Use "mock" during Phase A. No network request was sent.`

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10 text-ink">
      <section
        role="alert"
        className="w-full max-w-xl rounded-panel border border-border bg-surface p-6 shadow-popover sm:p-8"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-control bg-warning-soft text-warning"
          >
            <CircleAlert className="size-5" />
          </span>
          <div className="min-w-0 space-y-3">
            <p className="text-caption font-semibold tracking-[0.14em] text-warning uppercase">
              Data source notice
            </p>
            <h1 className="text-title font-semibold tracking-tight text-ink sm:text-title-lg">
              {title}
            </h1>
            <p className="text-body text-muted">{description}</p>
          </div>
        </div>
      </section>
    </main>
  )
}
