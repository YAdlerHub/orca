import { join } from 'node:path'

import { ipcMain } from 'electron'

import {
  indexKnowledgeTree,
  KnowledgeStoreError,
  listKnowledge,
  searchKnowledge
} from '../../../cli/ring/knowledge-store'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import type { KnowledgeHit } from '../../../shared/ring/knowledge-hit'

function ringDirectory(): string {
  return join(getAppEnvironment().getPath('userData'), 'ring')
}

function asError(error: unknown): Error {
  if (error instanceof KnowledgeStoreError) {
    return error
  }
  return new KnowledgeStoreError('state_corrupt', 'Could not read the index')
}

export function registerKnowledgeHandlers(): void {
  ipcMain.handle('knowledge:list', async (): Promise<KnowledgeHit[]> => {
    try {
      return listKnowledge(ringDirectory())
    } catch (error) {
      throw asError(error)
    }
  })
  ipcMain.handle('knowledge:search', async (_event, text: unknown): Promise<KnowledgeHit[]> => {
    return searchKnowledge(ringDirectory(), typeof text === 'string' ? text : '')
  })
  ipcMain.handle('knowledge:index', async (_event, root: unknown): Promise<number> => {
    if (typeof root !== 'string') {
      throw new KnowledgeStoreError('invalid_argument', 'Index root is required')
    }
    try {
      return indexKnowledgeTree(ringDirectory(), root)
    } catch (error) {
      throw asError(error)
    }
  })
}
