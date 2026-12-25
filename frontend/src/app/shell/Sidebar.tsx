import { Link, NavLink } from 'react-router-dom'
import { Settings } from 'lucide-react'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { cn } from '@/lib/cn'
import { ShellNavigation, WorkspaceContextCard } from './ShellNavigation'

function SettingsLink() {
  return (
    <NavLink
      to="/settings"
      title="Settings"
      className={({ isActive }) =>
        cn(
          'relative flex min-h-11 items-center justify-center gap-3 rounded-control px-3 text-body font-medium transition-[color,background-color] duration-150 motion-reduce:transition-none lg:justify-start',
          isActive
            ? 'bg-accent-soft text-accent'
            : 'text-muted hover:bg-surface-subtle hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive ? (
            <span
              aria-hidden="true"
              className="absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-r-full bg-accent"
            />
          ) : null}
          <Settings aria-hidden="true" className="size-5 shrink-0" />
          <span className="sr-only lg:not-sr-only">Settings</span>
        </>
      )}
    </NavLink>
  )
}

export function Sidebar({ projectId }: { projectId?: string }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[4.5rem] shrink-0 flex-col border-r border-border bg-surface md:flex lg:w-[16.5rem]">
      <div className="flex min-h-16 items-center justify-center border-b border-border px-3 lg:justify-start lg:px-5">
        <Link
          to="/overview"
          aria-label="TaskNexus overview"
          className="inline-flex min-h-11 items-center rounded-control"
        >
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-control border border-border bg-surface-subtle text-title-sm font-semibold tracking-tight lg:hidden"
          >
            <span className="text-ink">T</span>
            <span className="text-accent">N</span>
          </span>
          <span className="hidden text-title-sm font-semibold tracking-tight text-ink lg:inline">
            Task<span className="text-accent">Nexus</span>
          </span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 lg:px-4">
        <WorkspaceContextCard className="mb-6 hidden lg:block" />
        <ShellNavigation projectId={projectId} compactAtTablet />
      </div>

      <div className="border-t border-border p-3 lg:p-4">
        <SettingsLink />
        <div className="mt-3 border-t border-border pt-3 lg:mt-4 lg:pt-4">
          <p className="mb-2 text-caption font-semibold tracking-[0.12em] text-muted uppercase">
            <span className="sr-only lg:not-sr-only">Theme</span>
          </p>
          <ThemeSwitcher
            className="grid-cols-1 lg:grid-cols-3"
            labelClassName="sr-only lg:not-sr-only"
          />
          <p className="mt-3 hidden text-caption text-muted lg:block">
            Mock data · saved in this browser
          </p>
        </div>
      </div>
    </aside>
  )
}
