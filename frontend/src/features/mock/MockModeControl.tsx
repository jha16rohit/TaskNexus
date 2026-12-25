import { useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { useServices } from '@/hooks/useServices'
import { MockDataDialog } from './MockDataDialog'

export function MockModeControl() {
  const services = useServices()
  const [open, setOpen] = useState(false)
  const mock = services.mock

  if (services.mode !== 'mock' || !mock) return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Mock mode — open demo data controls"
        title="Mock mode — sample data stored in this browser"
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-control border border-warning/25 bg-warning-soft px-2.5 text-label font-semibold text-warning transition-[color,background-color,border-color] duration-150 hover:border-warning/45 motion-reduce:transition-none sm:px-3"
      >
        <FlaskConical aria-hidden="true" className="size-4 shrink-0" />
        <span className="sm:hidden">Mock</span>
        <span className="hidden sm:inline">Mock mode</span>
      </button>
      <MockDataDialog open={open} onOpenChange={setOpen} mock={mock} />
    </>
  )
}
