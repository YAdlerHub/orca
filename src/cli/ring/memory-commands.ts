import { join } from 'node:path'

import { getOptionalStringFlag, getRequiredStringFlag } from '../arguments/flags'
import type { CommandHandler } from '../dispatch/dispatch'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import { recordCommandObservation } from './memory-observe'
import {
  addMemoryEntry,
  briefMemory,
  loadMemory,
  MemoryStoreError,
  searchMemory,
  type MemoryHit,
  type MemoryNamespace
} from './memory-store'

function ringDirectory(userDataPath: string): string {
  return join(userDataPath, 'ring')
}

function rethrow(error: unknown): never {
  if (error instanceof MemoryStoreError) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

function parseNamespace(value: string): MemoryNamespace {
  if (value === 'sessions' || value === 'studies' || value === 'ops') {
    return value
  }
  throw new RuntimeClientError('invalid_argument', '--namespace must be sessions, studies, or ops')
}

function formatHit(hit: MemoryHit): string {
  return `${hit.id}  ${hit.namespace}  ${hit.title}\n${hit.snippet}`
}

export const MEMORY_HANDLERS: Record<string, CommandHandler> = {
  'memory add': async ({ client, flags, json }) => {
    try {
      const entry = await addMemoryEntry(ringDirectory(client.userDataPath), {
        id: getOptionalStringFlag(flags, 'id'),
        namespace: parseNamespace(getRequiredStringFlag(flags, 'namespace')),
        title: getRequiredStringFlag(flags, 'title'),
        body: getRequiredStringFlag(flags, 'body'),
        tags: [getOptionalStringFlag(flags, 'tag') ?? ''].filter((tag) => tag.length > 0)
      })
      writeStdoutLine(
        json
          ? JSON.stringify({ entry }, null, 2)
          : `${entry.id}  ${entry.namespace}  ${entry.title}`
      )
    } catch (error) {
      rethrow(error)
    }
  },
  'memory search': async ({ client, flags, json }) => {
    try {
      const namespaceFlag = getOptionalStringFlag(flags, 'namespace')
      const hits = searchMemory(
        await loadMemory(ringDirectory(client.userDataPath)),
        getRequiredStringFlag(flags, 'text'),
        {
          namespace: namespaceFlag ? parseNamespace(namespaceFlag) : undefined,
          tag: getOptionalStringFlag(flags, 'tag')
        }
      )
      writeStdoutLine(
        json
          ? JSON.stringify({ hits }, null, 2)
          : hits.length === 0
            ? 'No memory.'
            : hits.map(formatHit).join('\n')
      )
    } catch (error) {
      rethrow(error)
    }
  },
  'memory brief': async ({ client, flags, json }) => {
    try {
      const brief = briefMemory(
        await loadMemory(ringDirectory(client.userDataPath)),
        getRequiredStringFlag(flags, 'task')
      )
      writeStdoutLine(
        json ? JSON.stringify({ brief }, null, 2) : brief.length === 0 ? 'No brief.' : brief
      )
    } catch (error) {
      rethrow(error)
    }
  },
  'memory observe': async ({ client, flags, json }) => {
    try {
      const entry = await recordCommandObservation(ringDirectory(client.userDataPath), {
        task: getRequiredStringFlag(flags, 'task'),
        program: getRequiredStringFlag(flags, 'command'),
        args: [getOptionalStringFlag(flags, 'arg') ?? ''].filter((arg) => arg.length > 0),
        agent: getOptionalStringFlag(flags, 'agent')
      })
      writeStdoutLine(
        json
          ? JSON.stringify({ entry }, null, 2)
          : `${entry.id}  sessions  exit ${entry.exitCode === null ? 'none' : String(entry.exitCode)}`
      )
    } catch (error) {
      rethrow(error)
    }
  }
}
