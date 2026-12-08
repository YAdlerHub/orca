import { ipcRenderer } from 'electron'

import type { AgentMemoryNote, AgentMemorySave } from '../../../shared/ring/agent-memory-note'
import type { PreloadApi } from '../../api-types'

export const agentMemoryApi = {
  list: (): Promise<AgentMemoryNote[]> => ipcRenderer.invoke('agent-memory:list'),
  search: (text: string): Promise<AgentMemoryNote[]> =>
    ipcRenderer.invoke('agent-memory:search', text),
  save: (input: AgentMemorySave): Promise<AgentMemoryNote> =>
    ipcRenderer.invoke('agent-memory:save', input),
  delete: (id: string): Promise<void> => ipcRenderer.invoke('agent-memory:delete', id)
} satisfies PreloadApi['agentMemory']
