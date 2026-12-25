import { useCallback, useEffect, useMemo, useState, type FocusEvent, type ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { Button } from './Button'
import { ToastContext, type ToastOptions, type ToastTone } from './toast-context'
import { cn } from '@/lib/cn'

interface ToastRecord extends ToastOptions {
  id: string
  tone: ToastTone
  duration: number
}

interface ToastItemProps {
  toast: ToastRecord
  onDismiss: (id: string) => void
}

const MAX_TOASTS = 3
const DEFAULT_DURATION = 6000
let nextToastId = 0

const toneConfig = {
  info: { Icon: Info, iconClassName: 'text-accent' },
  success: { Icon: CircleCheck, iconClassName: 'text-success' },
  warning: { Icon: TriangleAlert, iconClassName: 'text-warning' },
  danger: { Icon: CircleAlert, iconClassName: 'text-danger' },
} as const

function createToastId() {
  nextToastId += 1
  return `toast-${nextToastId}`
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const { id, title, description, tone, duration } = toast
  const { Icon, iconClassName } = toneConfig[tone]
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || duration <= 0) return

    const timer = window.setTimeout(() => onDismiss(id), duration)
    return () => window.clearTimeout(timer)
  }, [duration, id, onDismiss, paused])

  function handleBlurCapture(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setPaused(false)
    }
  }

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      aria-atomic="true"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={handleBlurCapture}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-panel border border-border bg-surface p-4 shadow-popover motion-safe:animate-toast-in"
    >
      <Icon aria-hidden="true" className={cn('mt-0.5 size-[18px] shrink-0', iconClassName)} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-body font-medium text-ink">{title}</p>
        {description ? <p className="text-label text-muted">{description}</p> : null}
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(id)}
        className="-mt-2 -mr-2"
      >
        <X aria-hidden="true" className="size-[18px]" />
      </Button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const toast = useCallback((options: ToastOptions) => {
    const record: ToastRecord = {
      ...options,
      id: createToastId(),
      tone: options.tone ?? 'info',
      duration: options.duration ?? DEFAULT_DURATION,
    }

    setToasts((current) => [...current, record].slice(-MAX_TOASTS))
  }, [])

  const contextValue = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <section
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-end gap-2 p-4 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[min(24rem,calc(100vw-2rem))]"
      >
        {toasts.map((item) => (
          <ToastItem key={item.id} toast={item} onDismiss={dismissToast} />
        ))}
      </section>
    </ToastContext.Provider>
  )
}
