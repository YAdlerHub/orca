import { join } from 'node:path'

import { getOptionalStringFlag, getRequiredStringFlag } from '../arguments/flags'
import type { CommandHandler } from '../dispatch/dispatch'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import { approveHandoff } from './handoff-run'
import { loadHandoffs, proposeHandoff, rejectHandoff, type HandoffPacket } from './handoff-store'
import { MemoryStoreError } from './memory-store'

function ringDirectory(userDataPath: string): string {
  return join(userDataPath, 'ring')
}

function rethrow(error: unknown): never {
  if (error instanceof MemoryStoreError) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

function formatPacket(packet: HandoffPacket): string {
  const exit = packet.exitCode === null ? '' : `  exit ${packet.exitCode}`
  return `${packet.id}  ${packet.state}  ${packet.capabilityId}  ${packet.task}${exit}`
}

export const HANDOFF_HANDLERS: Record<string, CommandHandler> = {
  'handoff list': async ({ client, json }) => {
    try {
      const packets = await loadHandoffs(ringDirectory(client.userDataPath))
      writeStdoutLine(
        json
          ? JSON.stringify({ packets }, null, 2)
          : packets.length === 0
            ? 'No handoffs.'
            : packets.map(formatPacket).join('\n')
      )
    } catch (error) {
      rethrow(error)
    }
  },
  'handoff propose': async ({ client, flags, json }) => {
    try {
      const memory = getOptionalStringFlag(flags, 'memory')
      const packet = await proposeHandoff(ringDirectory(client.userDataPath), {
        capabilityId: getRequiredStringFlag(flags, 'capability'),
        task: getRequiredStringFlag(flags, 'task'),
        memoryIds: memory ? [memory] : []
      })
      writeStdoutLine(json ? JSON.stringify({ packet }, null, 2) : formatPacket(packet))
    } catch (error) {
      rethrow(error)
    }
  },
  'handoff approve': async ({ client, flags, json }) => {
    try {
      const packet = await approveHandoff(
        ringDirectory(client.userDataPath),
        getRequiredStringFlag(flags, 'id')
      )
      writeStdoutLine(json ? JSON.stringify({ packet }, null, 2) : formatPacket(packet))
    } catch (error) {
      rethrow(error)
    }
  },
  'handoff reject': async ({ client, flags, json }) => {
    try {
      const packet = await rejectHandoff(
        ringDirectory(client.userDataPath),
        getRequiredStringFlag(flags, 'id')
      )
      writeStdoutLine(json ? JSON.stringify({ packet }, null, 2) : formatPacket(packet))
    } catch (error) {
      rethrow(error)
    }
  }
}
