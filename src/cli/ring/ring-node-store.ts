import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export const RING_NODE_STORE_VERSION = 1

export type RingNodeKind = 'local' | 'remote-server' | 'ssh'
export type RingNodeHealth = 'healthy' | 'unchecked' | 'down'

export type RingNode = {
  id: string
  label: string
  kind: RingNodeKind
  endpoint: string | null
  os: string | null
  lastSeenAt: string | null
  health: RingNodeHealth
}

export type AddRingNode = {
  id?: string
  label: string
  kind: RingNodeKind
  endpoint?: string | null
  os?: string | null
}

type RingNodeFile = {
  version: typeof RING_NODE_STORE_VERSION
  nodes: RingNode[]
}

export class RingNodeStoreError extends Error {
  readonly code: 'invalid_argument' | 'not_found' | 'state_corrupt'

  constructor(code: RingNodeStoreError['code'], message: string) {
    super(message)
    this.code = code
  }
}

const KINDS = new Set<string>(['local', 'remote-server', 'ssh'])
const HEALTH = new Set<string>(['healthy', 'unchecked', 'down'])

function defaultClock(): string {
  return new Date().toISOString()
}

function storePath(directory: string): string {
  return join(directory, 'nodes.json')
}

function fail(code: RingNodeStoreError['code'], message: string): never {
  throw new RingNodeStoreError(code, message)
}

function requireText(value: string, label: string): string {
  const trimmed = value.trim()
  if (!trimmed) {
    fail('invalid_argument', `${label} is required`)
  }
  return trimmed
}

function nodeId(label: string, requested: string | undefined, taken: ReadonlySet<string>): string {
  const explicit = requested?.trim()
  if (explicit) {
    if (explicit.includes('/') || explicit.includes('\\') || explicit.includes('..')) {
      fail('invalid_argument', 'Node id cannot contain a path')
    }
    if (taken.has(explicit)) {
      fail('invalid_argument', `Node id already exists: ${explicit}`)
    }
    return explicit
  }
  const base =
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'node'
  if (!taken.has(base)) {
    return base
  }
  for (let suffix = 2; suffix < 10_000; suffix += 1) {
    const candidate = `${base}-${suffix}`
    if (!taken.has(candidate)) {
      return candidate
    }
  }
  fail('invalid_argument', `Node id already exists: ${base}`)
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isRingNode(value: unknown): value is RingNode {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  if (!('id' in value) || typeof value.id !== 'string' || value.id.length === 0) {
    return false
  }
  if (!('label' in value) || typeof value.label !== 'string') {
    return false
  }
  if (!('kind' in value) || typeof value.kind !== 'string' || !KINDS.has(value.kind)) {
    return false
  }
  if (!('endpoint' in value) || !isNullableString(value.endpoint)) {
    return false
  }
  if (!('os' in value) || !isNullableString(value.os)) {
    return false
  }
  if (!('lastSeenAt' in value) || !isNullableString(value.lastSeenAt)) {
    return false
  }
  if (!('health' in value) || typeof value.health !== 'string' || !HEALTH.has(value.health)) {
    return false
  }
  return true
}

export async function loadRingNodes(directory: string): Promise<RingNode[]> {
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
    fail('state_corrupt', 'Ring node directory is not valid JSON')
  }
  if (typeof parsed !== 'object' || parsed === null) {
    fail('state_corrupt', 'Ring node directory has an unexpected shape')
  }
  if (!('version' in parsed) || parsed.version !== RING_NODE_STORE_VERSION) {
    fail('state_corrupt', 'Ring node directory has an unexpected shape')
  }
  if (!('nodes' in parsed) || !Array.isArray(parsed.nodes) || !parsed.nodes.every(isRingNode)) {
    fail('state_corrupt', 'Ring node directory contains an unreadable node')
  }
  return parsed.nodes
}

async function saveRingNodes(directory: string, nodes: readonly RingNode[]): Promise<void> {
  await mkdir(directory, { recursive: true })
  const path = storePath(directory)
  const temporary = join(directory, `.nodes.${process.pid}.json`)
  const body: RingNodeFile = { version: RING_NODE_STORE_VERSION, nodes: [...nodes] }
  await writeFile(temporary, `${JSON.stringify(body, null, 2)}\n`)
  await rename(temporary, path)
}

export async function addRingNode(
  directory: string,
  input: AddRingNode,
  clock: () => string = defaultClock
): Promise<RingNode> {
  if (!KINDS.has(input.kind)) {
    fail('invalid_argument', '--kind must be local, remote-server, or ssh')
  }
  const label = requireText(input.label, 'Label')
  const endpoint = input.endpoint?.trim() ? input.endpoint.trim() : null
  if (input.kind !== 'local' && !endpoint) {
    fail('invalid_argument', '--endpoint is required for a remote node')
  }
  const nodes = await loadRingNodes(directory)
  const node: RingNode = {
    id: nodeId(label, input.id, new Set(nodes.map((entry) => entry.id))),
    label,
    kind: input.kind,
    endpoint,
    os: input.os?.trim() ? input.os.trim() : null,
    lastSeenAt: input.kind === 'local' ? clock() : null,
    health: input.kind === 'local' ? 'healthy' : 'unchecked'
  }
  nodes.push(node)
  await saveRingNodes(directory, nodes)
  return node
}

export async function probeRingNode(
  directory: string,
  id: string,
  reachable?: boolean,
  clock: () => string = defaultClock
): Promise<RingNode> {
  const nodeId = requireText(id, 'Node id')
  const nodes = await loadRingNodes(directory)
  const node = nodes.find((entry) => entry.id === nodeId)
  if (!node) {
    fail('not_found', `No ring node with id ${nodeId}`)
  }
  if (node.kind === 'local') {
    node.health = 'healthy'
    node.lastSeenAt = clock()
  } else if (reachable === true) {
    node.health = 'healthy'
    node.lastSeenAt = clock()
  } else if (reachable === false) {
    node.health = 'down'
    node.lastSeenAt = null
  } else {
    node.health = 'unchecked'
    node.lastSeenAt = null
  }
  await saveRingNodes(directory, nodes)
  return node
}
