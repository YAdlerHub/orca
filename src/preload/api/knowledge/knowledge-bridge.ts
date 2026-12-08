import { ipcRenderer } from 'electron'

import type { KnowledgeHit } from '../../../shared/ring/knowledge-hit'
import type { PreloadApi } from '../../api-types'

export const knowledgeApi = {
  list: (): Promise<KnowledgeHit[]> => ipcRenderer.invoke('knowledge:list'),
  search: (text: string): Promise<KnowledgeHit[]> => ipcRenderer.invoke('knowledge:search', text),
  index: (root: string): Promise<number> => ipcRenderer.invoke('knowledge:index', root)
} satisfies PreloadApi['knowledge']
