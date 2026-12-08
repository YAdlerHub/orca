import { existsSync, readFileSync, unlinkSync } from 'node:fs'

import { insertAgentMemory, listAgentMemory, type StoredMemoryEntry } from './agent-memory-db'
import type Database from '../../main/sqlite/sync-database'

function textOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function isNamespace(value: unknown): value is StoredMemoryEntry['namespace'] {
  return value === 'sessions' || value === 'studies' || value === 'ops'
}

function legacyEntry(value: unknown): StoredMemoryEntry | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }
  const id = 'id' in value ? textOrNull(value.id) : null
  const namespace = 'namespace' in value && isNamespace(value.namespace) ? value.namespace : null
  const title = 'title' in value ? textOrNull(value.title) : null
  const body = 'body' in value ? textOrNull(value.body) : null
  const createdAt = 'createdAt' in value ? textOrNull(value.createdAt) : null
  if (!id || !namespace || !title || !body || !createdAt) {
    return null
  }
  const tags =
    'tags' in value && Array.isArray(value.tags)
      ? value.tags.filter((tag) => typeof tag === 'string')
      : []
  return {
    id,
    namespace,
    title,
    body,
    tags,
    createdAt,
    nodeId: 'nodeId' in value ? textOrNull(value.nodeId) : null,
    agent: 'agent' in value ? textOrNull(value.agent) : null,
    sessionId: 'sessionId' in value ? textOrNull(value.sessionId) : null,
    exitCode: 'exitCode' in value && typeof value.exitCode === 'number' ? value.exitCode : null
  }
}

/** Copy legacy ring JSON into the profile database. Leave the file when a row could not be stored. */
export function importLegacyMemoryFile(db: Database.Database, jsonPath: string): number {
  if (!existsSync(jsonPath)) {
    return 0
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(jsonPath, 'utf8'))
  } catch {
    return 0
  }
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('entries' in parsed) ||
    !Array.isArray(parsed.entries)
  ) {
    return 0
  }
  const existing = new Set(listAgentMemory(db).map((entry) => entry.id))
  let imported = 0
  let skipped = 0
  for (const value of parsed.entries) {
    const entry = legacyEntry(value)
    if (!entry) {
      skipped += 1
      continue
    }
    if (existing.has(entry.id)) {
      continue
    }
    insertAgentMemory(db, entry)
    existing.add(entry.id)
    imported += 1
  }
  if (skipped === 0) {
    unlinkSync(jsonPath)
  }
  return imported
}
