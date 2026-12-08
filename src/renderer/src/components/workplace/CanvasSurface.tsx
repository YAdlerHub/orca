import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import type { KnowledgeHit } from '../../../../shared/ring/knowledge-hit'

export function CanvasSurface(): JSX.Element {
  const t = useTranslate()
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<KnowledgeHit[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = (text: string): void => {
    const request = text.trim() ? window.api.knowledge.search(text) : window.api.knowledge.list()
    void Promise.resolve(request)
      .then((next) => {
        setHits(Array.isArray(next) ? next : [])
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

  useEffect(() => {
    load('')
    // The canvas is read once when the section opens. Typing searches again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex flex-col gap-3">
      <input
        value={query}
        onChange={(event) => {
          const next = event.target.value
          setQuery(next)
          load(next)
        }}
        aria-label={t('workplace.page.canvasSearch', 'Search the canvas')}
        placeholder={t('workplace.page.canvasSearch', 'Search the canvas')}
        className="border-input bg-background rounded-md border px-2 py-1.5 text-sm"
      />
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {hits.length === 0 && !error ? (
        <p className="text-muted-foreground text-sm">
          {t('workplace.page.canvasEmpty', 'Nothing indexed yet.')}
        </p>
      ) : null}
      <ul className="flex flex-col gap-2">
        {hits.map((hit) => (
          <li key={hit.path} className="border-border rounded-md border px-3 py-2">
            <p className="text-sm font-medium">{hit.title}</p>
            <p className="text-muted-foreground text-xs">{hit.path}</p>
            <p className="mt-1 text-sm whitespace-pre-wrap">{hit.snippet}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
