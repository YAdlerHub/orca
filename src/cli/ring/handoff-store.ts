import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { loadCapabilities } from './capability-registry'
import { loadMemory, MemoryStoreError } from './memory-store'

export const HANDOFF_STORE_VERSION = 1

export type HandoffState = 'proposed' | 'approved' | 'running' | 'done' | 'failed' | 'rejected'

export type HandoffPacket = {
  id: string
  capabilityId: string
  task: string
  memoryIds: string[]
  state: HandoffState
  exitCode: number | null
  createdAt: string
}

type HandoffFile = {
  version: typeof HANDOFF_STORE_VERSION
  packets: HandoffPacket[]
}

const STATES = new Set<string>(['proposed', 'approved', 'running', 'done', 'failed', 'rejected'])

function defaultClock(): string {
  return new Date().toISOString()
}

function storePath(directory: string): string {
  return join(directory, 'handoffs.json')
}

function fail(code: MemoryStoreError['code'], message: string): never {
  throw new MemoryStoreError(code, message)
}

function isPacket(value: unknown): value is HandoffPacket {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  if (!('id' in value) || typeof value.id !== 'string') {
    return false
  }
  if (!('capabilityId' in value) || typeof value.capabilityId !== 'string') {
    return false
  }
  if (!('task' in value) || typeof value.task !== 'string') {
    return false
  }
  if (!('memoryIds' in value) || !Array.isArray(value.memoryIds)) {
    return false
  }
  if (value.memoryIds.some((id) => typeof id !== 'string')) {
    return false
  }
  if (!('state' in value) || !STATES.has(String(value.state))) {
    return false
  }
  if (!('exitCode' in value) || !(value.exitCode === null || typeof value.exitCode === 'number')) {
    return false
  }
  if (!('createdAt' in value) || typeof value.createdAt !== 'string') {
    return false
  }
  return true
}

export async function loadHandoffs(directory: string): Promise<HandoffPacket[]> {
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
    fail('state_corrupt', 'Handoff store is not valid JSON')
  }
  if (typeof parsed !== 'object' || parsed === null || !('version' in parsed)) {
    fail('state_corrupt', 'Handoff store has an unexpected shape')
  }
  if (
    parsed.version !== HANDOFF_STORE_VERSION ||
    !('packets' in parsed) ||
    !Array.isArray(parsed.packets)
  ) {
    fail('state_corrupt', 'Handoff store has an unexpected shape')
  }
  if (!parsed.packets.every(isPacket)) {
    fail('state_corrupt', 'Handoff store contains an unreadable row')
  }
  return parsed.packets
}

export async function saveHandoffs(
  directory: string,
  packets: readonly HandoffPacket[]
): Promise<void> {
  await mkdir(directory, { recursive: true })
  const path = storePath(directory)
  const temporary = join(directory, `.handoffs.${process.pid}.json`)
  const body: HandoffFile = { version: HANDOFF_STORE_VERSION, packets: [...packets] }
  await writeFile(temporary, `${JSON.stringify(body, null, 2)}\n`)
  await rename(temporary, path)
}

function slug(value: string): string {
  const normalized = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return normalized || 'handoff'
}

export async function proposeHandoff(
  directory: string,
  input: { capabilityId: string; task: string; memoryIds?: readonly string[] },
  clock: () => string = defaultClock
): Promise<HandoffPacket> {
  const task = input.task.trim()
  if (!task) {
    fail('invalid_argument', 'Task is required')
  }
  const capability = (await loadCapabilities(directory)).find(
    (entry) => entry.id === input.capabilityId
  )
  if (!capability || capability.kind !== 'agent' || !capability.available || !capability.command) {
    fail('invalid_argument', 'That agent capability is not available')
  }
  const memoryIds = [...(input.memoryIds ?? [])]
  const notes = await loadMemory(directory)
  for (const id of memoryIds) {
    if (!id || id.includes('/') || id.includes('\\') || id.includes('..')) {
      fail('invalid_argument', 'Memory id cannot contain a path')
    }
    if (!notes.some((entry) => entry.id === id)) {
      fail('not_found', `No memory entry ${id}`)
    }
  }
  const packets = await loadHandoffs(directory)
  let id = slug(task)
  let suffix = 2
  const taken = new Set(packets.map((packet) => packet.id))
  while (taken.has(id)) {
    id = `${slug(task)}-${suffix}`
    suffix += 1
  }
  const packet: HandoffPacket = {
    id,
    capabilityId: capability.id,
    task,
    memoryIds,
    state: 'proposed',
    exitCode: null,
    createdAt: clock()
  }
  packets.push(packet)
  await saveHandoffs(directory, packets)
  return packet
}

export async function rejectHandoff(directory: string, id: string): Promise<HandoffPacket> {
  const packets = await loadHandoffs(directory)
  const packet = packets.find((entry) => entry.id === id)
  if (!packet) {
    fail('not_found', `No handoff with id ${id}`)
  }
  if (packet.state !== 'proposed') {
    fail('invalid_argument', 'Only a proposed handoff can be rejected')
  }
  packet.state = 'rejected'
  await saveHandoffs(directory, packets)
  return packet
}
