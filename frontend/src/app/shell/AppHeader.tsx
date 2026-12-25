import { NavLink } from 'react-router-dom'
import { Bell, Menu, Plus, Search } from 'lucide-react'
import { Button } from '@/components/Button'
import { MockModeControl } from '@/features/mock/MockModeControl'
import { cn } from '@/lib/cn'
import { Breadcrumbs } from './Breadcrumbs'
import type { ShellContext } from './shellConfig'

interface AppHeaderProps {
  context: ShellContext
  onOpenMenu: () => void
  onOpenSearch: () => void
  onCreate: () => void
}

const iconButtonClasses =
  'size-11 shrink-0 items-center justify-center rounded-control text-muted transition-[color,background-color] duration-150 hover:bg-surface-subtle hover:text-ink motion-reduce:transition-none'

export function AppHeader({ context, onOpenMenu, onOpenSearch, onCreate }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-border bg-surface/95 px-3 backdrop-blur sm:gap-3 sm:px-5 lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        className="-ml-1 shrink-0 md:hidden"
        onClick={onOpenMenu}
      >
        <Menu aria-hidden="true" className="size-5" />
      </Button>

      <Breadcrumbs items={context.breadcrumbs} />

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <MockModeControl />

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search and commands"
          aria-keyshortcuts="Control+K Meta+K"
          title="Search and commands (Ctrl+K)"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-control border border-control bg-surface px-3 text-label text-muted transition-[color,background-color,border-color] duration-150 hover:border-control-hover hover:bg-surface-subtle hover:text-ink motion-reduce:transition-none md:min-w-[12rem] md:justify-start xl:min-w-[16rem]"
        >
          <Search aria-hidden="true" className="size-[18px] shrink-0" />
          <span className="hidden flex-1 text-left md:inline">Search or jump to…</span>
          <kbd className="hidden rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-sans text-caption text-muted md:inline-flex">
            Ctrl K
          </kbd>
        </button>

        <Button
          size="icon"
          aria-label="Create"
          title="Create"
          className="shrink-0 lg:w-auto lg:px-4"
          onClick={onCreate}
        >
          <Plus aria-hidden="true" className="size-[18px] shrink-0" />
          <span className="hidden lg:inline">Create</span>
        </Button>

        <NavLink
          to="/notifications"
          aria-label="Notifications"
          title="Notifications"
          className={({ isActive }) =>
            cn(
              'hidden sm:inline-flex',
              iconButtonClasses,
              isActive && 'bg-accent-soft text-accent hover:bg-accent-soft hover:text-accent',
            )
          }
        >
          <Bell aria-hidden="true" className="size-5" />
        </NavLink>
      </div>
    </header>
  )
}
