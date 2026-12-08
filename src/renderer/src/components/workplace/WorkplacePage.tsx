import type { JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'
import { useAppStore } from '@/store/index'
import { CanvasSurface } from './CanvasSurface'
import { ChatSurface } from './ChatSurface'
import { ConnectionsSurface } from './ConnectionsSurface'
import {
  queueWorkplaceSection,
  useWorkplaceSection,
  type WorkplaceSection
} from './workplace-section'

const SECTIONS: WorkplaceSection[] = ['chat', 'canvas', 'connections']

export default function WorkplacePage(): JSX.Element {
  const t = useTranslate()
  const closeWorkplacePage = useAppStore((state) => state.closeWorkplacePage)
  const section = useWorkplaceSection()
  const labels: Record<WorkplaceSection, string> = {
    chat: t('workplace.page.chat', 'Chat'),
    canvas: t('workplace.page.canvas', 'Canvas'),
    connections: t('workplace.page.connections', 'Connections')
  }

  return (
    <div className="bg-background text-foreground flex h-full min-h-0 flex-col">
      <div className="border-border flex items-center justify-between gap-3 border-b px-4 py-2">
        <h1 className="text-sm font-medium">{labels[section]}</h1>
        <button
          type="button"
          onClick={closeWorkplacePage}
          className="text-muted-foreground hover:text-foreground text-xs"
        >
          {t('workplace.page.close', 'Close')}
        </button>
      </div>
      <div className="border-border flex gap-2 border-b px-4 py-2">
        {SECTIONS.map((item) => (
          <button
            key={item}
            type="button"
            aria-current={item === section ? 'page' : undefined}
            onClick={() => queueWorkplaceSection(item)}
            className={cn(
              'rounded-md px-2 py-1 text-sm',
              item === section ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'
            )}
          >
            {labels[item]}
          </button>
        ))}
      </div>
      <div className="scrollbar-sleek min-h-0 flex-1 overflow-auto px-4 py-3">
        {section === 'chat' ? <ChatSurface /> : null}
        {section === 'canvas' ? <CanvasSurface /> : null}
        {section === 'connections' ? <ConnectionsSurface /> : null}
      </div>
    </div>
  )
}
