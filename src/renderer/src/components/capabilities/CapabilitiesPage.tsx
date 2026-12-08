import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import type { RingStatusReport } from '../../../../shared/ring/ring-status-report'
import { queueHandoffCapability } from '../ring/handoff-target'
import ScanPanel from './ScanPanel'

function kindLabel(kind: string, t: (key: string, fallback: string) => string): string {
  switch (kind) {
    case 'agent':
      return t('capabilities.page.kind.agent', 'CLI')
    case 'tool':
      return t('capabilities.page.kind.tool', 'Tool')
    case 'script':
      return t('capabilities.page.kind.script', 'Script')
    case 'integration':
      return t('capabilities.page.kind.integration', 'Integration')
    case 'subscription':
      return t('capabilities.page.kind.subscription', 'Subscription')
    case 'skill':
      return t('capabilities.page.kind.skill', 'Skill')
    default:
      return kind
  }
}

function matches(query: string, id: string, title: string, kind: string): boolean {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0)
  if (tokens.length === 0) {
    return true
  }
  const haystack = `${id} ${title} ${kind}`.toLowerCase()
  return tokens.every((token) => haystack.includes(token))
}

export default function CapabilitiesPage(): JSX.Element {
  const t = useTranslate()
  const closeCapabilitiesPage = useAppStore((state) => state.closeCapabilitiesPage)
  const openRingPage = useAppStore((state) => state.openRingPage)
  const [report, setReport] = useState<RingStatusReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let cancelled = false
    void Promise.resolve(window.api.ring.registry())
      .then((next) => {
        if (cancelled) {
          return
        }
        if (!next || !Array.isArray(next.capabilities)) {
          setError(
            t(
              'capabilities.page.desktopOnly',
              'Capabilities are only available in the desktop app.'
            )
          )
          return
        }
        setReport(next)
        setError(null)
      })
      .catch((cause: unknown) => {
        if (cancelled) {
          return
        }
        setError(
          cause instanceof Error
            ? cause.message
            : t('capabilities.page.unreadable', 'Could not read the capability registry.')
        )
      })
    return () => {
      cancelled = true
    }
  }, [revision, t])

  const nodes = new Map((report?.nodes ?? []).map((node) => [node.id, node.label]))
  const shown = (report?.capabilities ?? []).filter(
    (capability) =>
      capability.kind !== 'machine' &&
      matches(query, capability.id, capability.title, capability.kind)
  )
  const groups = new Map<string, typeof shown>()
  for (const capability of shown) {
    const rows = groups.get(capability.nodeId) ?? []
    rows.push(capability)
    groups.set(capability.nodeId, rows)
  }

  return (
    <div className="bg-background text-foreground flex h-full min-h-0 flex-col">
      <div className="border-border flex items-center justify-between gap-3 border-b px-4 py-2">
        <h1 className="text-sm font-medium">{t('capabilities.page.title', 'Capabilities')}</h1>
        <button
          type="button"
          onClick={closeCapabilitiesPage}
          className="text-muted-foreground hover:text-foreground text-xs"
        >
          {t('capabilities.page.close', 'Close')}
        </button>
      </div>
      <div className="border-border flex items-center gap-2 border-b px-4 py-3">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('capabilities.page.search', 'Search tools and agents')}
          aria-label={t('capabilities.page.search', 'Search tools and agents')}
          className="border-input bg-background min-w-0 flex-1 rounded-md border px-2 py-1.5 text-sm"
        />
        <button
          type="button"
          onClick={() => setRevision((current) => current + 1)}
          className="bg-primary text-primary-foreground rounded-md px-3 py-1.5 text-sm"
        >
          {t('capabilities.page.refresh', 'Refresh')}
        </button>
      </div>
      <div className="scrollbar-sleek min-h-0 flex-1 overflow-auto px-4 py-3">
        <ScanPanel />
        {error ? <p className="text-destructive text-sm">{error}</p> : null}
        {report && shown.length === 0 && !error ? (
          <p className="text-muted-foreground text-sm">
            {t('capabilities.page.empty', 'Nothing in the registry matches.')}
          </p>
        ) : null}
        {[...groups.entries()].map(([nodeId, rows]) => (
          <section key={nodeId} className="mb-4">
            <h2 className="text-muted-foreground mb-2 text-xs">{nodes.get(nodeId) ?? nodeId}</h2>
            <ul className="flex flex-col gap-2">
              {rows.map((capability) => (
                <li
                  key={capability.id}
                  className="border-border flex items-center gap-3 rounded-md border px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{capability.title}</p>
                    <p className="text-muted-foreground text-xs">
                      {kindLabel(capability.kind, t)} · {capability.id} ·{' '}
                      {capability.available
                        ? t('capabilities.page.available', 'available')
                        : t('capabilities.page.unavailable', 'unavailable')}
                    </p>
                  </div>
                  {capability.kind === 'agent' && capability.available ? (
                    <button
                      type="button"
                      onClick={() => {
                        queueHandoffCapability(capability.id)
                        openRingPage()
                      }}
                      className="text-xs underline"
                    >
                      {t('capabilities.page.handoff', 'Hand off')}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
