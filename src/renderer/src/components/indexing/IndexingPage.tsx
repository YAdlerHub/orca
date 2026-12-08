import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'

type KnowledgeHit = {
  path: string
  title: string
  snippet: string
}

export default function IndexingPage(): JSX.Element {
  const t = useTranslate()
  const closeIndexingPage = useAppStore((state) => state.closeIndexingPage)
  const [hits, setHits] = useState<KnowledgeHit[]>([])
  const [root, setRoot] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let cancelled = false
    const text = query.trim()
    const request = text ? window.api.knowledge.search(text) : window.api.knowledge.list()
    const timer = setTimeout(
      () => {
        void Promise.resolve(request)
          .then((next) => {
            if (cancelled) {
              return
            }
            if (!Array.isArray(next)) {
              setError(
                t('indexing.page.desktopOnly', 'Indexing is only available in the desktop app.')
              )
              return
            }
            setError(null)
            setHits(next)
          })
          .catch((cause: unknown) => {
            if (!cancelled) {
              setError(
                cause instanceof Error
                  ? cause.message
                  : t('indexing.page.unreadable', 'Could not read the index.')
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

  const index = (): void => {
    const nextRoot = root.trim()
    if (!nextRoot) {
      return
    }
    void window.api.knowledge
      .index(nextRoot)
      .then((count) => {
        setStatus(t('indexing.page.indexed', 'Indexed {{count}} files.', { count }))
        setRevision((current) => current + 1)
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : t('indexing.page.unreadable', 'Could not read the index.')
        )
      })
  }

  return (
    <div className="bg-background text-foreground flex h-full min-h-0 flex-col">
      <div className="border-border flex items-center justify-between gap-3 border-b px-4 py-2">
        <h1 className="text-sm font-medium">{t('indexing.page.title', 'Indexing')}</h1>
        <button
          type="button"
          onClick={closeIndexingPage}
          className="text-muted-foreground hover:text-foreground text-xs"
        >
          {t('indexing.page.close', 'Close')}
        </button>
      </div>
      <div className="border-border flex flex-col gap-2 border-b px-4 py-3">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('indexing.page.search', 'Search indexed text')}
          aria-label={t('indexing.page.search', 'Search indexed text')}
          className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
        />
        <label className="flex flex-col gap-1 text-xs">
          {t('indexing.page.root', 'Folder')}
          <input
            value={root}
            onChange={(event) => setRoot(event.target.value)}
            className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
        <button
          type="button"
          onClick={index}
          className="bg-primary text-primary-foreground w-fit rounded-md px-3 py-1.5 text-sm"
        >
          {t('indexing.page.index', 'Index folder')}
        </button>
        {status ? <p className="text-muted-foreground text-xs">{status}</p> : null}
      </div>
      <div className="scrollbar-sleek min-h-0 flex-1 overflow-auto px-4 py-3">
        {error ? <p className="text-destructive text-sm">{error}</p> : null}
        {hits.length === 0 && !error ? (
          <p className="text-muted-foreground text-sm">
            {t('indexing.page.empty', 'Nothing indexed yet.')}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {hits.map((hit) => (
              <li key={hit.path} className="border-border rounded-md border px-3 py-2">
                <p className="text-sm font-medium">{hit.title}</p>
                <p className="text-muted-foreground text-xs">{hit.path}</p>
                <p className="mt-1 text-sm">{hit.snippet}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
