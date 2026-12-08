import {
  Brain,
  Cable,
  Library,
  MessageSquare,
  Orbit,
  PenLine,
  Wrench,
  type LucideIcon
} from 'lucide-react'
import type { JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'
import { useAppStore } from '@/store/index'
import { isWebClientLocation } from '@/app-shell/platform/web-client-location'
import { SIDEBAR_NAV_DIMMED_ICON_CLASS_NAME } from './sidebar-nav-controls'
import { queueWorkplaceSection, useWorkplaceSection } from '../../workplace/workplace-section'

function LibraryButton(props: {
  label: string
  active: boolean
  onClick: () => void
  icon: LucideIcon
}): JSX.Element {
  const Icon = props.icon
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-current={props.active ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] font-medium tracking-tight transition-colors',
        props.active
          ? 'bg-worktree-sidebar-accent text-worktree-sidebar-accent-foreground'
          : 'text-worktree-sidebar-foreground/60 hover:bg-worktree-sidebar-foreground/8'
      )}
    >
      <Icon
        className={cn('size-4 shrink-0', !props.active && SIDEBAR_NAV_DIMMED_ICON_CLASS_NAME)}
        strokeWidth={props.active ? 2.25 : 1.75}
      />
      <span className="flex-1">{props.label}</span>
    </button>
  )
}

export function RingLibraryNav(): JSX.Element | null {
  const t = useTranslate()
  const activeView = useAppStore((state) => state.activeView)
  const openRingPage = useAppStore((state) => state.openRingPage)
  const openMemoryPage = useAppStore((state) => state.openMemoryPage)
  const openIndexingPage = useAppStore((state) => state.openIndexingPage)
  const openCapabilitiesPage = useAppStore((state) => state.openCapabilitiesPage)
  const openWorkplacePage = useAppStore((state) => state.openWorkplacePage)
  const workplaceSection = useWorkplaceSection()
  if (isWebClientLocation()) {
    return null
  }
  return (
    <>
      <LibraryButton
        label={t('ring.status.title', 'Ring')}
        active={activeView === 'ring'}
        onClick={openRingPage}
        icon={Orbit}
      />
      <LibraryButton
        label={t('memory.page.title', 'Memory')}
        active={activeView === 'memory'}
        onClick={openMemoryPage}
        icon={Brain}
      />
      <LibraryButton
        label={t('indexing.page.title', 'Indexing')}
        active={activeView === 'indexing'}
        onClick={openIndexingPage}
        icon={Library}
      />
      <LibraryButton
        label={t('capabilities.page.title', 'Capabilities')}
        active={activeView === 'capabilities'}
        onClick={openCapabilitiesPage}
        icon={Wrench}
      />
      <LibraryButton
        label={t('workplace.page.chat', 'Chat')}
        active={activeView === 'workplace' && workplaceSection === 'chat'}
        onClick={() => {
          queueWorkplaceSection('chat')
          openWorkplacePage()
        }}
        icon={MessageSquare}
      />
      <LibraryButton
        label={t('workplace.page.canvas', 'Canvas')}
        active={activeView === 'workplace' && workplaceSection === 'canvas'}
        onClick={() => {
          queueWorkplaceSection('canvas')
          openWorkplacePage()
        }}
        icon={PenLine}
      />
      <LibraryButton
        label={t('workplace.page.connections', 'Connections')}
        active={activeView === 'workplace' && workplaceSection === 'connections'}
        onClick={() => {
          queueWorkplaceSection('connections')
          openWorkplacePage()
        }}
        icon={Cable}
      />
    </>
  )
}
