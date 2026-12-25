import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/Button'
import { Dialog } from '@/components/Dialog'
import type { ToastTone } from '@/components/toast-context'
import { useToast } from '@/hooks/useToast'
import {
  ButtonsSection,
  CardsSection,
  FeedbackSection,
  FormControlsSection,
  StatusSection,
} from './ComponentSections'
import { ColorsSection, ShapeMotionSection, TypographySection } from './FoundationSections'

type PreviewTheme = 'light' | 'dark'

const sampleToasts: Record<ToastTone, { title: string; description: string }> = {
  info: { title: 'Heads up', description: 'This is an informational toast.' },
  success: { title: 'Changes saved', description: 'Your project settings were updated.' },
  warning: { title: 'Review due soon', description: 'Two tasks need attention this week.' },
  danger: { title: 'Could not save changes', description: 'Check your connection and try again.' },
}

function getInitialTheme(): PreviewTheme {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  return 'light'
}

export function DesignSystemPreview() {
  const [theme, setTheme] = useState<PreviewTheme>(getInitialTheme)
  const [dialogOpen, setDialogOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    document.documentElement.dataset.theme = theme

    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])

  function showSampleToast(tone: ToastTone) {
    const sample = sampleToasts[tone]
    toast({ tone, ...sample })
  }

  function handleConfirm() {
    setDialogOpen(false)
    toast({
      tone: 'success',
      title: 'Dialog confirmed',
      description: 'The action completed and focus returns to the trigger.',
    })
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-title-sm font-semibold tracking-tight text-ink">
              Task<span className="text-accent">Nexus</span>
            </span>
            <span className="text-label text-muted">Design foundation · T03</span>
          </div>

          <div role="group" aria-label="Preview theme" className="flex items-center gap-2">
            <Button
              variant={theme === 'light' ? 'primary' : 'secondary'}
              size="sm"
              aria-pressed={theme === 'light'}
              onClick={() => setTheme('light')}
            >
              <Sun aria-hidden="true" className="size-[18px]" />
              Light
            </Button>
            <Button
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              size="sm"
              aria-pressed={theme === 'dark'}
              onClick={() => setTheme('dark')}
            >
              <Moon aria-hidden="true" className="size-[18px]" />
              Dark
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        <section aria-labelledby="preview-title" className="max-w-3xl space-y-3">
          <p className="text-label font-medium tracking-wider text-accent uppercase">
            Brand direction
          </p>
          <h1 id="preview-title" className="text-title-lg font-semibold text-ink">
            TaskNexus design foundation
          </h1>
          <p className="text-body-lg text-muted">
            A calm control center for team execution. A quiet neutral canvas, one confident cobalt
            accent and clear semantic status colors keep attention on decisions, progress and
            capacity.
          </p>
          <p className="text-caption text-muted">
            This preview is the T03 design-system checkpoint. Use the theme controls to inspect
            light and dark tokens; interactive controls below demonstrate the shared primitives.
          </p>
        </section>

        <ColorsSection />
        <TypographySection />
        <ShapeMotionSection />
        <ButtonsSection onOpenDialog={() => setDialogOpen(true)} onShowToast={showSampleToast} />
        <FormControlsSection />
        <StatusSection />
        <CardsSection />
        <FeedbackSection />
      </main>

      <footer className="border-t border-border px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-caption text-muted">
          <span>TaskNexus design foundation · T03</span>
          <span>
            System font, two-tone text wordmark and native UI — no media assets required at this
            stage.
          </span>
        </div>
      </footer>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Confirm workspace change"
        description="This sample dialog demonstrates focus management, Escape dismissal and backdrop closing."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirm}>Confirm action</Button>
          </>
        }
      >
        <p>
          Dialogs use the native dialog element. Focus is trapped inside while open and returns to
          the trigger when closed.
        </p>
      </Dialog>
    </div>
  )
}
