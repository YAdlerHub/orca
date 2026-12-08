import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import type {
  RingStatusCapability,
  RingStatusHandoff
} from '../../../../shared/ring/ring-status-report'
import { clearQueuedHandoffCapability, peekQueuedHandoffCapability } from './handoff-target'

export function HandoffControls(props: {
  capabilities: readonly RingStatusCapability[]
  handoffs: readonly RingStatusHandoff[]
  onChanged: () => void
}): JSX.Element {
  const t = useTranslate()
  const agents = props.capabilities.filter(
    (capability) => capability.kind === 'agent' && capability.available
  )
  const [capabilityId, setCapabilityId] = useState(
    () => peekQueuedHandoffCapability() ?? agents[0]?.id ?? ''
  )
  useEffect(() => {
    clearQueuedHandoffCapability()
  }, [])
  const [task, setTask] = useState('')
  const [error, setError] = useState<string | null>(null)
  const selected = agents.some((agent) => agent.id === capabilityId)
    ? capabilityId
    : (agents[0]?.id ?? '')

  const propose = (): void => {
    const nextTask = task.trim()
    if (!selected || !nextTask) {
      return
    }
    void window.api.ring
      .proposeHandoff({ capabilityId: selected, task: nextTask })
      .then(() => {
        setTask('')
        setError(null)
        props.onChanged()
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : t('ring.status.handoffFailed', 'Could not update the handoff.')
        )
      })
  }

  const act = (id: string, approve: boolean): void => {
    const request = approve ? window.api.ring.approveHandoff(id) : window.api.ring.rejectHandoff(id)
    void request
      .then(() => {
        setError(null)
        props.onChanged()
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : t('ring.status.handoffFailed', 'Could not update the handoff.')
        )
      })
  }

  return (
    <div className="border-border flex flex-col gap-2 border-b px-4 py-3">
      <label className="flex flex-col gap-1 text-xs">
        {t('ring.status.capability', 'Capability')}
        <select
          value={selected}
          onChange={(event) => setCapabilityId(event.target.value)}
          className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
        >
          {agents.length === 0 ? (
            <option value="">{t('ring.status.noAgent', 'No agent available')}</option>
          ) : (
            agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.title}
              </option>
            ))
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs">
        {t('ring.status.task', 'Task')}
        <input
          value={task}
          onChange={(event) => setTask(event.target.value)}
          aria-label={t('ring.status.task', 'Task')}
          className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
        />
      </label>
      <button
        type="button"
        onClick={propose}
        className="bg-primary text-primary-foreground w-fit rounded-md px-3 py-1.5 text-sm"
      >
        {t('ring.status.propose', 'Propose handoff')}
      </button>
      {error ? <p className="text-destructive text-xs">{error}</p> : null}
      {props.handoffs
        .filter((packet) => packet.state === 'proposed')
        .map((packet) => (
          <div key={packet.id} className="flex items-center gap-2 text-sm">
            <span className="flex-1">{packet.task}</span>
            <button
              type="button"
              onClick={() => act(packet.id, true)}
              className="text-xs underline"
            >
              {t('ring.status.approve', 'Approve')}
            </button>
            <button
              type="button"
              onClick={() => act(packet.id, false)}
              className="text-xs underline"
            >
              {t('ring.status.reject', 'Reject')}
            </button>
          </div>
        ))}
    </div>
  )
}
