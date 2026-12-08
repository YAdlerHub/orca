import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { commandOnPath, PROBED_CAPABILITIES, type CapabilityProbe } from './capability-probe'
import { addRingNode, loadRingNodes, RingNodeStoreError } from './ring-node-store'

export const CAPABILITY_STORE_VERSION = 1

export type CapabilityKind =
  | 'agent'
  | 'tool'
  | 'script'
  | 'integration'
  | 'subscription'
  | 'skill'
  | 'machine'

export type CapabilitySource = 'path' | 'declared' | 'node'

export type Capability = {
  id: string
  nodeId: string
  kind: CapabilityKind
  title: string
  summary: string
  command: string | null
  available: boolean
  source: CapabilitySource
}

export type DeclareCapability = {
  id: string
  kind: 'script' | 'integration' | 'subscription'
  title: string
  summary?: string
  command?: string | null
}

const KINDS = new Set<string>([
  'agent',
  'tool',
  'script',
  'integration',
  'subscription',
  'skill',
  'machine'
])
const SOURCES = new Set<string>(['path', 'declared', 'node'])

function storePath(directory: string): string {
  return join(directory, 'capabilities.json')
}

function fail(message: string): never {
  throw new RingNodeStoreError('invalid_argument', message)
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isCapability(value: unknown): value is Capability {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  if (!('id' in value) || typeof value.id !== 'string' || value.id.length === 0) {
    return false
  }
  if (!('nodeId' in value) || typeof value.nodeId !== 'string' || value.nodeId.length === 0) {
    return false
  }
  if (!('kind' in value) || typeof value.kind !== 'string' || !KINDS.has(value.kind)) {
    return false
  }
  if (!('title' in value) || typeof value.title !== 'string') {
    return false
  }
  if (!('summary' in value) || typeof value.summary !== 'string') {
    return false
  }
  if (!('command' in value) || !isNullableString(value.command)) {
    return false
  }
  if (!('available' in value) || typeof value.available !== 'boolean') {
    return false
  }
  if (!('source' in value) || typeof value.source !== 'string' || !SOURCES.has(value.source)) {
    return false
  }
  return true
}

export async function loadCapabilities(directory: string): Promise<Capability[]> {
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
    throw new RingNodeStoreError('state_corrupt', 'Capability registry is not valid JSON')
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new RingNodeStoreError('state_corrupt', 'Capability registry has an unexpected shape')
  }
  if (!('version' in parsed) || parsed.version !== CAPABILITY_STORE_VERSION) {
    throw new RingNodeStoreError('state_corrupt', 'Capability registry has an unexpected shape')
  }
  if (!('capabilities' in parsed) || !Array.isArray(parsed.capabilities)) {
    throw new RingNodeStoreError('state_corrupt', 'Capability registry has an unexpected shape')
  }
  if (!parsed.capabilities.every(isCapability)) {
    throw new RingNodeStoreError('state_corrupt', 'Capability registry contains an unreadable row')
  }
  return parsed.capabilities
}

async function saveCapabilities(
  directory: string,
  capabilities: readonly Capability[]
): Promise<void> {
  await mkdir(directory, { recursive: true })
  const path = storePath(directory)
  const temporary = join(directory, `.capabilities.${process.pid}.json`)
  const body = { version: CAPABILITY_STORE_VERSION, capabilities: [...capabilities] }
  await writeFile(temporary, `${JSON.stringify(body, null, 2)}\n`)
  await rename(temporary, path)
}

function prefixedId(kind: string, id: string): string {
  const trimmed = id.trim()
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    fail('Capability id is required and cannot contain a path')
  }
  return trimmed.startsWith(`${kind}:`) ? trimmed : `${kind}:${trimmed}`
}

export async function declareCapability(
  directory: string,
  input: DeclareCapability,
  probe: CapabilityProbe,
  nodeId: string
): Promise<Capability> {
  const title = input.title.trim()
  if (!title) {
    fail('Title is required')
  }
  const command = input.command?.trim() ? input.command.trim() : null
  if (input.kind === 'script' && !command) {
    fail('A script capability needs a command')
  }
  if (command?.includes('..')) {
    fail('Command cannot contain ..')
  }
  const available = command
    ? command.includes('/') || command.includes('\\')
      ? await probe.exists(command)
      : await commandOnPath(command, probe.pathEnv, probe.exists, probe.platform)
    : false
  const capability: Capability = {
    id: prefixedId(input.kind, input.id),
    nodeId,
    kind: input.kind,
    title,
    summary: input.summary?.trim() ?? '',
    command,
    available,
    source: 'declared'
  }
  const existing = await loadCapabilities(directory)
  const without = existing.filter((entry) => entry.id !== capability.id)
  without.push(capability)
  await saveCapabilities(directory, without)
  return capability
}

export async function ensureLocalNode(directory: string, os: string): Promise<void> {
  const nodes = await loadRingNodes(directory)
  if (nodes.some((node) => node.kind === 'local')) {
    return
  }
  await addRingNode(directory, { label: 'This computer', kind: 'local', os })
}

export async function refreshCapabilities(
  directory: string,
  probe: CapabilityProbe
): Promise<Capability[]> {
  const nodes = await loadRingNodes(directory)
  const localNodeId = nodes.find((node) => node.kind === 'local')?.id
  if (!localNodeId) {
    fail('Add this computer with `orca ring nodes add --kind local` before refreshing capabilities')
  }
  const probed: Capability[] = []
  for (const spec of PROBED_CAPABILITIES) {
    probed.push({
      id: spec.id,
      nodeId: localNodeId,
      kind: spec.kind,
      title: spec.title,
      summary: spec.summary,
      command: spec.command,
      available: await commandOnPath(spec.command, probe.pathEnv, probe.exists, probe.platform),
      source: 'path'
    })
  }
  const machines: Capability[] = nodes.map((node) => ({
    id: `machine:${node.id}`,
    nodeId: node.id,
    kind: 'machine',
    title: node.label,
    summary: node.endpoint ? `${node.kind} at ${node.endpoint}` : node.kind,
    command: null,
    available: node.health === 'healthy',
    source: 'node'
  }))
  const replaced = new Set([...probed, ...machines].map((entry) => entry.id))
  const declared = (await loadCapabilities(directory)).filter(
    (entry) => entry.source === 'declared' && !replaced.has(entry.id)
  )
  const capabilities = [...probed, ...machines, ...declared]
  await saveCapabilities(directory, capabilities)
  return capabilities
}
