import { existsSync, readFileSync, unlinkSync } from 'node:fs'

import Database from '../../sqlite/sync-database'

export const AGENT_MEMORY_TABLE = 'agent_memory'
export const AGENT_MEMORY_FTS_TABLE = 'agent_memory_fts'

const TABLES_SQL = `
CREATE TABLE IF NOT EXISTS ${AGENT_MEMORY_TABLE} (
  id TEXT PRIMARY KEY NOT NULL,
  namespace TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  tags TEXT NOT NULL,
  created_at TEXT NOT NULL,
  node_id TEXT,
  agent TEXT,
  session_id TEXT,
  exit_code INTEGER
);
CREATE VIRTUAL TABLE IF NOT EXISTS ${AGENT_MEMORY_FTS_TABLE} USING fts5(
  id UNINDEXED,
  namespace UNINDEXED,
  title,
  body,
  tags,
  tokenize = 'unicode61'
);`

export type StoredMemoryEntry = {
  id: string
  namespace: 'sessions' | 'studies' | 'ops'
  title: string
  body: string
  tags: string[]
  createdAt: string
  nodeId: string | null
  agent: string | null
  sessionId: string | null
  exitCode: number | null
}

type MemoryRow = {
  id: string
  namespace: string
  title: string
  body: string
  tags: string
  created_at: string
  node_id: string | null
  agent: string | null
  session_id: string | null
  exit_code: number | null
}

export function ensureAgentMemoryTables(db: Database.Database): void {
  db.exec(TABLES_SQL)
}

export function openAgentMemoryDatabase(databaseFile: string): Database.Database {
  const db = new Database(databaseFile, { fileMustExist: true, timeout: 5_000 })
  const version = Number(db.pragma('user_version', { simple: true }) ?? 0)
  if (version !== 3) {
    db.close()
    throw new Error('Profile database is not ready for memory')
  }
  ensureAgentMemoryTables(db)
  return db
}

function rowToEntry(row: MemoryRow): StoredMemoryEntry {
  const tags: unknown = JSON.parse(row.tags)
  return {
    id: row.id,
    namespace: row.namespace as StoredMemoryEntry['namespace'],
    title: row.title,
    body: row.body,
    tags: Array.isArray(tags) ? tags.filter((tag) => typeof tag === 'string') : [],
    createdAt: row.created_at,
    nodeId: row.node_id,
    agent: row.agent,
    sessionId: row.session_id,
    exitCode: row.exit_code
  }
}

const SELECT_ROW = `SELECT id, namespace, title, body, tags, created_at, node_id, agent, session_id, exit_code FROM ${AGENT_MEMORY_TABLE}`

export function listAgentMemory(db: Database.Database): StoredMemoryEntry[] {
  const rows = db.prepare(`${SELECT_ROW} ORDER BY created_at, id`).all() as MemoryRow[]
  return rows.map(rowToEntry)
}

export function insertAgentMemory(db: Database.Database, entry: StoredMemoryEntry): void {
  const tags = JSON.stringify(entry.tags)
  db.exec('BEGIN')
  try {
    db.prepare(
      `INSERT INTO ${AGENT_MEMORY_TABLE}
        (id, namespace, title, body, tags, created_at, node_id, agent, session_id, exit_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      entry.id,
      entry.namespace,
      entry.title,
      entry.body,
      tags,
      entry.createdAt,
      entry.nodeId,
      entry.agent,
      entry.sessionId,
      entry.exitCode
    )
    db.prepare(
      `INSERT INTO ${AGENT_MEMORY_FTS_TABLE} (id, namespace, title, body, tags) VALUES (?, ?, ?, ?, ?)`
    ).run(entry.id, entry.namespace, entry.title, entry.body, entry.tags.join(' '))
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function replaceAgentMemory(db: Database.Database, entry: StoredMemoryEntry): void {
  const tags = JSON.stringify(entry.tags)
  db.exec('BEGIN')
  try {
    db.prepare(`DELETE FROM ${AGENT_MEMORY_FTS_TABLE} WHERE id = ?`).run(entry.id)
    db.prepare(
      `UPDATE ${AGENT_MEMORY_TABLE}
       SET namespace = ?, title = ?, body = ?, tags = ?, node_id = ?, agent = ?, session_id = ?, exit_code = ?
       WHERE id = ?`
    ).run(
      entry.namespace,
      entry.title,
      entry.body,
      tags,
      entry.nodeId,
      entry.agent,
      entry.sessionId,
      entry.exitCode,
      entry.id
    )
    db.prepare(
      `INSERT INTO ${AGENT_MEMORY_FTS_TABLE} (id, namespace, title, body, tags) VALUES (?, ?, ?, ?, ?)`
    ).run(entry.id, entry.namespace, entry.title, entry.body, entry.tags.join(' '))
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function deleteAgentMemory(db: Database.Database, id: string): void {
  db.exec('BEGIN')
  try {
    db.prepare(`DELETE FROM ${AGENT_MEMORY_FTS_TABLE} WHERE id = ?`).run(id)
    db.prepare(`DELETE FROM ${AGENT_MEMORY_TABLE} WHERE id = ?`).run(id)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function searchAgentMemoryFts(
  db: Database.Database,
  match: string,
  namespace?: string
): StoredMemoryEntry[] {
  const query = `SELECT m.id, m.namespace, m.title, m.body, m.tags, m.created_at, m.node_id, m.agent, m.session_id, m.exit_code
     FROM ${AGENT_MEMORY_FTS_TABLE} f
     JOIN ${AGENT_MEMORY_TABLE} m ON m.id = f.id
     WHERE ${AGENT_MEMORY_FTS_TABLE} MATCH ?${namespace ? ' AND m.namespace = ?' : ''}`
  const statement = db.prepare(query)
  const rows = (namespace ? statement.all(match, namespace) : statement.all(match)) as MemoryRow[]
  return rows.map(rowToEntry)
}

export function importLegacyMemoryFile(db: Database.Database, jsonPath: string): number {
  if (!existsSync(jsonPath)) {
    return 0
  }
  const parsed: unknown = JSON.parse(readFileSync(jsonPath, 'utf8'))
  if (typeof parsed !== 'object' || parsed === null || !('entries' in parsed)) {
    return 0
  }
  const entries = (parsed as { entries?: unknown }).entries
  if (!Array.isArray(entries)) {
    return 0
  }
  const existing = new Set(listAgentMemory(db).map((entry) => entry.id))
  let imported = 0
  for (const value of entries) {
    if (typeof value !== 'object' || value === null || !('id' in value)) {
      continue
    }
    const entry = value as StoredMemoryEntry
    if (typeof entry.id !== 'string' || existing.has(entry.id)) {
      continue
    }
    insertAgentMemory(db, {
      id: entry.id,
      namespace: entry.namespace,
      title: entry.title,
      body: entry.body,
      tags: Array.isArray(entry.tags) ? entry.tags : [],
      createdAt: entry.createdAt,
      nodeId: entry.nodeId ?? null,
      agent: entry.agent ?? null,
      sessionId: entry.sessionId ?? null,
      exitCode: entry.exitCode ?? null
    })
    existing.add(entry.id)
    imported += 1
  }
  unlinkSync(jsonPath)
  return imported
}
