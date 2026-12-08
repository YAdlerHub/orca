import { constants } from 'node:fs'
import { access } from 'node:fs/promises'
import { join } from 'node:path'

import { ipcMain } from 'electron'

import { ensureLocalNode, refreshCapabilities } from '../../../cli/ring/capability-registry'
import { askRing, collectRingStatus } from '../../../cli/ring/ring-status'
import { agentLaunchBrief } from '../../persistence/agent-memory/agent-memory-session'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import type { RingAskResult, RingStatusReport } from '../../../shared/ring/ring-status-report'

async function commandExists(candidate: string): Promise<boolean> {
  try {
    await access(candidate, constants.X_OK)
    return true
  } catch {
    return false
  }
}

function ringDirectory(): string {
  return join(getAppEnvironment().getPath('userData'), 'ring')
}

export function registerRingStatusHandlers(): void {
  ipcMain.handle('ring:status', async (): Promise<RingStatusReport> => {
    return collectRingStatus(ringDirectory())
  })
  ipcMain.handle('ring:registry', async (): Promise<RingStatusReport> => {
    const directory = ringDirectory()
    await ensureLocalNode(directory, process.platform)
    await refreshCapabilities(directory, {
      pathEnv: process.env.PATH ?? '',
      platform: process.platform,
      exists: commandExists
    })
    return collectRingStatus(directory)
  })
  ipcMain.handle('ring:brief', async (_event, text: unknown): Promise<{ brief: string }> => {
    const query = typeof text === 'string' ? text : ''
    return { brief: agentLaunchBrief(query) }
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
