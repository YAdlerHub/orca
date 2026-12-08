import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import type { RingAskResult, RingStatusReport } from '../../../../shared/ring/ring-status-report'
import { HandoffControls } from './HandoffControls'
import { RingStatusPanel } from './RingStatusPanel'
import { BrowserTaskPanel } from './BrowserTaskPanel'
import { RoutePanel } from './RoutePanel'
import { WorkflowPanel } from './WorkflowPanel'

function withAsk(report: RingStatusReport, ask: RingAskResult): RingStatusReport {
  return {
    ...report,
    capabilities: ask.capabilities,
    sessions: ask.sessions,
    memory: ask.memory
  }
}

export default function RingPage(): JSX.Element {
  const t = useTranslate()
  const closeRingPage = useAppStore((state) => state.closeRingPage)
  const [report, setReport] = useState<RingStatusReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [ask, setAsk] = useState<RingAskResult | null>(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let cancelled = false
    void Promise.resolve(window.api.ring.status())
      .then((next) => {
        if (cancelled) {
          return
        }
        if (!next || !Array.isArray(next.nodes)) {
          setError('The ring is only available in the desktop app.')
          return
        }
        setReport(next)
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : 'Could not read the ring.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [revision])

  useEffect(() => {
    const text = query.trim()
    if (!text) {
      setAsk(null)
      return
    }
    let cancelled = false
    const timer = setTimeout(() => {
      void Promise.resolve(window.api.ring.ask(text))
        .then((next) => {
          if (!cancelled && next && Array.isArray(next.memory)) {
            setAsk(next)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setAsk(null)
          }
        })
    }, 200)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query])

  const shown = report && ask && query.trim() ? withAsk(report, ask) : report

  return (
    <div className="bg-background text-foreground flex h-full min-h-0 flex-col">
      <div className="border-border flex items-center justify-end border-b px-4 py-2">
        <button
          type="button"
          onClick={closeRingPage}
          className="text-muted-foreground hover:text-foreground text-xs"
        >
          {t('ring.status.close', 'Close')}
        </button>
      </div>
      {report ? (
        <HandoffControls
          capabilities={report.capabilities}
          handoffs={report.handoffs}
          onChanged={() => setRevision((current) => current + 1)}
        />
      ) : null}
      <RoutePanel query={query} />
      <WorkflowPanel onChanged={() => setRevision((current) => current + 1)} />
      <BrowserTaskPanel />
      <div className="scrollbar-sleek min-h-0 flex-1 overflow-auto">
        {error ? <p className="text-destructive px-4 py-3 text-sm">{error}</p> : null}
        {shown ? (
          <RingStatusPanel report={shown} query={query} onQueryChange={setQuery} />
        ) : error ? null : (
          <p className="text-muted-foreground px-4 py-3 text-sm">
            {t('ring.status.loading', 'Reading the ring…')}
          </p>
        )}
      </div>
    </div>
  )
}
