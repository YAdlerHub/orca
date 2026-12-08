import { join } from 'node:path'

import { ipcMain } from 'electron'

import { approveHandoff } from '../../../cli/ring/handoff-run'
import { loadHandoffs, proposeHandoff, rejectHandoff } from '../../../cli/ring/handoff-store'
import { MemoryStoreError } from '../../../cli/ring/memory-store'
import { RingNodeStoreError } from '../../../cli/ring/ring-node-store'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import type { RingStatusHandoff } from '../../../shared/ring/ring-status-report'

function ringDirectory(): string {
  return join(getAppEnvironment().getPath('userData'), 'ring')
}

function asError(error: unknown): Error {
  if (error instanceof MemoryStoreError || error instanceof RingNodeStoreError) {
    return error
  }
  return new MemoryStoreError('state_corrupt', 'Could not update the handoff')
}

function textField(value: unknown, key: 'capabilityId' | 'task'): string | null {
  if (typeof value !== 'object' || value === null || !(key in value)) {
    return null
  }
  const field =
    key === 'capabilityId' && 'capabilityId' in value
      ? value.capabilityId
      : 'task' in value
        ? value.task
        : null
  return typeof field === 'string' ? field : null
}

export function registerHandoffHandlers(): void {
  ipcMain.handle('handoff:list', async (): Promise<RingStatusHandoff[]> => {
    const packets = await loadHandoffs(ringDirectory())
    return packets.map((packet) => ({
      id: packet.id,
      state: packet.state,
      capabilityId: packet.capabilityId,
      task: packet.task,
      exitCode: packet.exitCode
    }))
  })
  ipcMain.handle('handoff:propose', async (_event, input: unknown): Promise<RingStatusHandoff> => {
    const capabilityId = textField(input, 'capabilityId')
    const task = textField(input, 'task')
    if (!capabilityId || !task) {
      throw new MemoryStoreError('invalid_argument', 'A capability and a task are required')
    }
    try {
      const packet = await proposeHandoff(ringDirectory(), { capabilityId, task })
      return {
        id: packet.id,
        state: packet.state,
        capabilityId: packet.capabilityId,
        task: packet.task,
        exitCode: packet.exitCode
      }
    } catch (error) {
      throw asError(error)
    }
  })
  ipcMain.handle('handoff:approve', async (_event, id: unknown): Promise<RingStatusHandoff> => {
    if (typeof id !== 'string') {
      throw new MemoryStoreError('invalid_argument', 'Handoff id is required')
    }
    try {
      const packet = await approveHandoff(ringDirectory(), id)
      return {
        id: packet.id,
        state: packet.state,
        capabilityId: packet.capabilityId,
        task: packet.task,
        exitCode: packet.exitCode
      }
    } catch (error) {
      throw asError(error)
    }
  })
  ipcMain.handle('handoff:reject', async (_event, id: unknown): Promise<RingStatusHandoff> => {
    if (typeof id !== 'string') {
      throw new MemoryStoreError('invalid_argument', 'Handoff id is required')
    }
    try {
      const packet = await rejectHandoff(ringDirectory(), id)
      return {
        id: packet.id,
        state: packet.state,
        capabilityId: packet.capabilityId,
        task: packet.task,
        exitCode: packet.exitCode
      }
    } catch (error) {
      throw asError(error)
    }
  })
}
