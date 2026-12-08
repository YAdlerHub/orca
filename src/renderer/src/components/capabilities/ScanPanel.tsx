import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'

const TOOLS = ['gitleaks', 'semgrep', 'nuclei', 'amass', 'prowler'] as const

export default function ScanPanel(): JSX.Element {
  const t = useTranslate()
  const [targets, setTargets] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [tool, setTool] = useState<(typeof TOOLS)[number]>('gitleaks')
  const [workspace, setWorkspace] = useState('')
  const [target, setTarget] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let cancelled = false
    void Promise.resolve(window.api.ring.scanAllowlist())
      .then((list) => {
        if (cancelled) {
          return
        }
        setTargets(list.targets)
        setError(null)
      })
      .catch((cause: unknown) => {
        if (cancelled) {
          return
        }
        setError(
          cause instanceof Error
            ? cause.message
            : t('capabilities.page.scan.unreadable', 'Could not read the scan allowlist.')
        )
      })
    return () => {
      cancelled = true
    }
  }, [revision, t])

  return (
    <section className="border-border mb-4 rounded-md border px-3 py-3">
      <h2 className="mb-2 text-sm font-medium">{t('capabilities.page.scan.title', 'Scans')}</h2>
      <p className="text-muted-foreground mb-2 text-xs">
        {targets.length === 0
          ? t('capabilities.page.scan.empty', 'No allowlisted targets.')
          : targets.join(', ')}
      </p>
      {error ? <p className="text-destructive mb-2 text-sm">{error}</p> : null}
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground w-24">
            {t('capabilities.page.scan.tool', 'Scan tool')}
          </span>
          <select
            aria-label={t('capabilities.page.scan.tool', 'Scan tool')}
            value={tool}
            onChange={(event) => {
              const next = TOOLS.find((name) => name === event.target.value)
              if (next) {
                setTool(next)
              }
            }}
            className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
          >
            {TOOLS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground w-24">
            {t('capabilities.page.scan.workspace', 'Workspace')}
          </span>
          <input
            aria-label={t('capabilities.page.scan.workspace', 'Workspace')}
            value={workspace}
            onChange={(event) => setWorkspace(event.target.value)}
            className="border-input bg-background min-w-0 flex-1 rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground w-24">
            {t('capabilities.page.scan.target', 'Target')}
          </span>
          <input
            aria-label={t('capabilities.page.scan.target', 'Target')}
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            className="border-input bg-background min-w-0 flex-1 rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={confirm}
            onChange={(event) => setConfirm(event.target.checked)}
          />
          {t('capabilities.page.scan.confirm', 'I confirm this scan')}
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              void Promise.resolve(window.api.ring.scanAllow(target))
                .then(() => setRevision((current) => current + 1))
                .catch((cause: unknown) => {
                  setError(cause instanceof Error ? cause.message : String(cause))
                })
            }}
            className="border-border rounded-md border px-3 py-1.5 text-sm"
          >
            {t('capabilities.page.scan.allow', 'Allow target')}
          </button>
          <button
            type="button"
            onClick={() => {
              void Promise.resolve(
                window.api.ring.scanRun({ tool, workspace, target, confirm })
              ).then((next) => {
                setResult(next.message)
                setError(null)
              })
            }}
            className="bg-primary text-primary-foreground rounded-md px-3 py-1.5 text-sm"
          >
            {t('capabilities.page.scan.run', 'Run scan')}
          </button>
        </div>
        {result ? (
          <pre className="text-muted-foreground text-xs whitespace-pre-wrap">{result}</pre>
        ) : null}
      </div>
    </section>
  )
}
