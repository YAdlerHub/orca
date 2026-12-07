import { useState, type JSX, type ReactNode } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { filterRingStatus, type RingStatusReport } from '../../../../shared/ring/ring-status-report'

function Section({ title, children }: { title: string; children: ReactNode }): JSX.Element {
  return (
    <section className="flex flex-col gap-1">
      <h2 className="text-2xs font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </h2>
      <div className="bg-card border-border rounded-md border">{children}</div>
    </section>
  )
}

function Row({ primary, secondary }: { primary: string; secondary: string }): JSX.Element {
  return (
    <div className="border-border flex items-baseline justify-between gap-3 border-b px-3 py-2 last:border-b-0">
      <span className="font-mono text-xs">{primary}</span>
      <span className="text-muted-foreground text-right text-xs">{secondary}</span>
    </div>
  )
}

function Empty({ label }: { label: string }): JSX.Element {
  return <p className="text-muted-foreground px-3 py-2 text-xs">{label}</p>
}

export function RingStatusPanel({
  report,
  query,
  onQueryChange
}: {
  report: RingStatusReport
  query?: string
  onQueryChange?: (query: string) => void
}): JSX.Element {
  const t = useTranslate()
  const [localQuery, setLocalQuery] = useState('')
  const controlled = onQueryChange !== undefined
  const value = controlled ? (query ?? '') : localQuery
  // A page that owns the query already applied the store search. The fixture filters locally.
  const shown = controlled ? report : filterRingStatus(report, value)
  return (
    <div
      className="bg-background text-foreground flex flex-col gap-4 p-4"
      data-testid="ring-status"
    >
      <h1 className="text-sm font-semibold">{t('ring.status.title', 'Ring')}</h1>
      <label className="flex flex-col gap-1">
        <span className="text-2xs text-muted-foreground font-semibold tracking-wider uppercase">
          {t('ring.status.ask', 'Ask')}
        </span>
        <input
          value={value}
          onChange={(event) => {
            const next = event.target.value
            if (onQueryChange) {
              onQueryChange(next)
            } else {
              setLocalQuery(next)
            }
          }}
          placeholder={t('ring.status.askPlaceholder', 'Capabilities and notes')}
          aria-label={t('ring.status.ask', 'Ask')}
          className="border-border bg-background rounded-md border px-2 py-1 text-sm"
        />
      </label>
      <Section title={t('ring.status.nodes', 'Nodes')}>
        {shown.nodes.length === 0 ? (
          <Empty label={t('ring.status.noNodes', 'No nodes.')} />
        ) : (
          shown.nodes.map((node) => (
            <Row
              key={node.id}
              primary={node.label}
              secondary={`${node.health} · ${node.kind}${node.endpoint ? ` · ${node.endpoint}` : ''}`}
            />
          ))
        )}
      </Section>
      <Section title={t('ring.status.capabilities', 'Capabilities')}>
        {shown.capabilities.length === 0 ? (
          <Empty label={t('ring.status.noCapabilities', 'No capabilities.')} />
        ) : (
          shown.capabilities.map((capability) => (
            <Row
              key={capability.id}
              primary={capability.title}
              secondary={`${capability.id} · ${capability.available ? 'available' : 'unavailable'}`}
            />
          ))
        )}
      </Section>
      <Section title={t('ring.status.sessions', 'Session notes')}>
        {shown.sessions.length === 0 ? (
          <Empty label={t('ring.status.noSessions', 'No session notes.')} />
        ) : (
          shown.sessions.map((entry) => (
            <Row key={entry.id} primary={entry.title} secondary={entry.snippet} />
          ))
        )}
      </Section>
      <Section title={t('ring.status.memory', 'Memory')}>
        {shown.memory.length === 0 ? (
          <Empty label={t('ring.status.noMemory', 'No notes.')} />
        ) : (
          shown.memory.map((entry) => (
            <Row
              key={entry.id}
              primary={entry.title}
              secondary={`${entry.namespace} · ${entry.snippet}`}
            />
          ))
        )}
      </Section>
      <Section title={t('ring.status.handoffs', 'Handoffs')}>
        {shown.handoffs.length === 0 ? (
          <Empty label={t('ring.status.noHandoffs', 'No handoffs.')} />
        ) : (
          shown.handoffs.map((packet) => (
            <Row
              key={packet.id}
              primary={packet.task}
              secondary={`${packet.state} · ${packet.capabilityId}${packet.exitCode === null ? '' : ` · exit ${packet.exitCode}`}`}
            />
          ))
        )}
      </Section>
    </div>
  )
}
