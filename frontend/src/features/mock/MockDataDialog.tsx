import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/Button'
import { Dialog } from '@/components/Dialog'
import { Skeleton } from '@/components/Skeleton'
import { useSession } from '@/features/session/useSession'
import { useToast } from '@/hooks/useToast'
import { EFFECTIVE_ROLE_LABELS } from '@/lib/access'
import { cn } from '@/lib/cn'
import { queryKeys } from '@/lib/queryKeys'
import type { MockControlsService, MockIdentity } from '@/types/services'

interface MockDataDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mock: MockControlsService
}

interface IdentityGroup {
  workspaceId: string
  workspaceName: string
  identities: MockIdentity[]
}

function groupIdentities(identities: MockIdentity[]): IdentityGroup[] {
  const groups = new Map<string, IdentityGroup>()

  for (const identity of identities) {
    const existing = groups.get(identity.workspaceId)
    if (existing) {
      existing.identities.push(identity)
    } else {
      groups.set(identity.workspaceId, {
        workspaceId: identity.workspaceId,
        workspaceName: identity.workspaceName,
        identities: [identity],
      })
    }
  }

  return [...groups.values()]
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

export function MockDataDialog({ open, onOpenChange, mock }: MockDataDialogProps) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const sessionQuery = useSession()
  const [confirmReset, setConfirmReset] = useState(false)

  const identitiesQuery = useQuery({
    queryKey: queryKeys.mockIdentities(),
    queryFn: ({ signal }) => mock.listIdentities({ signal }),
    enabled: open,
  })

  const switchMutation = useMutation({
    mutationFn: (membershipId: string) => mock.switchIdentity(membershipId),
    onSuccess: (session) => {
      queryClient.setQueryData(queryKeys.session(), session)
      queryClient.removeQueries({ queryKey: ['workspace'] })
      setConfirmReset(false)
      toast({
        title: 'Mock identity switched',
        description: `${session.user.name} · ${EFFECTIVE_ROLE_LABELS[session.effectiveRole]} in ${session.workspace.name}`,
        tone: 'success',
      })
      onOpenChange(false)
    },
  })

  const resetMutation = useMutation({
    mutationFn: () => mock.resetData(),
    onSuccess: (session) => {
      queryClient.setQueryData(queryKeys.session(), session)
      queryClient.removeQueries({ queryKey: ['workspace'] })
      setConfirmReset(false)
      toast({
        title: 'Mock data reset',
        description:
          'Original workspaces, projects, tasks and the default owner session were restored.',
        tone: 'success',
      })
      onOpenChange(false)
    },
  })

  const activeMembershipId = sessionQuery.data?.membership.id
  const groups = groupIdentities(identitiesQuery.data ?? [])
  const actionsDisabled = switchMutation.isPending || resetMutation.isPending

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setConfirmReset(false)
      switchMutation.reset()
      resetMutation.reset()
    }
    onOpenChange(nextOpen)
  }

  function handleSwitch(identity: MockIdentity) {
    if (identity.membershipId === activeMembershipId || actionsDisabled) return
    switchMutation.mutate(identity.membershipId)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Mock data controls"
      description="Phase A runs entirely on local demo data. No server requests are made."
      footer={
        <Button
          variant="secondary"
          disabled={switchMutation.isPending || resetMutation.isPending}
          onClick={() => handleOpenChange(false)}
        >
          Close
        </Button>
      }
    >
      <div className="space-y-5">
        <p className="rounded-control border border-border bg-canvas px-3 py-2.5 text-label text-muted">
          Changes are saved in this browser and survive a refresh. Use a mock identity to preview
          each role, or reset to restore the original fixtures.
        </p>

        {switchMutation.isError ? (
          <p
            role="alert"
            className="rounded-control border border-danger/30 bg-danger-soft px-3 py-2.5 text-label text-danger"
          >
            {getErrorMessage(switchMutation.error, 'Could not switch the mock identity.')}
          </p>
        ) : null}

        <section aria-labelledby="mock-identities-heading" className="space-y-3">
          <div className="space-y-1">
            <h3 id="mock-identities-heading" className="text-label font-semibold text-ink">
              Switch mock identity
            </h3>
            <p className="text-caption text-muted">
              Preview owner, admin, project manager, member and viewer roles in both demo
              workspaces.
            </p>
          </div>

          {identitiesQuery.isPending ? (
            <div className="space-y-2" aria-label="Loading mock identities">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          ) : identitiesQuery.isError ? (
            <div className="space-y-2">
              <p
                role="alert"
                className="rounded-control border border-danger/30 bg-danger-soft px-3 py-2.5 text-label text-danger"
              >
                {getErrorMessage(identitiesQuery.error, 'Could not load mock identities.')}
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  void identitiesQuery.refetch()
                }}
              >
                Try again
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {groups.map((group) => (
                <fieldset key={group.workspaceId} className="min-w-0 space-y-2">
                  <legend className="px-0.5 text-label font-semibold text-ink">
                    {group.workspaceName}
                  </legend>
                  <ul className="min-w-0 space-y-1.5">
                    {group.identities.map((identity) => {
                      const isActive = identity.membershipId === activeMembershipId
                      const isSwitching =
                        switchMutation.isPending &&
                        switchMutation.variables === identity.membershipId
                      const roleLabel = EFFECTIVE_ROLE_LABELS[identity.effectiveRole]

                      return (
                        <li key={identity.membershipId} className="min-w-0">
                          <button
                            type="button"
                            aria-pressed={isActive}
                            disabled={actionsDisabled || isActive}
                            onClick={() => handleSwitch(identity)}
                            className={cn(
                              'flex min-h-14 w-full min-w-0 items-center justify-between gap-3 rounded-control border px-3 py-2 text-left transition-[color,background-color,border-color] duration-150 motion-reduce:transition-none',
                              isActive
                                ? 'border-accent bg-accent-soft'
                                : 'border-border bg-surface hover:border-control hover:bg-surface-subtle',
                              'disabled:cursor-default disabled:opacity-80',
                            )}
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-body font-medium text-ink">
                                {identity.userName}
                              </span>
                              <span className="block truncate text-caption text-muted">
                                {roleLabel} · {identity.userEmail}
                              </span>
                            </span>
                            {isActive ? (
                              <span className="flex shrink-0 items-center gap-1 text-caption font-semibold text-accent">
                                <Check aria-hidden="true" className="size-4" />
                                Current
                              </span>
                            ) : isSwitching ? (
                              <LoaderCircle
                                aria-hidden="true"
                                className="size-4 shrink-0 animate-spin text-muted motion-reduce:animate-none"
                              />
                            ) : null}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </fieldset>
              ))}
            </div>
          )}

          <p aria-live="polite" className="sr-only">
            {switchMutation.isPending ? 'Switching mock identity' : ''}
          </p>
        </section>

        {resetMutation.isError ? (
          <p
            role="alert"
            className="rounded-control border border-danger/30 bg-danger-soft px-3 py-2.5 text-label text-danger"
          >
            {getErrorMessage(resetMutation.error, 'Could not reset mock data.')}
          </p>
        ) : null}

        <section
          aria-labelledby="mock-reset-heading"
          className="space-y-3 rounded-panel border border-border bg-canvas p-4"
        >
          <div className="space-y-1">
            <h3 id="mock-reset-heading" className="text-label font-semibold text-ink">
              Reset demo data
            </h3>
            <p className="text-label text-muted">
              Restores both workspaces, all fixture records and the default owner session.
            </p>
          </div>

          {confirmReset ? (
            <div className="space-y-3">
              <p role="alert" className="text-label font-medium text-danger">
                Reset all local mock changes? This cannot be undone.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  isLoading={resetMutation.isPending}
                  disabled={switchMutation.isPending}
                  onClick={() => resetMutation.mutate()}
                >
                  Confirm reset
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={resetMutation.isPending}
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={switchMutation.isPending}
              onClick={() => setConfirmReset(true)}
            >
              Reset demo data
            </Button>
          )}
        </section>
      </div>
    </Dialog>
  )
}
