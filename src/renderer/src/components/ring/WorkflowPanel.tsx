import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import type { DesktopWorkflowRun } from '../../../../shared/ring/workflow-desktop'

export function WorkflowPanel({ onChanged }: { onChanged?: () => void }): JSX.Element {
  const t = useTranslate()
  const [file, setFile] = useState('')
  const [runs, setRuns] = useState<DesktopWorkflowRun[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let cancelled = false
    void Promise.resolve(window.api.ring.workflowList())
      .then((list) => {
        if (cancelled) {
          return
        }
        setRuns(list.runs)
        setMessage(null)
      })
      .catch((cause: unknown) => {
        if (cancelled) {
          return
        }
        setMessage(
          cause instanceof Error
            ? cause.message
            : t('ring.status.workflow.unreadable', 'Could not read workflow runs.')
        )
      })
    return () => {
      cancelled = true
    }
  }, [revision, t])

  return (
    <section className="border-border border-b px-4 py-3">
      <h2 className="mb-2 text-sm font-medium">{t('ring.status.workflow.title', 'Workflows')}</h2>
      <div className="mb-2 flex items-center gap-2">
        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
          <span className="text-muted-foreground">
            {t('ring.status.workflow.file', 'Workflow file')}
          </span>
          <input
            aria-label={t('ring.status.workflow.file', 'Workflow file')}
            value={file}
            onChange={(event) => setFile(event.target.value)}
            className="border-input bg-background min-w-0 flex-1 rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            void Promise.resolve(window.api.ring.workflowRun({ file })).then((result) => {
              setMessage(result.message)
              setRevision((current) => current + 1)
              onChanged?.()
            })
          }}
          className="bg-primary text-primary-foreground rounded-md px-3 py-1.5 text-sm"
        >
          {t('ring.status.workflow.run', 'Run workflow')}
        </button>
      </div>
      {message ? <p className="text-muted-foreground mb-2 text-xs">{message}</p> : null}
      {runs.length === 0 ? (
        <p className="text-muted-foreground text-xs">
          {t('ring.status.workflow.empty', 'No workflow runs.')}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {runs.map((run) => (
            <li key={run.id} className="flex items-center justify-between gap-2 text-xs">
              <span>
                {run.name} · {run.state}
                {run.error ? ` · ${run.error}` : ''}
              </span>
              {run.state === 'pending' || run.state === 'running' ? (
                <button
                  type="button"
                  onClick={() => {
                    void Promise.resolve(window.api.ring.workflowCancel(run.id)).then((result) => {
                      setMessage(result.message)
                      setRevision((current) => current + 1)
                    })
                  }}
                  className="border-border rounded-md border px-2 py-1"
                >
                  {t('ring.status.workflow.cancel', 'Cancel')}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
