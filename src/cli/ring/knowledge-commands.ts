import { join } from 'node:path'

import { getRequiredStringFlag } from '../arguments/flags'
import type { CommandHandler } from '../dispatch/dispatch'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import { indexKnowledgeTree, KnowledgeStoreError, searchKnowledge } from './knowledge-store'

function ringDirectory(userDataPath: string): string {
  return join(userDataPath, 'ring')
}

function rethrow(error: unknown): never {
  if (error instanceof KnowledgeStoreError) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

export const KNOWLEDGE_HANDLERS: Record<string, CommandHandler> = {
  'knowledge index': async ({ client, flags, json }) => {
    try {
      const indexed = indexKnowledgeTree(
        ringDirectory(client.userDataPath),
        getRequiredStringFlag(flags, 'root')
      )
      writeStdoutLine(json ? JSON.stringify({ indexed }, null, 2) : `Indexed ${indexed} files.`)
    } catch (error) {
      rethrow(error)
    }
  },
  'knowledge search': async ({ client, flags, json }) => {
    try {
      const hits = searchKnowledge(
        ringDirectory(client.userDataPath),
        getRequiredStringFlag(flags, 'text')
      )
      writeStdoutLine(
        json
          ? JSON.stringify({ hits }, null, 2)
          : hits.length === 0
            ? 'No indexed text.'
            : hits.map((hit) => `${hit.path}\n${hit.snippet}`).join('\n')
      )
    } catch (error) {
      rethrow(error)
    }
  }
}
