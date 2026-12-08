import { existsSync } from 'node:fs'

export type MemorySql = {
  exec(sql: string): unknown
  prepare(sql: string): {
    run(...params: (string | number | null)[]): unknown
    all(...params: (string | number | null)[]): unknown
    get(): unknown
  }
  close(): void
}

function hasDatabaseSync(
  value: unknown
): value is { DatabaseSync: new (path: string, options?: { timeout?: number }) => MemorySql } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'DatabaseSync' in value &&
    typeof value.DatabaseSync === 'function'
  )
}

function openNodeSqlite(path: string, options?: { timeout?: number }): MemorySql {
  const sqlite: unknown =
    'getBuiltinModule' in process && typeof process.getBuiltinModule === 'function'
      ? process.getBuiltinModule('node:sqlite')
      : null
  if (!hasDatabaseSync(sqlite)) {
    throw new Error('node:sqlite is unavailable in this Node.js runtime')
  }
  return options ? new sqlite.DatabaseSync(path, options) : new sqlite.DatabaseSync(path)
}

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

export function createEmptyProfileDatabase(databaseFile: string): void {
  const db = openNodeSqlite(databaseFile)
  db.exec('PRAGMA user_version = 3')
  db.close()
}

export function ensureAgentMemoryTables(db: { exec(sql: string): unknown }): void {
  db.exec(TABLES_SQL)
}

export function openAgentMemoryDatabase(databaseFile: string): MemorySql {
  if (!existsSync(databaseFile)) {
    throw new Error('Profile database is not ready for memory')
  }
  const db = openNodeSqlite(databaseFile, { timeout: 5_000 })
  const versionRow = db.prepare('PRAGMA user_version').get()
  const version =
    versionRow !== null &&
    versionRow !== undefined &&
    typeof versionRow === 'object' &&
    'user_version' in versionRow
      ? Number(versionRow.user_version)
      : 0
  if (version !== 3) {
    db.close()
    throw new Error('Profile database is not ready for memory')
  }
  ensureAgentMemoryTables(db)
  return db
}

function isNamespace(value: unknown): value is StoredMemoryEntry['namespace'] {
  return value === 'sessions' || value === 'studies' || value === 'ops'
}

function textOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function rowFrom(value: unknown): MemoryRow | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }
  const id = 'id' in value ? textOrNull(value.id) : null
  const namespace = 'namespace' in value ? textOrNull(value.namespace) : null
  const title = 'title' in value ? textOrNull(value.title) : null
  const body = 'body' in value ? textOrNull(value.body) : null
  const tags = 'tags' in value ? textOrNull(value.tags) : null
  const createdAt = 'created_at' in value ? textOrNull(value.created_at) : null
  if (!id || !namespace || !title || !body || tags === null || !createdAt) {
    return null
  }
  return {
    id,
    namespace,
    title,
    body,
    tags,
    created_at: createdAt,
    node_id: 'node_id' in value ? textOrNull(value.node_id) : null,
    agent: 'agent' in value ? textOrNull(value.agent) : null,
    session_id: 'session_id' in value ? textOrNull(value.session_id) : null,
    exit_code: 'exit_code' in value && typeof value.exit_code === 'number' ? value.exit_code : null
  }
}

function rowsOf(value: unknown): MemoryRow[] {
  return Array.isArray(value)
    ? value.flatMap((item) => {
        const row = rowFrom(item)
        return row ? [row] : []
      })
    : []
}

function rowToEntry(row: MemoryRow): StoredMemoryEntry | null {
  if (!isNamespace(row.namespace)) {
    return null
  }
  let tags: string[] = []
  try {
    const parsed: unknown = JSON.parse(row.tags)
    tags = Array.isArray(parsed) ? parsed.filter((tag) => typeof tag === 'string') : []
  } catch {
    tags = []
  }
  return {
    id: row.id,
    namespace: row.namespace,
    title: row.title,
    body: row.body,
    tags,
    createdAt: row.created_at,
    nodeId: row.node_id,
    agent: row.agent,
    sessionId: row.session_id,
    exitCode: row.exit_code
  }
}

function entriesOf(rows: MemoryRow[]): StoredMemoryEntry[] {
  return rows.flatMap((row) => {
    const entry = rowToEntry(row)
    return entry ? [entry] : []
  })
}

const SELECT_ROW = `SELECT id, namespace, title, body, tags, created_at, node_id, agent, session_id, exit_code FROM ${AGENT_MEMORY_TABLE}`

export function listAgentMemory(db: MemorySql): StoredMemoryEntry[] {
  return entriesOf(rowsOf(db.prepare(`${SELECT_ROW} ORDER BY created_at, id`).all()))
}

export function insertAgentMemory(db: MemorySql, entry: StoredMemoryEntry): void {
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

export function replaceAgentMemory(db: MemorySql, entry: StoredMemoryEntry): void {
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

export function deleteAgentMemory(db: MemorySql, id: string): void {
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
  db: MemorySql,
  match: string,
  namespace?: string
): StoredMemoryEntry[] {
  const query = `SELECT m.id, m.namespace, m.title, m.body, m.tags, m.created_at, m.node_id, m.agent, m.session_id, m.exit_code
     FROM ${AGENT_MEMORY_FTS_TABLE} f
     JOIN ${AGENT_MEMORY_TABLE} m ON m.id = f.id
     WHERE ${AGENT_MEMORY_FTS_TABLE} MATCH ?${namespace ? ' AND m.namespace = ?' : ''}`
  const statement = db.prepare(query)
  const rows = namespace ? statement.all(match, namespace) : statement.all(match)
  return entriesOf(rowsOf(rows))
}
