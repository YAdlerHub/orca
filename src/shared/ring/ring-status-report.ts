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
