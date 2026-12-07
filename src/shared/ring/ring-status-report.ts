export type RingStatusNode = {
  id: string
  label: string
  kind: string
  health: string
  endpoint: string | null
}

export type RingStatusCapability = {
  id: string
  nodeId: string
  kind: string
  title: string
  available: boolean
}

export type RingStatusMemory = {
  id: string
  namespace: string
  title: string
  snippet: string
}

export type RingStatusHandoff = {
  id: string
  state: string
  capabilityId: string
  task: string
  exitCode: number | null
}

export type RingStatusReport = {
  nodes: RingStatusNode[]
  capabilities: RingStatusCapability[]
  sessions: RingStatusMemory[]
  memory: RingStatusMemory[]
  handoffs: RingStatusHandoff[]
}

export type RingAskResult = {
  capabilities: RingStatusCapability[]
  sessions: RingStatusMemory[]
  memory: RingStatusMemory[]
}

function tokens(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0)
}

function matches(value: string, wanted: readonly string[]): boolean {
  const haystack = new Set(tokens(value))
  return wanted.some((token) => haystack.has(token))
}

export function filterRingStatus(report: RingStatusReport, text: string): RingStatusReport {
  const wanted = tokens(text)
  if (wanted.length === 0) {
    return report
  }
  return {
    nodes: report.nodes,
    handoffs: report.handoffs,
    capabilities: report.capabilities.filter((entry) =>
      matches(`${entry.id} ${entry.title} ${entry.kind}`, wanted)
    ),
    sessions: report.sessions.filter((entry) =>
      matches(`${entry.id} ${entry.title} ${entry.snippet}`, wanted)
    ),
    memory: report.memory.filter((entry) =>
      matches(`${entry.id} ${entry.title} ${entry.snippet} ${entry.namespace}`, wanted)
    )
  }
}
