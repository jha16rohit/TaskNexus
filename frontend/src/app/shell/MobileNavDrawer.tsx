import { useEffect, useId, useRef, type MouseEvent } from 'react'
import { NavLink } from 'react-router-dom'
import { Bell, Settings, X, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/Button'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { cn } from '@/lib/cn'
import { ShellNavigation, WorkspaceContextCard } from './ShellNavigation'

interface MobileNavDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId?: string
}

function DrawerUtilityLink({
  to,
  label,
  icon: Icon,
  onNavigate,
}: {
  to: string
  label: string
  icon: LucideIcon
  onNavigate: () => void
}) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'relative flex min-h-11 items-center gap-3 rounded-control px-3 text-body font-medium transition-[color,background-color] duration-150 motion-reduce:transition-none',
          isActive
            ? 'bg-accent-soft text-accent'
            : 'text-muted hover:bg-surface-subtle hover:text-ink',
        )
      }
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      <span>{label}</span>
    </NavLink>
  )
}

export function MobileNavDrawer({ open, onOpenChange, projectId }: MobileNavDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    if (!open || typeof window.matchMedia !== 'function') return

    const mediaQuery = window.matchMedia('(min-width: 48rem)')
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) onOpenChange(false)
    }

    if (mediaQuery.matches) {
      onOpenChange(false)
      return
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [onOpenChange, open])

  function closeDrawer() {
    onOpenChange(false)
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return

    const rect = event.currentTarget.getBoundingClientRect()
    const clickedInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom

    if (!clickedInside) closeDrawer()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={closeDrawer}
      onClick={handleBackdropClick}
      className="fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-[min(20rem,calc(100vw-3rem))] max-w-none overflow-hidden rounded-r-panel border-0 border-r border-border bg-surface p-0 text-ink shadow-drawer backdrop:bg-overlay motion-safe:animate-drawer-in md:hidden"
    >
      {open ? (
        <div className="flex h-full flex-col">
          <div className="flex min-h-16 items-center justify-between border-b border-border px-4">
            <h2
              id={titleId}
              aria-label="TaskNexus navigation"
              className="text-title-sm font-semibold tracking-tight text-ink"
            >
              Task<span className="text-accent">Nexus</span>
            </h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close navigation menu"
              onClick={closeDrawer}
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <WorkspaceContextCard className="mb-5" />
            <ShellNavigation projectId={projectId} onNavigate={closeDrawer} />
            <nav aria-label="Workspace links" className="mt-6 border-t border-border pt-4">
              <ul className="space-y-1">
                <li>
                  <DrawerUtilityLink
                    to="/notifications"
                    label="Notifications"
                    icon={Bell}
                    onNavigate={closeDrawer}
                  />
                </li>
                <li>
                  <DrawerUtilityLink
                    to="/settings"
                    label="Settings"
                    icon={Settings}
                    onNavigate={closeDrawer}
                  />
                </li>
              </ul>
            </nav>
          </div>

          <div className="border-t border-border px-4 py-4">
            <p className="mb-2 text-caption font-semibold tracking-[0.12em] text-muted uppercase">
              Theme
            </p>
            <ThemeSwitcher className="grid-cols-3" />
            <p className="mt-3 text-caption text-muted">Mock mode · local demo data</p>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
