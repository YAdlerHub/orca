import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import type { CapabilityProbe } from './capability-probe'
import { declareCapability } from './capability-registry'
import { saveHandoffs } from './handoff-store'
import { addMemoryEntry, attachMemoryProfile } from './memory-store'
import { addRingNode } from './ring-node-store'
import { filterRingStatus } from '../../shared/ring/ring-status-report'
import { askRing, collectRingStatus } from './ring-status'

const clock = (): string => '2026-12-07T17:00:00.000Z'
let root: string | undefined
let directory: string | undefined

const probe: CapabilityProbe = {
  pathEnv: '',
  platform: 'linux',
  exists: async () => false
}

afterEach(async () => {
  if (root) {
    await rm(root, { recursive: true, force: true })
    root = undefined
    directory = undefined
  }
})

describe('ring status', () => {
  it('reports the stored node, capability, course note, session note, and handoff', async () => {
    root = await mkdtemp(join(tmpdir(), 'orca-ring-status-'))
    attachMemoryProfile(root)
    directory = join(root, 'ring')
    await addRingNode(directory, { label: 'This computer', kind: 'local', os: 'linux' }, clock)
    await declareCapability(
      directory,
      { id: 'nightly', kind: 'script', title: 'Nightly backup', command: 'backup-photos' },
      probe,
      'this-computer'
    )
    await addMemoryEntry(
      directory,
      {
        namespace: 'studies',
        title: 'Lecture 1',
        body: 'The halting problem is undecidable.',
        tags: ['course:comp-101']
      },
      clock
    )
    await addMemoryEntry(
      directory,
      { namespace: 'sessions', title: 'Exit cleanly', body: 'Exit cleanly\nexit 0' },
      clock
    )
    await saveHandoffs(directory, [
      {
        id: 'ship-the-note',
        capabilityId: 'agent:claude',
        task: 'Ship the note',
        memoryIds: [],
        state: 'done',
        exitCode: 0,
        createdAt: clock()
      }
    ])

    const report = await collectRingStatus(directory)
    expect(report.nodes.map((node) => [node.id, node.health])).toEqual([
      ['this-computer', 'healthy']
    ])
    expect(report.capabilities.find((entry) => entry.id === 'script:nightly')?.available).toBe(
      false
    )
    expect(report.memory.map((entry) => entry.id)).toEqual(['lecture-1'])
    expect(report.memory[0]?.snippet).toContain('halting problem')
    expect(report.sessions.map((entry) => entry.id)).toEqual(['exit-cleanly'])
    expect(report.handoffs.map((packet) => [packet.id, packet.state, packet.exitCode])).toEqual([
      ['ship-the-note', 'done', 0]
    ])

    const course = await askRing(directory, 'halting')
    expect(course.memory.map((entry) => entry.id)).toEqual(['lecture-1'])
    expect(course.capabilities).toEqual([])

    const filtered = filterRingStatus(
      {
        ...report,
        capabilities: [
          { id: 'tool:git', nodeId: 'this-computer', kind: 'tool', title: 'git', available: true },
          {
            id: 'tool:gitleaks',
            nodeId: 'this-computer',
            kind: 'tool',
            title: 'gitleaks',
            available: false
          }
        ]
      },
      'git'
    )
    expect(filtered.capabilities.map((entry) => entry.id)).toEqual(['tool:git'])
    expect(filtered.memory).toEqual([])
    expect(filtered.nodes.map((node) => node.id)).toEqual(['this-computer'])
  })
})
