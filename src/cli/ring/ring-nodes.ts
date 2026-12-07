import { join } from 'node:path'

import type { CommandHandler } from '../dispatch/dispatch'
import { getOptionalStringFlag, getRequiredStringFlag } from '../arguments/flags'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import { MemoryStoreError } from './memory-store'
import { checkRingNodeReachable } from './ring-node-reachability'
import { askRing, collectRingStatus, formatRingStatus } from './ring-status'
import {
  addRingNode,
  loadRingNodes,
  probeRingNode,
  RingNodeStoreError,
  type RingNode,
  type RingNodeKind
} from './ring-node-store'

function ringDirectory(userDataPath: string): string {
  return join(userDataPath, 'ring')
}

function rethrow(error: unknown): never {
  if (error instanceof RingNodeStoreError || error instanceof MemoryStoreError) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

function parseKind(value: string): RingNodeKind {
  if (value === 'local' || value === 'remote-server' || value === 'ssh') {
    return value
  }
  throw new RuntimeClientError('invalid_argument', '--kind must be local, remote-server, or ssh')
}

function formatNode(node: RingNode): string {
  const endpoint = node.endpoint ? `  ${node.endpoint}` : ''
  return `${node.id}  ${node.kind}  ${node.health}  ${node.label}${endpoint}`
}

export const RING_NODE_HANDLERS: Record<string, CommandHandler> = {
  'ring nodes': async ({ client, json }) => {
    try {
      const nodes = await loadRingNodes(ringDirectory(client.userDataPath))
      if (json) {
        writeStdoutLine(JSON.stringify({ nodes }, null, 2))
        return
      }
      writeStdoutLine(nodes.length === 0 ? 'No nodes.' : nodes.map(formatNode).join('\n'))
    } catch (error) {
      rethrow(error)
    }
  },
  'ring nodes add': async ({ client, flags, json }) => {
    try {
      const kind = parseKind(getRequiredStringFlag(flags, 'kind'))
      const node = await addRingNode(ringDirectory(client.userDataPath), {
        id: getOptionalStringFlag(flags, 'id'),
        label: getRequiredStringFlag(flags, 'label'),
        kind,
        endpoint: getOptionalStringFlag(flags, 'endpoint'),
        os: getOptionalStringFlag(flags, 'os') ?? (kind === 'local' ? process.platform : null)
      })
      writeStdoutLine(json ? JSON.stringify({ node }, null, 2) : formatNode(node))
    } catch (error) {
      rethrow(error)
    }
  },
  'ring nodes probe': async ({ client, flags, json }) => {
    try {
      const directory = ringDirectory(client.userDataPath)
      const id = getRequiredStringFlag(flags, 'id')
      const existing = (await loadRingNodes(directory)).find((node) => node.id === id)
      if (!existing) {
        throw new RingNodeStoreError('not_found', `No ring node with id ${id}`)
      }
      const reachable =
        existing.kind === 'local' ? undefined : await checkRingNodeReachable(existing)
      const node = await probeRingNode(directory, id, reachable)
      writeStdoutLine(json ? JSON.stringify({ node }, null, 2) : formatNode(node))
    } catch (error) {
      rethrow(error)
    }
  },
  'ring ask': async ({ client, flags, json }) => {
    try {
      const answer = await askRing(
        ringDirectory(client.userDataPath),
        getRequiredStringFlag(flags, 'text')
      )
      if (json) {
        writeStdoutLine(JSON.stringify(answer, null, 2))
        return
      }
      const capabilities =
        answer.capabilities.length === 0
          ? 'None.'
          : answer.capabilities
              .map(
                (entry) =>
                  `${entry.id}  ${entry.available ? 'available' : 'unavailable'}  ${entry.title}`
              )
              .join('\n')
      const memory =
        answer.memory.length === 0
          ? 'None.'
          : answer.memory
              .map((hit) => `${hit.id}  ${hit.namespace}  ${hit.title}\n${hit.snippet}`)
              .join('\n')
      writeStdoutLine(`Capabilities\n${capabilities}\n\nMemory\n${memory}`)
    } catch (error) {
      rethrow(error)
    }
  },
  'ring status': async ({ client, json }) => {
    try {
      const report = await collectRingStatus(ringDirectory(client.userDataPath))
      writeStdoutLine(json ? JSON.stringify(report, null, 2) : formatRingStatus(report))
    } catch (error) {
      rethrow(error)
    }
  }
}
