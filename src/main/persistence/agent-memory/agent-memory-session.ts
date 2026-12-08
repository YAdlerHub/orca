import { join } from 'node:path'

import { searchKnowledge } from '../../../cli/ring/knowledge-store'
import { briefMemory, openProfileMemory } from '../../../cli/ring/memory-store'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import { insertAgentMemory, listAgentMemory } from '../../../cli/ring/agent-memory-db'

/** The memory and index text a launch prepends. Empty when nothing matches. */
export function agentLaunchBrief(text: string): string {
  try {
    const userData = getAppEnvironment().getPath('userData')
    const db = openProfileMemory(userData)
    let memoryBrief = ''
    try {
      memoryBrief = db ? briefMemory(listAgentMemory(db), text) : ''
    } finally {
      db?.close()
    }
    const indexBrief = searchKnowledge(join(userData, 'ring'), text, 'any')
      .map((hit) => `${hit.path}\n${hit.snippet}`)
      .join('\n')
    return [memoryBrief, indexBrief].filter((part) => part.length > 0).join('\n')
  } catch {
    return ''
  }
}

/** Notes that match this task, prepended once so a replay does not stack them. */
export function briefAgentLaunchPrompt(text: string): string {
  const brief = agentLaunchBrief(text)
  if (!brief || text.startsWith(brief)) {
    return text
  }
  return `${brief}\n\n${text}`
}

/** One session note when a conversation actually ends. A second close keeps the first note. */
export function noteAgentSessionExit(sessionId: string, title: string | null): void {
  try {
    const db = openProfileMemory(getAppEnvironment().getPath('userData'))
    if (!db) {
      return
    }
    try {
      const id = `exit-${sessionId.trim()}`
      if (!id || id.includes('/') || id.includes('\\') || id.includes('..')) {
        return
      }
      if (listAgentMemory(db).some((entry) => entry.id === id)) {
        return
      }
      const name = title?.trim() || sessionId
      insertAgentMemory(db, {
        id,
        namespace: 'sessions',
        title: name,
        body: `${name}\nclosed`,
        tags: ['session'],
        createdAt: new Date().toISOString(),
        nodeId: null,
        agent: null,
        sessionId,
        exitCode: null
      })
    } finally {
      db.close()
    }
  } catch {
    // Closing the session must not fail because a note could not be written.
  }
}
