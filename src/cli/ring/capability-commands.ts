import { constants } from 'node:fs'
import { access } from 'node:fs/promises'
import { join } from 'node:path'

import { getOptionalStringFlag, getRequiredStringFlag } from '../arguments/flags'
import type { CommandHandler } from '../dispatch/dispatch'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import { queryCapabilities, type CapabilityProbe } from './capability-probe'
import {
  declareCapability,
  loadCapabilities,
  refreshCapabilities,
  type Capability,
  type DeclareCapability
} from './capability-registry'
import { loadRingNodes, RingNodeStoreError } from './ring-node-store'

function ringDirectory(userDataPath: string): string {
  return join(userDataPath, 'ring')
}

function rethrow(error: unknown): never {
  if (error instanceof RingNodeStoreError) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

async function fileExists(candidate: string): Promise<boolean> {
  try {
    await access(candidate, constants.X_OK)
    return true
  } catch {
    return false
  }
}

function liveProbe(): CapabilityProbe {
  return {
    pathEnv: process.env.PATH ?? '',
    platform: process.platform,
    exists: fileExists
  }
}

function formatCapability(capability: Capability): string {
  const state = capability.available ? 'available' : 'unavailable'
  return `${capability.id}  ${capability.nodeId}  ${state}  ${capability.title}`
}

function writeCapabilities(capabilities: readonly Capability[], json: boolean): void {
  writeStdoutLine(
    json
      ? JSON.stringify({ capabilities }, null, 2)
      : capabilities.length === 0
        ? 'No capabilities.'
        : capabilities.map(formatCapability).join('\n')
  )
}

async function localNodeId(directory: string): Promise<string> {
  const nodes = await loadRingNodes(directory)
  const local = nodes.find((node) => node.kind === 'local')
  if (!local) {
    throw new RuntimeClientError(
      'invalid_argument',
      'Add this computer with `orca ring nodes add --kind local` before declaring a capability'
    )
  }
  return local.id
}

function parseDeclaredKind(value: string): DeclareCapability['kind'] {
  if (value === 'script' || value === 'integration' || value === 'subscription') {
    return value
  }
  throw new RuntimeClientError(
    'invalid_argument',
    '--kind must be script, integration, or subscription'
  )
}

export const CAPABILITY_HANDLERS: Record<string, CommandHandler> = {
  capabilities: async ({ client, json }) => {
    try {
      writeCapabilities(await loadCapabilities(ringDirectory(client.userDataPath)), json)
    } catch (error) {
      rethrow(error)
    }
  },
  'capabilities refresh': async ({ client, json }) => {
    try {
      const capabilities = await refreshCapabilities(
        ringDirectory(client.userDataPath),
        liveProbe()
      )
      writeCapabilities(capabilities, json)
    } catch (error) {
      rethrow(error)
    }
  },
  'capabilities query': async ({ client, flags, json }) => {
    try {
      const capabilities = queryCapabilities(
        await loadCapabilities(ringDirectory(client.userDataPath)),
        getRequiredStringFlag(flags, 'text')
      )
      writeCapabilities(capabilities, json)
    } catch (error) {
      rethrow(error)
    }
  },
  'capabilities declare': async ({ client, flags, json }) => {
    try {
      const directory = ringDirectory(client.userDataPath)
      const capability = await declareCapability(
        directory,
        {
          id: getRequiredStringFlag(flags, 'id'),
          kind: parseDeclaredKind(getRequiredStringFlag(flags, 'kind')),
          title: getRequiredStringFlag(flags, 'title'),
          summary: getOptionalStringFlag(flags, 'summary'),
          command: getOptionalStringFlag(flags, 'command')
        },
        liveProbe(),
        await localNodeId(directory)
      )
      writeStdoutLine(json ? JSON.stringify({ capability }, null, 2) : formatCapability(capability))
    } catch (error) {
      rethrow(error)
    }
  }
}
