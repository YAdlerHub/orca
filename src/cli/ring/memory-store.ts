import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export const MEMORY_STORE_VERSION = 1

export type MemoryNamespace = 'sessions' | 'studies' | 'ops'

export type MemoryEntry = {
  id: string
  namespace: MemoryNamespace
  title: string
  body: string
  tags: string[]
  createdAt: string
  nodeId: string | null
  agent: string | null
  sessionId: string | null
  exitCode: number | null
}

export type AddMemoryEntry = {
  id?: string
  namespace: MemoryNamespace
  title: string
  body: string
  tags?: readonly string[]
  nodeId?: string | null
  agent?: string | null
  sessionId?: string | null
  exitCode?: number | null
}

export type MemoryHit = {
  id: string
  namespace: MemoryNamespace
  title: string
  snippet: string
  tags: string[]
}

type MemoryFile = {
  version: typeof MEMORY_STORE_VERSION
  entries: MemoryEntry[]
}

export class MemoryStoreError extends Error {
  readonly code: 'invalid_argument' | 'not_found' | 'state_corrupt'

  constructor(code: MemoryStoreError['code'], message: string) {
    super(message)
    this.code = code
  }
}

const NAMESPACES = new Set<string>(['sessions', 'studies', 'ops'])

function defaultClock(): string {
  return new Date().toISOString()
}

function storePath(directory: string): string {
  return join(directory, 'memory.json')
}

function fail(message: string): never {
  throw new MemoryStoreError('invalid_argument', message)
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isEntry(value: unknown): value is MemoryEntry {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  if (!('id' in value) || typeof value.id !== 'string') {
    return false
  }
  if (!('namespace' in value) || !NAMESPACES.has(String(value.namespace))) {
    return false
  }
  if (!('title' in value) || typeof value.title !== 'string') {
    return false
  }
  if (!('body' in value) || typeof value.body !== 'string') {
    return false
  }
  if (
    !('tags' in value) ||
    !Array.isArray(value.tags) ||
    value.tags.some((tag) => typeof tag !== 'string')
  ) {
    return false
  }
  if (!('createdAt' in value) || typeof value.createdAt !== 'string') {
    return false
  }
  if (!('nodeId' in value) || !isNullableString(value.nodeId)) {
    return false
  }
  if (!('agent' in value) || !isNullableString(value.agent)) {
    return false
  }
  if (!('sessionId' in value) || !isNullableString(value.sessionId)) {
    return false
  }
  if (!('exitCode' in value) || !(value.exitCode === null || typeof value.exitCode === 'number')) {
    return false
  }
  return true
}

export async function loadMemory(directory: string): Promise<MemoryEntry[]> {
  let text: string
  try {
    text = await readFile(storePath(directory), 'utf8')
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
      return []
    }
    throw error
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new MemoryStoreError('state_corrupt', 'Memory store is not valid JSON')
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new MemoryStoreError('state_corrupt', 'Memory store has an unexpected shape')
  }
  if (!('version' in parsed) || parsed.version !== MEMORY_STORE_VERSION) {
    throw new MemoryStoreError('state_corrupt', 'Memory store has an unexpected shape')
  }
  if (!('entries' in parsed) || !Array.isArray(parsed.entries)) {
    throw new MemoryStoreError('state_corrupt', 'Memory store has an unexpected shape')
  }
  if (!parsed.entries.every(isEntry)) {
    throw new MemoryStoreError('state_corrupt', 'Memory store contains an unreadable row')
  }
  return parsed.entries
}

async function saveMemory(directory: string, entries: readonly MemoryEntry[]): Promise<void> {
  await mkdir(directory, { recursive: true })
  const path = storePath(directory)
  const temporary = join(directory, `.memory.${process.pid}.json`)
  const body: MemoryFile = { version: MEMORY_STORE_VERSION, entries: [...entries] }
  await writeFile(temporary, `${JSON.stringify(body, null, 2)}\n`)
  await rename(temporary, path)
}

function safeId(value: string): string {
  const trimmed = value.trim()
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    fail('Memory id is required and cannot contain a path')
  }
  return trimmed
}

function slug(value: string): string {
  const normalized = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return normalized || 'note'
}

function tokens(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0)
}

function snippet(body: string, wanted: readonly string[]): string {
  const lower = body.toLowerCase()
  const at = wanted.map((token) => lower.indexOf(token)).find((index) => index >= 0) ?? 0
  const start = Math.max(0, at - 40)
  return body.slice(start, start + 160)
}

export async function addMemoryEntry(
  directory: string,
  input: AddMemoryEntry,
  clock: () => string = defaultClock
): Promise<MemoryEntry> {
  if (!NAMESPACES.has(input.namespace)) {
    fail('Namespace must be sessions, studies, or ops')
  }
  const title = input.title.trim()
  if (!title) {
    fail('Title is required')
  }
  const entries = await loadMemory(directory)
  const taken = new Set(entries.map((entry) => entry.id))
  let id = input.id === undefined ? slug(title) : safeId(input.id)
  if (input.id === undefined) {
    let suffix = 2
    while (taken.has(id)) {
      id = `${slug(title)}-${suffix}`
      suffix += 1
    }
  } else if (taken.has(id)) {
    fail(`Memory id ${id} already exists`)
  }
  const entry: MemoryEntry = {
    id,
    namespace: input.namespace,
    title,
    body: input.body,
    tags: (input.tags ?? []).map((tag) => tag.trim()).filter((tag) => tag.length > 0),
    createdAt: clock(),
    nodeId: input.nodeId ?? null,
    agent: input.agent ?? null,
    sessionId: input.sessionId ?? null,
    exitCode: input.exitCode ?? null
  }
  entries.push(entry)
  await saveMemory(directory, entries)
  return entry
}

export function searchMemory(
  entries: readonly MemoryEntry[],
  text: string,
  filter: { namespace?: MemoryNamespace; tag?: string } = {}
): MemoryHit[] {
  const wanted = tokens(text)
  if (wanted.length === 0) {
    return []
  }
  const ranked: { hit: MemoryHit; score: number }[] = []
  for (const entry of entries) {
    if (filter.namespace && entry.namespace !== filter.namespace) {
      continue
    }
    if (filter.tag && !entry.tags.includes(filter.tag)) {
      continue
    }
    const haystack = new Set(
      tokens(`${entry.id} ${entry.title} ${entry.body} ${entry.tags.join(' ')}`)
    )
    const score = wanted.filter((token) => haystack.has(token)).length
    if (score === 0) {
      continue
    }
    ranked.push({
      score,
      hit: {
        id: entry.id,
        namespace: entry.namespace,
        title: entry.title,
        snippet: snippet(entry.body, wanted),
        tags: entry.tags
      }
    })
  }
  ranked.sort((left, right) => right.score - left.score || left.hit.id.localeCompare(right.hit.id))
  return ranked.map((entry) => entry.hit)
}

export function briefMemory(entries: readonly MemoryEntry[], task: string): string {
  const hits = searchMemory(entries, task).slice(0, 5)
  if (hits.length === 0) {
    return ''
  }
  return hits.map((hit) => `${hit.id}  ${hit.namespace}  ${hit.title}\n${hit.snippet}`).join('\n')
}
