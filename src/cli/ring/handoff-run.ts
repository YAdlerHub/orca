import { runProcess } from '@orca/process-host'

import { loadCapabilities } from './capability-registry'
import { loadHandoffs, saveHandoffs, type HandoffPacket } from './handoff-store'
import { searchKnowledge } from './knowledge-store'
import { addMemoryEntry, briefMemory, loadMemory, MemoryStoreError } from './memory-store'

function fail(code: MemoryStoreError['code'], message: string): never {
  throw new MemoryStoreError(code, message)
}

export async function approveHandoff(directory: string, id: string): Promise<HandoffPacket> {
  const packets = await loadHandoffs(directory)
  const packet = packets.find((entry) => entry.id === id)
  if (!packet) {
    fail('not_found', `No handoff with id ${id}`)
  }
  if (packet.state !== 'proposed') {
    fail('invalid_argument', 'Only a proposed handoff can be approved')
  }
  const capability = (await loadCapabilities(directory)).find(
    (entry) => entry.id === packet.capabilityId
  )
  if (!capability || capability.kind !== 'agent' || !capability.available || !capability.command) {
    fail('invalid_argument', 'That agent capability is not available')
  }
  const command = capability.command
  packet.state = 'running'
  await saveHandoffs(directory, packets)
  const notes = await loadMemory(directory)
  const cited = packet.memoryIds
    .map((memoryId) => notes.find((entry) => entry.id === memoryId)?.body ?? '')
    .filter((body) => body.length > 0)
  const indexed = searchKnowledge(directory, packet.task, 'any')
    .map((hit) => `${hit.path}\n${hit.snippet}`)
    .join('\n')
  const brief = [briefMemory(notes, packet.task), indexed, ...cited]
    .filter((part) => part.length > 0)
    .join('\n')
  let exitCode: number | null = null
  try {
    const result = await runProcess({
      program: command,
      args: [],
      input: brief.length > 0 ? `${packet.task}\n${brief}` : packet.task,
      timeoutMs: 15000,
      env: process.env
    })
    exitCode = result.timedOut ? null : result.code
    packet.state = exitCode === 0 ? 'done' : 'failed'
  } catch {
    packet.state = 'failed'
    exitCode = null
  }
  packet.exitCode = exitCode
  await saveHandoffs(directory, packets)
  try {
    await addMemoryEntry(directory, {
      id: `handoff-${packet.id}`,
      namespace: 'sessions',
      title: packet.task,
      body: `${packet.task}\n${packet.capabilityId}\nexit ${packet.exitCode ?? 'none'}`,
      tags: ['handoff'],
      sessionId: packet.id,
      exitCode: packet.exitCode
    })
  } catch (error) {
    if (!(error instanceof MemoryStoreError)) {
      throw error
    }
  }
  return packet
}
