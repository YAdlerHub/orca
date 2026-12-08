import { join } from 'node:path'

import { briefMemory } from '../../../cli/ring/memory-store'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import { getActiveProfileStateLocation } from '../profile-state/offline-access/profile-state-active-location'
import { importLegacyMemoryFile } from '../../../cli/ring/agent-memory-import'
import {
  insertAgentMemory,
  listAgentMemory,
  openAgentMemoryDatabase
} from '../../../cli/ring/agent-memory-db'
import type Database from '../../sqlite/sync-database'

function openProfileMemory(userDataPath: string): Database.Database | null {
  try {
    const location = getActiveProfileStateLocation(userDataPath)
    if (!location) {
      return null
    }
    const db = openAgentMemoryDatabase(location.databaseFile)
    importLegacyMemoryFile(db, join(userDataPath, 'ring', 'memory.json'))
    return db
  } catch {
    return null
  }
}

/** Notes that match this task, prepended once so a replay does not stack them. */
export function briefAgentLaunchPrompt(text: string): string {
  try {
    const db = openProfileMemory(getAppEnvironment().getPath('userData'))
    if (!db) {
      return text
    }
    try {
      const brief = briefMemory(listAgentMemory(db), text)
      if (!brief || text.startsWith(brief)) {
        return text
      }
      return `${brief}\n\n${text}`
    } finally {
      db.close()
    }
  } catch {
    return text
  }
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
