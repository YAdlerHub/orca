import { useEffect, useRef, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'

type MemoryNote = {
  id: string
  namespace: 'sessions' | 'studies' | 'ops'
  title: string
  body: string
  tags: string[]
  snippet: string
}

const NAMESPACES = ['studies', 'sessions', 'ops'] as const

export default function MemoryPage(): JSX.Element {
  const t = useTranslate()
  const closeMemoryPage = useAppStore((state) => state.closeMemoryPage)
  const [notes, setNotes] = useState<MemoryNote[]>([])
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [namespace, setNamespace] = useState<(typeof NAMESPACES)[number]>('studies')
  const [revision, setRevision] = useState(0)
  const saving = useRef(false)

  useEffect(() => {
    let cancelled = false
    const text = query.trim()
    const request = text ? window.api.agentMemory.search(text) : window.api.agentMemory.list()
    const timer = setTimeout(
      () => {
        void Promise.resolve(request)
          .then((next) => {
            if (cancelled) {
              return
            }
            if (!Array.isArray(next)) {
              setError(t('memory.page.desktopOnly', 'Memory is only available in the desktop app.'))
              return
            }
            setError(null)
            setNotes(next)
          })
          .catch((cause: unknown) => {
            if (!cancelled) {
              setError(
                cause instanceof Error
                  ? cause.message
                  : t('memory.page.unreadable', 'Could not read memory.')
              )
            }
          })
      },
      text ? 200 : 0
    )
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, revision, t])

  const save = (): void => {
    const nextTitle = title.trim()
    const nextBody = body.trim()
    if (saving.current || !nextTitle || !nextBody) {
      return
    }
    saving.current = true
    void window.api.agentMemory
      .save({ namespace, title: nextTitle, body: nextBody, tags: [] })
      .then(() => {
        setTitle('')
        setBody('')
        setRevision((current) => current + 1)
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : t('memory.page.unreadable', 'Could not read memory.')
        )
      })
      .finally(() => {
        saving.current = false
      })
  }

  return (
    <div className="bg-background text-foreground flex h-full min-h-0 flex-col">
      <div className="border-border flex items-center justify-between gap-3 border-b px-4 py-2">
        <h1 className="text-sm font-medium">{t('memory.page.title', 'Memory')}</h1>
        <button
          type="button"
          onClick={closeMemoryPage}
          className="text-muted-foreground hover:text-foreground text-xs"
        >
          {t('memory.page.close', 'Close')}
        </button>
      </div>
      <div className="border-border flex flex-col gap-2 border-b px-4 py-3">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('memory.page.search', 'Search notes')}
          aria-label={t('memory.page.search', 'Search notes')}
          className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
        />
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-40 flex-1 flex-col gap-1 text-xs">
            {t('memory.page.titleField', 'Title')}
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            {t('memory.page.namespace', 'Kind')}
            <select
              value={namespace}
              onChange={(event) => {
                const next = event.target.value
                if (next === 'studies' || next === 'sessions' || next === 'ops') {
                  setNamespace(next)
                }
              }}
              className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
            >
              <option value="studies">{t('memory.page.studies', 'Studies')}</option>
              <option value="sessions">{t('memory.page.sessions', 'Sessions')}</option>
              <option value="ops">{t('memory.page.ops', 'Ops')}</option>
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-1 text-xs">
          {t('memory.page.bodyField', 'Note')}
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={3}
            className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
        <button
          type="button"
          onClick={save}
          className="bg-primary text-primary-foreground w-fit rounded-md px-3 py-1.5 text-sm"
        >
          {t('memory.page.save', 'Save note')}
        </button>
      </div>
      <div className="scrollbar-sleek min-h-0 flex-1 overflow-auto px-4 py-3">
        {error ? <p className="text-destructive text-sm">{error}</p> : null}
        {notes.length === 0 && !error ? (
          <p className="text-muted-foreground text-sm">{t('memory.page.empty', 'No notes yet.')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {notes.map((item) => (
              <li key={item.id} className="border-border rounded-md border px-3 py-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-muted-foreground text-xs">
                      {item.namespace} · {item.id}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground text-xs"
                    onClick={() => {
                      void window.api.agentMemory.delete(item.id).then(() => {
                        setRevision((current) => current + 1)
                      })
                    }}
                  >
                    {t('memory.page.delete', 'Delete')}
                  </button>
                </div>
                <p className="mt-2 text-sm whitespace-pre-wrap">{item.snippet}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
