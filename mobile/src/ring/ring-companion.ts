import {
  filterRingStatus,
  type RingStatusCapability,
  type RingStatusHandoff,
  type RingStatusMemory,
  type RingStatusNode,
  type RingStatusReport
} from '../../../src/shared/ring/ring-status-report'

export type CompanionDecision = 'approve' | 'reject'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function textOrNull(value: unknown): string | null | undefined {
  if (value === null) {
    return null
  }
  return typeof value === 'string' ? value : undefined
}

function exitCode(value: unknown): number | null | undefined {
  if (value === null) {
    return null
  }
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

function readRows<T>(
  value: unknown,
  read: (entry: Record<string, unknown>) => T | null
): T[] | null {
  if (!Array.isArray(value)) {
    return null
  }
  const rows: T[] = []
  for (const entry of value) {
    if (!isRecord(entry)) {
      return null
    }
    const row = read(entry)
    if (!row) {
      return null
    }
    rows.push(row)
  }
  return rows
}

function readNode(entry: Record<string, unknown>): RingStatusNode | null {
  const id = text(entry.id)
  const label = text(entry.label)
  const kind = text(entry.kind)
  const health = text(entry.health)
  const endpoint = textOrNull(entry.endpoint)
  if (!id || !label || !kind || !health || endpoint === undefined) {
    return null
  }
  return { id, label, kind, health, endpoint }
}

function readMemory(entry: Record<string, unknown>): RingStatusMemory | null {
  const id = text(entry.id)
  const namespace = text(entry.namespace)
  const title = text(entry.title)
  const snippet = text(entry.snippet)
  if (!id || !namespace || !title || snippet === null) {
    return null
  }
  return { id, namespace, title, snippet }
}

function readCapability(entry: Record<string, unknown>): RingStatusCapability | null {
  const id = text(entry.id)
  const nodeId = text(entry.nodeId)
  const kind = text(entry.kind)
  const title = text(entry.title)
  if (!id || !nodeId || !kind || !title || typeof entry.available !== 'boolean') {
    return null
  }
  return { id, nodeId, kind, title, available: entry.available }
}

function readHandoff(entry: Record<string, unknown>): RingStatusHandoff | null {
  const id = text(entry.id)
  const state = text(entry.state)
  const capabilityId = text(entry.capabilityId)
  const task = text(entry.task)
  const code = exitCode(entry.exitCode)
  if (!id || !state || !capabilityId || !task || code === undefined) {
    return null
  }
  return { id, state, capabilityId, task, exitCode: code }
}

export function companionReport(value: unknown): RingStatusReport | null {
  if (!isRecord(value)) {
    return null
  }
  const nodes = readRows(value.nodes, readNode)
  const capabilities = readRows(value.capabilities, readCapability)
  const sessions = readRows(value.sessions, readMemory)
  const memory = readRows(value.memory, readMemory)
  const handoffs = readRows(value.handoffs, readHandoff)
  if (!nodes || !capabilities || !sessions || !memory || !handoffs) {
    return null
  }
  return { nodes, capabilities, sessions, memory, handoffs }
}

/** Notes and capabilities whose words overlap the query. An empty query keeps the report. */
export function searchCompanion(report: RingStatusReport, text: string): RingStatusReport {
  return filterRingStatus(report, text)
}

/** Record the owner's decision. Only a proposed handoff changes. */
export function decideHandoff(
  report: RingStatusReport,
  id: string,
  decision: CompanionDecision
): RingStatusReport {
  return {
    ...report,
    handoffs: report.handoffs.map((handoff) => {
      if (handoff.id !== id || handoff.state !== 'proposed') {
        return handoff
      }
      return { ...handoff, state: decision === 'approve' ? 'approved' : 'rejected' }
    })
  }
}
