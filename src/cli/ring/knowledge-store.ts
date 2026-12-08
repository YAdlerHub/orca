import { lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, extname, join, relative, sep } from 'node:path'

import { normalizeRuntimePathForComparison } from '../../shared/file-access/cross-platform-path'
import { openProfileMemory } from './memory-store'
import type { MemorySql } from './agent-memory-db'

/** POSIX root, a drive, the current drive, or a UNC share with nothing under it. */
const FILESYSTEM_ROOT_KEY =
  /^(?:\/|\\|[a-z]:\/?|\/\/[^/]+(?:\/[^/]+)?|\/\/[.?]\/unc\/[^/]+\/[^/]+|\/\/[.?]\/[a-z]:\/?|)$/i

export function isFilesystemRoot(folderPath: string): boolean {
  return FILESYSTEM_ROOT_KEY.test(normalizeRuntimePathForComparison(folderPath))
}

const TABLE = 'knowledge_file'
const FTS = 'knowledge_file_fts'
const SKIP = new Set(['node_modules', '.git', 'dist', 'out', '.next'])
const EXTENSIONS = new Set(['.md', '.markdown', '.txt'])
const MAX_FILES = 200
const MAX_BYTES = 64 * 1024

const TABLES_SQL = `
CREATE TABLE IF NOT EXISTS ${TABLE} (
  path TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL
);
CREATE VIRTUAL TABLE IF NOT EXISTS ${FTS} USING fts5(
  path UNINDEXED,
  title,
  body,
  tokenize = 'unicode61'
);`

export type KnowledgeHit = {
  path: string
  title: string
  snippet: string
}

export class KnowledgeStoreError extends Error {
  readonly code: 'invalid_argument' | 'state_corrupt'

  constructor(code: KnowledgeStoreError['code'], message: string) {
    super(message)
    this.name = 'KnowledgeStoreError'
    this.code = code
  }
}

function ensureKnowledgeTables(db: MemorySql): void {
  db.exec(TABLES_SQL)
}

function withKnowledge<T>(ringDirectory: string, run: (db: MemorySql) => T): T | null {
  const db = openProfileMemory(dirname(ringDirectory))
  if (!db) {
    return null
  }
  try {
    ensureKnowledgeTables(db)
    return run(db)
  } finally {
    db.close()
  }
}

function requireDatabase<T>(ringDirectory: string, run: (db: MemorySql) => T): T {
  const value = withKnowledge(ringDirectory, run)
  if (value === null) {
    throw new KnowledgeStoreError('state_corrupt', 'No profile database for the index')
  }
  return value
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1)
}

function insideRoot(root: string, file: string): boolean {
  const prefix = root.endsWith(sep) ? root : `${root}${sep}`
  return file === root || file.startsWith(prefix)
}

function collectFiles(root: string): string[] {
  const files: string[] = []
  const walk = (dir: string): void => {
    if (files.length >= MAX_FILES) {
      return
    }
    let names: string[]
    try {
      names = readdirSync(dir)
    } catch {
      return
    }
    for (const name of names) {
      if (files.length >= MAX_FILES || SKIP.has(name)) {
        continue
      }
      const full = join(dir, name)
      let info
      try {
        info = lstatSync(full)
      } catch {
        continue
      }
      if (info.isSymbolicLink()) {
        continue
      }
      if (info.isDirectory()) {
        walk(full)
        continue
      }
      if (!info.isFile() || info.size > MAX_BYTES || !EXTENSIONS.has(extname(name).toLowerCase())) {
        continue
      }
      let real: string
      try {
        real = realpathSync(full)
      } catch {
        continue
      }
      if (!insideRoot(root, real)) {
        continue
      }
      files.push(real)
    }
  }
  walk(root)
  return files
}

export function indexKnowledgeTree(ringDirectory: string, rootInput: string): number {
  const requested = rootInput.trim()
  if (!requested || requested.includes('\0') || isFilesystemRoot(requested)) {
    throw new KnowledgeStoreError('invalid_argument', 'Index root must be a folder inside a drive')
  }
  let root: string
  try {
    root = realpathSync(requested)
  } catch {
    throw new KnowledgeStoreError('invalid_argument', 'Index root does not exist')
  }
  if (!lstatSync(root).isDirectory() || isFilesystemRoot(root)) {
    throw new KnowledgeStoreError('invalid_argument', 'Index root must be a folder inside a drive')
  }
  const files = collectFiles(root)
  return requireDatabase(ringDirectory, (db) => {
    db.exec('BEGIN')
    try {
      db.prepare(`DELETE FROM ${FTS}`).run()
      db.prepare(`DELETE FROM ${TABLE}`).run()
      const insert = db.prepare(`INSERT INTO ${TABLE} (path, title, body) VALUES (?, ?, ?)`)
      const insertFts = db.prepare(`INSERT INTO ${FTS} (path, title, body) VALUES (?, ?, ?)`)
      for (const file of files) {
        const path = relative(root, file)
        const title = path.split(sep).at(-1) ?? path
        const body = readFileSync(file, 'utf8')
        insert.run(path, title, body)
        insertFts.run(path, title, body)
      }
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
    return files.length
  })
}

export function searchKnowledge(
  ringDirectory: string,
  text: string,
  mode: 'all' | 'any' = 'all'
): KnowledgeHit[] {
  const words = tokens(text)
  if (words.length === 0) {
    return []
  }
  const match = words
    .map((word) => `"${word.replaceAll('"', '')}"`)
    .join(mode === 'any' ? ' OR ' : ' AND ')
  return (
    withKnowledge(ringDirectory, (db) => {
      const rows = db
        .prepare(
          `SELECT f.path, f.title, f.body FROM ${FTS} s JOIN ${TABLE} f ON f.path = s.path WHERE ${FTS} MATCH ? LIMIT 40`
        )
        .all(match)
      if (!Array.isArray(rows)) {
        return []
      }
      return rows.flatMap((row) => {
        if (typeof row !== 'object' || row === null) {
          return []
        }
        const path = 'path' in row && typeof row.path === 'string' ? row.path : null
        const title = 'title' in row && typeof row.title === 'string' ? row.title : null
        const body = 'body' in row && typeof row.body === 'string' ? row.body : null
        if (!path || !title || body === null) {
          return []
        }
        return [{ path, title, snippet: body.replace(/\s+/g, ' ').trim().slice(0, 160) }]
      })
    }) ?? []
  )
}

export function listKnowledge(ringDirectory: string): KnowledgeHit[] {
  return (
    withKnowledge(ringDirectory, (db) => {
      const rows = db.prepare(`SELECT path, title, body FROM ${TABLE} ORDER BY path LIMIT 40`).all()
      if (!Array.isArray(rows)) {
        return []
      }
      return rows.flatMap((row) => {
        if (typeof row !== 'object' || row === null) {
          return []
        }
        const path = 'path' in row && typeof row.path === 'string' ? row.path : null
        const title = 'title' in row && typeof row.title === 'string' ? row.title : null
        const body = 'body' in row && typeof row.body === 'string' ? row.body : null
        if (!path || !title || body === null) {
          return []
        }
        return [{ path, title, snippet: body.replace(/\s+/g, ' ').trim().slice(0, 160) }]
      })
    }) ?? []
  )
}
