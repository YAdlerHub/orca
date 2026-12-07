import { queryCapabilities } from './capability-probe'
import { loadCapabilities } from './capability-registry'
import { loadHandoffs } from './handoff-store'
import { loadMemory, searchMemory } from './memory-store'
import { loadRingNodes } from './ring-node-store'
import type { RingStatusMemory, RingStatusReport } from '../../shared/ring/ring-status-report'

function snippet(body: string): string {
  const line = body.replace(/\s+/g, ' ').trim()
  return line.length > 160 ? `${line.slice(0, 157)}...` : line
}

function toMemory(entry: {
  id: string
  namespace: string
  title: string
  body: string
}): RingStatusMemory {
  return {
    id: entry.id,
    namespace: entry.namespace,
    title: entry.title,
    snippet: snippet(entry.body)
  }
}

export async function collectRingStatus(directory: string): Promise<RingStatusReport> {
  const [nodes, capabilities, memory, handoffs] = await Promise.all([
    loadRingNodes(directory),
    loadCapabilities(directory),
    loadMemory(directory),
    loadHandoffs(directory)
  ])
  const notes = memory.map(toMemory)
  return {
    nodes: nodes.map((node) => ({
      id: node.id,
      label: node.label,
      kind: node.kind,
      health: node.health,
      endpoint: node.endpoint
    })),
    capabilities: capabilities.map((capability) => ({
      id: capability.id,
      nodeId: capability.nodeId,
      kind: capability.kind,
      title: capability.title,
      available: capability.available
    })),
    sessions: notes.filter((entry) => entry.namespace === 'sessions'),
    memory: notes.filter((entry) => entry.namespace !== 'sessions'),
    handoffs: handoffs.map((packet) => ({
      id: packet.id,
      state: packet.state,
      capabilityId: packet.capabilityId,
      task: packet.task,
      exitCode: packet.exitCode
    }))
  }
}

function line(parts: readonly string[]): string {
  return parts.filter((part) => part.length > 0).join('  ')
}

export async function askRing(directory: string, text: string) {
  const [capabilities, memory] = await Promise.all([
    loadCapabilities(directory),
    loadMemory(directory)
  ])
  return {
    capabilities: queryCapabilities(capabilities, text),
    memory: searchMemory(memory, text)
  }
}

export function formatRingStatus(report: RingStatusReport): string {
  const sections = [
    [
      'Nodes',
      report.nodes.map((node) =>
        line([node.id, node.kind, node.health, node.label, node.endpoint ?? ''])
      )
    ],
    [
      'Capabilities',
      report.capabilities.map((capability) =>
        line([capability.id, capability.available ? 'available' : 'unavailable', capability.title])
      )
    ],
    ['Sessions', report.sessions.map((entry) => line([entry.id, entry.title, entry.snippet]))],
    [
      'Memory',
      report.memory.map((entry) => line([entry.id, entry.namespace, entry.title, entry.snippet]))
    ],
    [
      'Handoffs',
      report.handoffs.map((packet) =>
        line([
          packet.id,
          packet.state,
          packet.capabilityId,
          packet.task,
          packet.exitCode === null ? '' : `exit ${packet.exitCode}`
        ])
      )
    ]
  ] as const
  return sections
    .map(([title, rows]) => `${title}\n${rows.length === 0 ? 'None.' : rows.join('\n')}`)
    .join('\n\n')
}
