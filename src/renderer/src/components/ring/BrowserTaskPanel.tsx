import { useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'

export function BrowserTaskPanel(): JSX.Element {
  const t = useTranslate()
  const [file, setFile] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  return (
    <section className="border-border border-b px-4 py-3">
      <h2 className="mb-2 text-sm font-medium">{t('ring.status.browser.title', 'Browser')}</h2>
      <div className="mb-2 flex flex-col gap-2">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground w-24">
            {t('ring.status.browser.file', 'Task file')}
          </span>
          <input
            aria-label={t('ring.status.browser.file', 'Task file')}
            value={file}
            onChange={(event) => setFile(event.target.value)}
            className="border-input bg-background min-w-0 flex-1 rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            aria-label={t('ring.status.browser.confirm', 'I confirm this browser task')}
            type="checkbox"
            checked={confirm}
            onChange={(event) => setConfirm(event.target.checked)}
          />
          {t('ring.status.browser.confirm', 'I confirm this browser task')}
        </label>
        <button
          type="button"
          onClick={() => {
            void Promise.resolve(window.api.ring.browserTaskPlan({ file, confirm })).then(
              async (result) => {
                if (!result.ok || !result.run) {
                  setMessage(result.message)
                  return
                }
                let opened = ''
                for (const step of result.steps) {
                  if (step.kind !== 'goto') {
                    continue
                  }
                  const didOpen = await useAppStore
                    .getState()
                    .openBrowserProfileTabInActiveWorkspace(step.url, null)
                  if (!didOpen) {
                    setMessage(
                      t(
                        'ring.status.browser.unavailable',
                        'The workspace browser is not available.'
                      )
                    )
                    return
                  }
                  opened = step.url
                }
                setMessage(
                  opened ? `${t('ring.status.browser.opened', 'Opened')} ${opened}` : result.name
                )
              }
            )
          }}
          className="bg-primary text-primary-foreground w-fit rounded-md px-3 py-1.5 text-sm"
        >
          {t('ring.status.browser.run', 'Run browser task')}
        </button>
      </div>
      {message ? <p className="text-muted-foreground text-xs">{message}</p> : null}
    </section>
  )
}
