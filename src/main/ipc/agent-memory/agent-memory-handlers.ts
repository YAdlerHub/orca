import { join } from 'node:path'

import { ipcMain } from 'electron'

import {
  addMemoryEntry,
  deleteMemoryEntry,
  loadMemory,
  MemoryStoreError,
  searchStoredMemory,
  type MemoryEntry
} from '../../../cli/ring/memory-store'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import type { AgentMemoryNamespace, AgentMemoryNote } from '../../../shared/ring/agent-memory-note'

function ringDirectory(): string {
  return join(getAppEnvironment().getPath('userData'), 'ring')
}

function note(
  entry: Pick<MemoryEntry, 'id' | 'namespace' | 'title' | 'body' | 'tags'>
): AgentMemoryNote {
  return {
    id: entry.id,
    namespace: entry.namespace,
    title: entry.title,
    body: entry.body,
    tags: entry.tags,
    snippet: entry.body.slice(0, 160)
  }
}

function readSave(
  value: unknown
): { namespace: AgentMemoryNamespace; title: string; body: string; tags: string[] } | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }
  const namespace = 'namespace' in value ? value.namespace : undefined
  const title = 'title' in value ? value.title : undefined
  const body = 'body' in value ? value.body : undefined
  const rawTags = 'tags' in value ? value.tags : undefined
  if (namespace !== 'sessions' && namespace !== 'studies' && namespace !== 'ops') {
    return null
  }
  if (typeof title !== 'string' || typeof body !== 'string') {
    return null
  }
  const tags = Array.isArray(rawTags)
    ? rawTags.filter((tag): tag is string => typeof tag === 'string')
    : []
  return { namespace, title, body, tags }
}

export function registerAgentMemoryHandlers(): void {
  ipcMain.handle('agent-memory:list', async (): Promise<AgentMemoryNote[]> => {
    return (await loadMemory(ringDirectory())).map(note)
  })
  ipcMain.handle(
    'agent-memory:search',
    async (_event, text: unknown): Promise<AgentMemoryNote[]> => {
      const query = typeof text === 'string' ? text : ''
      const hits = await searchStoredMemory(ringDirectory(), query)
      return hits.map(note)
    }
  )
  ipcMain.handle('agent-memory:save', async (_event, value: unknown): Promise<AgentMemoryNote> => {
    const input = readSave(value)
    if (!input) {
      throw new MemoryStoreError(
        'invalid_argument',
        'Memory needs a title, a body, and a namespace'
      )
    }
    return note(await addMemoryEntry(ringDirectory(), input))
  })
  ipcMain.handle('agent-memory:delete', async (_event, id: unknown): Promise<void> => {
    if (typeof id !== 'string' || !id.trim()) {
      throw new MemoryStoreError('invalid_argument', 'Memory id is required')
    }
    await deleteMemoryEntry(ringDirectory(), id)
  })
}
