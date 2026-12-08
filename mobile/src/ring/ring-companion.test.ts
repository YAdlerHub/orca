import { expect, it } from 'vitest'

import { companionReport, decideHandoff, searchCompanion } from './ring-companion'
import type { RingStatusReport } from '../../../src/shared/ring/ring-status-report'

const report: RingStatusReport = {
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
      task: 'Ship the note',
      exitCode: null
    },
    {
      id: 'done-one',
      state: 'done',
      capabilityId: 'agent:claude',
      task: 'Already finished',
      exitCode: 0
    }
  ]
}

it('finds a memory note by its words and leaves an unrelated query empty', () => {
  expect(searchCompanion(report, 'pumping lemma').memory.map((entry) => entry.id)).toEqual([
    'note-1'
  ])
  expect(searchCompanion(report, 'unrelated').memory).toEqual([])
})

it('keeps a complete report and drops one that omits notes or handoffs', () => {
  expect(companionReport(report)?.handoffs.map((handoff) => handoff.id)).toEqual([
    'ship',
    'done-one'
  ])
  expect(companionReport({ nodes: report.nodes })).toBeNull()
})

it('approves only a proposed handoff', () => {
  const approved = decideHandoff(report, 'ship', 'approve')
  expect(approved.handoffs.map((handoff) => handoff.state)).toEqual(['approved', 'done'])
  const again = decideHandoff(approved, 'done-one', 'reject')
  expect(again.handoffs.map((handoff) => handoff.state)).toEqual(['approved', 'done'])
})
