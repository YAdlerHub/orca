import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

import {
  deleteAgentMemory,
  insertAgentMemory,
  listAgentMemory,
  openAgentMemoryDatabase,
  replaceAgentMemory,
  searchAgentMemoryFts,
  type MemorySql,
  type StoredMemoryEntry
} from './agent-memory-db'
import { importLegacyMemoryFile } from './agent-memory-import'
import { getActiveProfileStateLocation } from '../../main/persistence/profile-state/offline-access/profile-state-active-location'
import { getOrcaProfileStateDatabaseFile } from '../../shared/orca-profiles/profile-state-storage-paths'

export type MemoryNamespace = 'sessions' | 'studies' | 'ops'

export type MemoryEntry = StoredMemoryEntry

export type AddMemoryEntry = {
  id?: string
  namespace: MemoryNamespace
  title: string
  body: string
  tags?: string[]
  nodeId?: string | null
  agent?: string | null
  sessionId?: string | null
  exitCode?: number | null
}

export type MemoryHit = MemoryEntry & {
  score: number
  snippet: string
}

export class MemoryStoreError extends Error {
  readonly code: 'invalid_argument' | 'not_found' | 'state_corrupt'

  constructor(code: MemoryStoreError['code'], message: string) {
    super(message)
    this.name = 'MemoryStoreError'
    this.code = code
  }
}

function assertNamespace(namespace: string): asserts namespace is MemoryNamespace {
  if (namespace !== 'sessions' && namespace !== 'studies' && namespace !== 'ops') {
    throw new MemoryStoreError('invalid_argument', `Unknown memory namespace "${namespace}"`)
  }
}

export function safeId(value: string): string {
  const trimmed = value.trim()
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    throw new MemoryStoreError(
      'invalid_argument',
      'Memory id is required and cannot contain a path'
    )
  }
  return trimmed
}

function slug(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'note'
  )
}

function entry(input: AddMemoryEntry, createdAt: string, taken: ReadonlySet<string>): MemoryEntry {
  assertNamespace(input.namespace)
  const title = input.title.trim()
  if (!title) {
    throw new MemoryStoreError('invalid_argument', 'Title is required')
  }
  let id = input.id === undefined ? slug(title) : safeId(input.id)
  if (input.id === undefined) {
    let suffix = 2
    while (taken.has(id)) {
      id = `${slug(title)}-${suffix}`
      suffix += 1
    }
  } else if (taken.has(id)) {
    throw new MemoryStoreError('invalid_argument', `Memory id ${id} already exists`)
  }
  return {
    id,
    namespace: input.namespace,
    title,
    body: input.body,
    tags: (input.tags ?? []).map((tag) => tag.trim()).filter((tag) => tag.length > 0),
    createdAt,
    nodeId: input.nodeId ?? null,
    agent: input.agent ?? null,
    sessionId: input.sessionId ?? null,
    exitCode: input.exitCode ?? null
  }
}

function profileDatabaseFile(ringDirectory: string): string | null {
  try {
    const location = getActiveProfileStateLocation(dirname(ringDirectory))
    if (!location || !existsSync(location.databaseFile)) {
      return null
    }
    return location.databaseFile
  } catch (error) {
    throw new MemoryStoreError(
      'state_corrupt',
      error instanceof Error ? error.message : 'Profile index is unreadable'
    )
  }
}

function withMemory<T>(ringDirectory: string, run: (db: MemorySql) => T): T | null {
  const db = openProfileMemory(dirname(ringDirectory))
  if (!db) {
    return null
  }
  try {
    return run(db)
  } finally {
    db.close()
  }
}

/** The open profile database, or null when this profile has no database yet. */
export function openProfileMemory(userDataPath: string): MemorySql | null {
  try {
    const databaseFile = profileDatabaseFile(join(userDataPath, 'ring'))
    if (!databaseFile) {
      return null
    }
    const db = openAgentMemoryDatabase(databaseFile)
    importLegacyMemoryFile(db, join(userDataPath, 'ring', 'memory.json'))
    return db
  } catch {
    return null
  }
}

/** Test and CLI setup: an empty profile database the memory tables can extend. */
export function attachMemoryProfile(userDataPath: string, profileId = 'local'): void {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(profileId)) {
    throw new MemoryStoreError('invalid_argument', 'Profile id is not valid')
  }
  const databaseFile = getOrcaProfileStateDatabaseFile(profileId, userDataPath)
  mkdirSync(dirname(databaseFile), { recursive: true })
  const db = new DatabaseSync(databaseFile)
  db.exec('PRAGMA user_version = 3')
  db.close()
  writeFileSync(
    join(userDataPath, 'orca-profile-index.json'),
    JSON.stringify({ activeProfileId: profileId, profiles: [{ id: profileId }] })
  )
}

export async function addMemoryEntry(
  ringDirectory: string,
  input: AddMemoryEntry,
  clock: () => string = () => new Date().toISOString()
): Promise<MemoryEntry> {
  const saved = withMemory(ringDirectory, (db) => {
    const current = listAgentMemory(db)
    if (input.id === undefined) {
      const title = input.title.trim()
      const body = input.body.trim()
      const same = current.find(
        (item) => item.namespace === input.namespace && item.title === title && item.body === body
      )
      if (same) {
        return same
      }
    }
    const taken = new Set(current.map((item) => item.id))
    const next = entry({ ...input, body: input.body.trim() }, clock(), taken)
    insertAgentMemory(db, next)
    return next
  })
  if (!saved) {
    throw new MemoryStoreError('state_corrupt', 'No profile database for memory')
  }
  return saved
}

export async function updateMemoryEntry(
  ringDirectory: string,
  input: AddMemoryEntry & { id: string }
): Promise<MemoryEntry> {
  const saved = withMemory(ringDirectory, (db) => {
    const current = listAgentMemory(db).find((item) => item.id === safeId(input.id))
    if (!current) {
      throw new MemoryStoreError('not_found', `No memory ${input.id}`)
    }
    const next = entry(input, current.createdAt, new Set())
    replaceAgentMemory(db, next)
    return next
  })
  if (!saved) {
    throw new MemoryStoreError('state_corrupt', 'No profile database for memory')
  }
  return saved
}

export async function deleteMemoryEntry(ringDirectory: string, id: string): Promise<void> {
  const removed = withMemory(ringDirectory, (db) => {
    const current = listAgentMemory(db).find((item) => item.id === safeId(id))
    if (!current) {
      return false
    }
    deleteAgentMemory(db, current.id)
    return true
  })
  if (removed === null) {
    throw new MemoryStoreError('state_corrupt', 'No profile database for memory')
  }
  if (!removed) {
    throw new MemoryStoreError('not_found', `No memory ${id}`)
  }
}

export async function loadMemory(ringDirectory: string): Promise<MemoryEntry[]> {
  return withMemory(ringDirectory, (db) => listAgentMemory(db)) ?? []
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1)
}

function snippet(body: string, words: readonly string[]): string {
  const lower = body.toLowerCase()
  const at = words.map((word) => lower.indexOf(word)).find((index) => index >= 0) ?? 0
  const start = Math.max(0, at - 40)
  const slice = body
    .slice(start, start + 160)
    .replace(/\s+/g, ' ')
    .trim()
  return `${start > 0 ? '…' : ''}${slice}`
}

export function searchMemory(
  entries: readonly MemoryEntry[],
  text: string,
  filter: { namespace?: MemoryNamespace; tag?: string } = {}
): MemoryHit[] {
  const words = tokens(text)
  return entries
    .filter((item) => !filter.namespace || item.namespace === filter.namespace)
    .filter((item) => !filter.tag || item.tags.includes(filter.tag))
    .map((item) => {
      const haystack = `${item.title}\n${item.body}\n${item.tags.join(' ')}`.toLowerCase()
      const score = words.reduce((sum, word) => sum + (haystack.includes(word) ? 1 : 0), 0)
      return { ...item, score, snippet: snippet(item.body, words) }
    })
    .filter((hit) => words.length === 0 || hit.score > 0)
    .sort(
      (left, right) => right.score - left.score || left.createdAt.localeCompare(right.createdAt)
    )
}

function ftsQuery(text: string): string | null {
  const words = tokens(text)
  if (words.length === 0) {
    return null
  }
  return words.map((word) => `"${word.replaceAll('"', '')}"`).join(' OR ')
}

export async function searchStoredMemory(
  ringDirectory: string,
  text: string,
  filter: { namespace?: MemoryNamespace; tag?: string } = {}
): Promise<MemoryHit[]> {
  const match = ftsQuery(text)
  if (!match) {
    return []
  }
  let indexed: MemoryEntry[]
  try {
    indexed =
      withMemory(ringDirectory, (db) => searchAgentMemoryFts(db, match, filter.namespace)) ?? []
  } catch {
    return []
  }
  return searchMemory(indexed, text, filter)
}

export function briefMemory(entries: readonly MemoryEntry[], task: string): string {
  const hits = searchMemory(entries, task).slice(0, 5)
  if (hits.length === 0) {
    return ''
  }
  return hits.map((hit) => `${hit.id}  ${hit.namespace}  ${hit.title}\n${hit.snippet}`).join('\n')
}
