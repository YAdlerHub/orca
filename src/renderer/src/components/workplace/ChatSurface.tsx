import { useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'

export function ChatSurface(): JSX.Element {
  const t = useTranslate()
  const setActiveView = useAppStore((state) => state.setActiveView)
  const [task, setTask] = useState('')
  const [brief, setBrief] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const preview = (): void => {
    void Promise.resolve(window.api.ring.brief(task))
      .then((result) => {
        setBrief(result?.brief ?? '')
        setError(null)
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : t('workplace.page.unreadable', 'Could not read this surface.')
        )
      })
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-xs">
        {t('workplace.page.task', 'Task')}
        <textarea
          value={task}
          onChange={(event) => setTask(event.target.value)}
          aria-label={t('workplace.page.task', 'Task')}
          rows={3}
          className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
        />
      </label>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={preview}
          className="bg-primary text-primary-foreground rounded-md px-3 py-1.5 text-sm"
        >
          {t('workplace.page.preview', 'Preview brief')}
        </button>
        <button
          type="button"
          onClick={() => setActiveView('terminal')}
          className="text-sm underline"
        >
          {t('workplace.page.openChat', 'Open chat')}
        </button>
      </div>
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {brief !== null ? (
        <section className="border-border rounded-md border px-3 py-2">
          <p className="text-muted-foreground mb-2 text-xs">
            {t('workplace.page.briefLabel', 'Agents receive this brief when they start.')}
          </p>
          <pre className="text-sm whitespace-pre-wrap">
            {brief || t('workplace.page.briefEmpty', 'No matching notes or indexed text.')}
          </pre>
        </section>
      ) : null}
    </div>
  )
}
