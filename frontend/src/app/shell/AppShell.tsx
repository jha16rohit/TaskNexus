import { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { FolderKanban, ListChecks } from 'lucide-react'
import { Button } from '@/components/Button'
import { Dialog } from '@/components/Dialog'
import { AppHeader } from './AppHeader'
import { MobileNavDrawer } from './MobileNavDrawer'
import { SearchOverlay } from './SearchOverlay'
import { Sidebar } from './Sidebar'
import { resolveShellContext } from './shellConfig'

function CreatePreviewDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create in TaskNexus"
      description="Project and task creation flows connect as the workspace screens arrive."
      footer={
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      }
    >
      <div className="space-y-4">
        <p className="text-body text-muted">
          The shell keeps a stable primary action ready for creation. The underlying project and
          task workflows are not part of this navigation foundation yet.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-control border border-border bg-surface-subtle p-3">
            <div className="flex items-center gap-2 text-body font-semibold text-ink">
              <FolderKanban aria-hidden="true" className="size-[18px] text-accent" />
              New project
            </div>
            <p className="mt-1 text-caption text-muted">
              Project setup will connect with the Projects screen.
            </p>
          </div>
          <div className="rounded-control border border-border bg-surface-subtle p-3">
            <div className="flex items-center gap-2 text-body font-semibold text-ink">
              <ListChecks aria-hidden="true" className="size-[18px] text-accent" />
              New task
            </div>
            <p className="mt-1 text-caption text-muted">
              Task capture will connect with the workflow board.
            </p>
          </div>
        </div>
      </div>
    </Dialog>
  )
}

export function AppShell() {
  const location = useLocation()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const context = useMemo(() => resolveShellContext(location.pathname), [location.pathname])
  const projectId = context.projectId

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return

      event.preventDefault()
      if (!mobileNavOpen && !createOpen) setSearchOpen(true)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [createOpen, mobileNavOpen])

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-control focus:border focus:border-border focus:bg-surface focus:px-4 focus:py-2 focus:text-body focus:font-medium focus:text-ink focus:shadow-popover"
      >
        Skip to main content
      </a>

      <div className="flex min-h-dvh">
        <Sidebar projectId={projectId} />

        <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
          <AppHeader
            context={context}
            onOpenMenu={() => setMobileNavOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
            onCreate={() => setCreateOpen(true)}
          />

          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            <div
              key={location.pathname}
              className="mx-auto w-full max-w-[100rem] px-4 py-6 motion-safe:animate-page-in sm:px-6 sm:py-8 lg:px-8 lg:py-10 xl:px-10"
            >
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <MobileNavDrawer open={mobileNavOpen} onOpenChange={setMobileNavOpen} projectId={projectId} />
      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} projectId={projectId} />
      <CreatePreviewDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
