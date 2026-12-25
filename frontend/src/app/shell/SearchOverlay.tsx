import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  CornerDownLeft,
  Monitor,
  Moon,
  Palette,
  Search,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'
import type { ThemePreference } from '@/components/theme-context'
import { cn } from '@/lib/cn'
import {
  PREVIEW_PROJECT_ID,
  PROJECT_VIEWS,
  WORKSPACE_PAGES,
  getProjectDisplayName,
  getProjectPath,
} from './shellConfig'

interface SearchOverlayProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId?: string
}

interface PaletteItem {
  id: string
  label: string
  description: string
  group: string
  keywords: string
  icon: LucideIcon
  to?: string
  theme?: ThemePreference
}

function findActiveItem(items: PaletteItem[], index: number) {
  if (items.length === 0) return undefined
  const boundedIndex = Math.min(Math.max(index, 0), items.length - 1)
  return items[boundedIndex]
}

export function SearchOverlay({ open, onOpenChange, projectId }: SearchOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const baseId = useId()
  const listboxId = `${baseId}-listbox`
  const navigate = useNavigate()
  const { setPreference } = useTheme()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const items = useMemo<PaletteItem[]>(() => {
    const navigationItems: PaletteItem[] = WORKSPACE_PAGES.map((page) => ({
      id: `page-${page.segment}`,
      label: page.title,
      description: page.group === 'utility' ? 'Workspace link' : 'Workspace page',
      group: 'Navigate',
      keywords: `${page.title} ${page.description} ${page.segment}`,
      icon: page.icon,
      to: `/${page.segment}`,
    }))

    const activeProjectId = projectId ?? PREVIEW_PROJECT_ID
    const projectName = getProjectDisplayName(activeProjectId)
    const projectItems: PaletteItem[] = PROJECT_VIEWS.map((view) => ({
      id: `project-${view.segment}`,
      label: view.title,
      description: `${projectName} · project view`,
      group: 'Project',
      keywords: `project ${projectName} ${view.title} ${view.description} ${view.segment}`,
      icon: view.icon,
      to: getProjectPath(activeProjectId, view.segment),
    }))

    const appearanceItems: PaletteItem[] = [
      {
        id: 'theme-light',
        label: 'Use light theme',
        description: 'Appearance',
        group: 'Appearance',
        keywords: 'theme appearance light color mode',
        icon: Sun,
        theme: 'light',
      },
      {
        id: 'theme-dark',
        label: 'Use dark theme',
        description: 'Appearance',
        group: 'Appearance',
        keywords: 'theme appearance dark color mode',
        icon: Moon,
        theme: 'dark',
      },
      {
        id: 'theme-system',
        label: 'Match system theme',
        description: 'Appearance',
        group: 'Appearance',
        keywords: 'theme appearance system automatic color mode',
        icon: Monitor,
        theme: 'system',
      },
    ]

    const referenceItems: PaletteItem[] = [
      {
        id: 'design-preview',
        label: 'Design system preview',
        description: 'T03 reference',
        group: 'Reference',
        keywords: 'design system tokens components foundations preview',
        icon: Palette,
        to: '/design',
      },
    ]

    return [...navigationItems, ...projectItems, ...appearanceItems, ...referenceItems]
  }, [projectId])

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return items

    return items.filter((item) =>
      `${item.label} ${item.description} ${item.keywords}`.toLowerCase().includes(normalizedQuery),
    )
  }, [items, query])

  const activeItem = findActiveItem(filteredItems, activeIndex)
  const activeItemId = activeItem?.id

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) dialog.showModal()
      inputRef.current?.focus()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    if (!open || !activeItemId) return

    const activeOption = document.getElementById(`${baseId}-option-${activeItemId}`)
    if (activeOption && typeof activeOption.scrollIntoView === 'function') {
      activeOption.scrollIntoView({ block: 'nearest' })
    }
  }, [activeItemId, baseId, open])

  function resetPaletteState() {
    setQuery('')
    setActiveIndex(0)
  }

  function closePalette() {
    resetPaletteState()
    onOpenChange(false)
  }

  function handleDialogClose() {
    resetPaletteState()
    onOpenChange(false)
  }

  function selectItem(item: PaletteItem | undefined) {
    if (!item) return

    if (item.to) void navigate(item.to)
    if (item.theme) setPreference(item.theme)
    closePalette()
  }

  function handleInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (filteredItems.length > 0) {
        setActiveIndex((currentIndex) => (currentIndex + 1) % filteredItems.length)
      }
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (filteredItems.length > 0) {
        setActiveIndex(
          (currentIndex) => (currentIndex - 1 + filteredItems.length) % filteredItems.length,
        )
      }
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      selectItem(activeItem)
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      closePalette()
    }
  }

  function handleBackdropClick(event: ReactMouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return

    const rect = event.currentTarget.getBoundingClientRect()
    const clickedInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom

    if (!clickedInside) closePalette()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search and commands"
      onClose={handleDialogClose}
      onCancel={(event) => {
        event.preventDefault()
        closePalette()
      }}
      onClick={handleBackdropClick}
      className="fixed inset-x-3 top-[10vh] bottom-auto mx-auto w-auto max-w-xl overflow-hidden rounded-panel border border-border bg-surface p-0 text-ink shadow-drawer backdrop:bg-overlay motion-safe:animate-palette-in sm:inset-x-6"
    >
      {open ? (
        <div className="flex max-h-[min(32rem,calc(100dvh-5rem))] flex-col">
          <div className="flex items-center gap-3 border-b border-border px-4 focus-within:border-accent">
            <Search aria-hidden="true" className="size-5 shrink-0 text-muted" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label="Search pages and commands"
              aria-expanded={filteredItems.length > 0}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={activeItem ? `${baseId}-option-${activeItem.id}` : undefined}
              autoComplete="off"
              spellCheck={false}
              value={query}
              placeholder="Search pages, project views and commands…"
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={handleInputKeyDown}
              className="min-h-14 min-w-0 flex-1 bg-transparent py-3 text-body-lg text-ink placeholder:text-muted focus-visible:outline-none"
            />
            <button
              type="button"
              aria-label="Close search"
              onClick={closePalette}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-control text-muted transition-[color,background-color] duration-150 hover:bg-surface-subtle hover:text-ink motion-reduce:transition-none"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          {filteredItems.length > 0 ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="Search results"
              className="min-h-0 flex-1 overflow-y-auto p-2"
            >
              {filteredItems.map((item, index) => {
                const Icon = item.icon
                const isActive = activeItem?.id === item.id
                const previousItem = filteredItems[index - 1]
                const showGroupLabel = !previousItem || previousItem.group !== item.group

                return (
                  <li key={item.id} role="presentation">
                    {showGroupLabel ? (
                      <p
                        role="presentation"
                        className="px-2.5 pt-2 pb-1.5 text-caption font-semibold tracking-[0.12em] text-muted uppercase"
                      >
                        {item.group}
                      </p>
                    ) : null}
                    <div
                      id={`${baseId}-option-${item.id}`}
                      role="option"
                      aria-selected={isActive}
                      onMouseMove={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selectItem(item)}
                      className={cn(
                        'flex min-h-12 cursor-pointer items-center gap-3 rounded-control px-2.5 py-2',
                        isActive ? 'bg-accent-soft text-ink' : 'text-ink hover:bg-surface-subtle',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex size-8 shrink-0 items-center justify-center rounded-control',
                          isActive ? 'bg-surface text-accent' : 'bg-surface-subtle text-muted',
                        )}
                      >
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body font-medium">{item.label}</span>
                        <span className="block truncate text-caption text-muted">
                          {item.description}
                        </span>
                      </span>
                      {isActive ? (
                        <CornerDownLeft
                          aria-hidden="true"
                          className="size-4 shrink-0 text-accent"
                        />
                      ) : null}
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div role="status" className="px-6 py-10 text-center text-body text-muted">
              No pages or commands match “{query.trim()}”.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border bg-surface-subtle/60 px-4 py-2.5 text-caption text-muted">
            <span role="status" aria-live="polite" className="mr-auto font-medium text-ink">
              {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-surface px-1 py-0.5 font-sans">
                <ArrowUp aria-hidden="true" className="size-3" />
                <ArrowDown aria-hidden="true" className="size-3" />
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans">
                Enter
              </kbd>
              Open
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans">
                Esc
              </kbd>
              Close
            </span>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
