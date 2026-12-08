import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import type { DesktopCostEntry } from '../../../../shared/ring/route-desktop'

export function RoutePanel({ query }: { query: string }): JSX.Element {
  const t = useTranslate()
  const [choice, setChoice] = useState<string | null>(null)
  const [costs, setCosts] = useState<DesktopCostEntry[]>([])
  const [match, setMatch] = useState('')
  const [capabilityId, setCapabilityId] = useState('')
  const [amount, setAmount] = useState('')
  const [unit, setUnit] = useState('usd')
  const [error, setError] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let cancelled = false
    void Promise.resolve(window.api.ring.routeShow())
      .then((next) => {
        if (cancelled) {
          return
        }
        setCosts(next.costs)
        setError(null)
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : t('ring.status.route.unreadable', 'Could not read routes.')
          )
        }
      })
    return () => {
      cancelled = true
    }
  }, [revision, t])

  useEffect(() => {
    const text = query.trim()
    if (!text) {
      setChoice(null)
      return
    }
    let cancelled = false
    void Promise.resolve(window.api.ring.routeChoose(text))
      .then((next) => {
        if (!cancelled) {
          setChoice(next.capabilityId)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setChoice(null)
        }
      })
    return () => {
      cancelled = true
    }
  }, [query])

  return (
    <section className="border-border border-b px-4 py-3">
      <h2 className="mb-2 text-sm font-medium">{t('ring.status.route.title', 'Route')}</h2>
      <p className="text-muted-foreground mb-2 text-xs">
        {choice
          ? `${t('ring.status.route.default', 'Default')} ${choice}`
          : t('ring.status.route.none', 'No default for this query.')}
      </p>
      {error ? <p className="text-destructive mb-2 text-sm">{error}</p> : null}
      <div className="flex flex-col gap-2">
        <input
          aria-label={t('ring.status.route.match', 'Query')}
          value={match}
          onChange={(event) => setMatch(event.target.value)}
          placeholder={t('ring.status.route.match', 'Query')}
          className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
        />
        <input
          aria-label={t('ring.status.route.capability', 'Capability')}
          value={capabilityId}
          onChange={(event) => setCapabilityId(event.target.value)}
          placeholder={t('ring.status.route.capability', 'Capability')}
          className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
        />
        <button
          type="button"
          onClick={() => {
            void Promise.resolve(window.api.ring.routeSet({ match, capabilityId }))
              .then(() => setRevision((current) => current + 1))
              .catch((cause: unknown) => {
                setError(cause instanceof Error ? cause.message : String(cause))
              })
          }}
          className="border-border w-fit rounded-md border px-3 py-1.5 text-sm"
        >
          {t('ring.status.route.save', 'Save default')}
        </button>
        <div className="flex gap-2">
          <input
            aria-label={t('ring.status.route.amount', 'Amount')}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="border-input bg-background w-24 rounded-md border px-2 py-1.5 text-sm"
          />
          <input
            aria-label={t('ring.status.route.unit', 'Unit')}
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            className="border-input bg-background w-24 rounded-md border px-2 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              void Promise.resolve(window.api.ring.routeCost({ capabilityId, amount, unit }))
                .then(() => setRevision((current) => current + 1))
                .catch((cause: unknown) => {
                  setError(cause instanceof Error ? cause.message : String(cause))
                })
            }}
            className="bg-primary text-primary-foreground rounded-md px-3 py-1.5 text-sm"
          >
            {t('ring.status.route.record', 'Record cost')}
          </button>
        </div>
        {costs.length === 0 ? (
          <p className="text-muted-foreground text-xs">
            {t('ring.status.route.noCosts', 'No costs recorded.')}
          </p>
        ) : (
          <ul className="text-muted-foreground text-xs">
            {costs.map((entry) => (
              <li key={entry.id}>
                {entry.capabilityId} {entry.amount} {entry.unit}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
