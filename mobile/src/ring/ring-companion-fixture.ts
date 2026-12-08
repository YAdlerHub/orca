import type { RingStatusReport } from '../../../src/shared/ring/ring-status-report'

/** Seeded report for a recording. The phone's own file replaces it when one is present. */
export const RING_COMPANION_FIXTURE: RingStatusReport = {
  nodes: [
    {
      id: 'this-computer',
      label: 'This computer',
      kind: 'local',
      health: 'healthy',
      endpoint: null
    }
  ],
  capabilities: [
    {
      id: 'agent:claude',
      nodeId: 'this-computer',
      kind: 'agent',
      title: 'Claude Code',
      available: true
    }
  ],
  sessions: [],
  memory: [
    {
      id: 'note-1',
      namespace: 'studies',
      title: 'Lecture',
      snippet: 'The pumping lemma separates regular languages.'
    }
  ],
  handoffs: [
    {
      id: 'ship',
      state: 'proposed',
      capabilityId: 'agent:claude',
      task: 'Ship the pumping note',
      exitCode: null
    }
  ]
}
