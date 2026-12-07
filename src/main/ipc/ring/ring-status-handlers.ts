import { join } from 'node:path'

import { ipcMain } from 'electron'

import { askRing, collectRingStatus } from '../../../cli/ring/ring-status'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import type { RingAskResult, RingStatusReport } from '../../../shared/ring/ring-status-report'

function ringDirectory(): string {
  return join(getAppEnvironment().getPath('userData'), 'ring')
}

export function registerRingStatusHandlers(): void {
  ipcMain.handle('ring:status', async (): Promise<RingStatusReport> => {
    return collectRingStatus(ringDirectory())
  })
  ipcMain.handle('ring:ask', async (_event, text: unknown): Promise<RingAskResult> => {
    const query = typeof text === 'string' ? text : ''
    const answer = await askRing(ringDirectory(), query)
    const notes = answer.memory.map((entry) => ({
      id: entry.id,
      namespace: entry.namespace,
      title: entry.title,
      snippet: entry.snippet
    }))
    return {
      capabilities: answer.capabilities.map((capability) => ({
        id: capability.id,
        nodeId: capability.nodeId,
        kind: capability.kind,
        title: capability.title,
        available: capability.available
      })),
      sessions: notes.filter((entry) => entry.namespace === 'sessions'),
      memory: notes.filter((entry) => entry.namespace !== 'sessions')
    }
  })
}
