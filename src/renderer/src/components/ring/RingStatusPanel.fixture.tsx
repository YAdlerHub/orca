import { defineFixture } from '../../component-fixtures/component-fixture'
import type { RingStatusReport } from '../../../../shared/ring/ring-status-report'
import { RingStatusPanel } from './RingStatusPanel'

const seeded: RingStatusReport = {
  nodes: [
    {
      id: 'this-computer',
      label: 'This computer',
      kind: 'local',
      health: 'healthy',
      endpoint: null
    },
    {
      id: 'dev-box',
      label: 'Dev box',
      kind: 'ssh',
      health: 'unchecked',
      endpoint: 'ssh://dev.example'
    }
  ],
  capabilities: [
    {
      id: 'tool:git',
      nodeId: 'this-computer',
      kind: 'tool',
      title: 'git',
      available: true
    },
    {
      id: 'tool:gitleaks',
      nodeId: 'this-computer',
      kind: 'tool',
      title: 'gitleaks',
      available: false
    }
  ],
  sessions: [
    {
      id: 'exit-cleanly',
      namespace: 'sessions',
      title: 'Exit cleanly',
      snippet: 'Exit cleanly exit 0'
    }
  ],
  memory: [
    {
      id: 'lecture-1',
      namespace: 'studies',
      title: 'Lecture 1',
      snippet: 'The halting problem is undecidable.'
    }
  ],
  handoffs: [
    {
      id: 'ship-the-note',
      state: 'done',
      capabilityId: 'agent:claude',
      task: 'Ship the note',
      exitCode: 0
    }
  ]
}

export const populated = defineFixture({
  width: 720,
  render: () => <RingStatusPanel report={seeded} />
})

export const asked = defineFixture({
  width: 720,
  render: () => <RingStatusPanel report={seeded} />,
  interact: (frame) => {
    const input = frame.querySelector('input')
    if (!(input instanceof HTMLInputElement)) {
      throw new Error('missing ask box')
    }
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
    setter?.call(input, 'halting')
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }
})
