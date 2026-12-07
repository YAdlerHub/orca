import type { ReactNode, JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import type { RingStatusReport } from '../../../../shared/ring/ring-status-report'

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

export function RingStatusPanel({ report }: { report: RingStatusReport }): JSX.Element {
  const t = useTranslate()
  return (
    <div
      className="bg-background text-foreground flex flex-col gap-4 p-4"
      data-testid="ring-status"
    >
      <h1 className="text-sm font-semibold">{t('ring.status.title', 'Ring')}</h1>
      <Section title={t('ring.status.nodes', 'Nodes')}>
        {report.nodes.length === 0 ? (
          <Empty label={t('ring.status.noNodes', 'No nodes.')} />
        ) : (
          report.nodes.map((node) => (
            <Row
              key={node.id}
              primary={node.label}
              secondary={`${node.health} · ${node.kind}${node.endpoint ? ` · ${node.endpoint}` : ''}`}
            />
          ))
        )}
      </Section>
      <Section title={t('ring.status.capabilities', 'Capabilities')}>
        {report.capabilities.length === 0 ? (
          <Empty label={t('ring.status.noCapabilities', 'No capabilities.')} />
        ) : (
          report.capabilities.map((capability) => (
            <Row
              key={capability.id}
              primary={capability.title}
              secondary={`${capability.id} · ${capability.available ? 'available' : 'unavailable'}`}
            />
          ))
        )}
      </Section>
      <Section title={t('ring.status.sessions', 'Session notes')}>
        {report.sessions.length === 0 ? (
          <Empty label={t('ring.status.noSessions', 'No session notes.')} />
        ) : (
          report.sessions.map((entry) => (
            <Row key={entry.id} primary={entry.title} secondary={entry.snippet} />
          ))
        )}
      </Section>
      <Section title={t('ring.status.memory', 'Memory')}>
        {report.memory.length === 0 ? (
          <Empty label={t('ring.status.noMemory', 'No notes.')} />
        ) : (
          report.memory.map((entry) => (
            <Row
              key={entry.id}
              primary={entry.title}
              secondary={`${entry.namespace} · ${entry.snippet}`}
            />
          ))
        )}
      </Section>
      <Section title={t('ring.status.handoffs', 'Handoffs')}>
        {report.handoffs.length === 0 ? (
          <Empty label={t('ring.status.noHandoffs', 'No handoffs.')} />
        ) : (
          report.handoffs.map((packet) => (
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
