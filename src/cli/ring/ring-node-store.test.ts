import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { addRingNode, loadRingNodes, probeRingNode, RingNodeStoreError } from './ring-node-store'

const clock = (): string => '2026-12-07T14:00:00.000Z'

let directory: string | undefined

afterEach(async () => {
  if (directory) {
    await rm(directory, { recursive: true, force: true })
    directory = undefined
  }
})

async function freshDirectory(): Promise<string> {
  directory = await mkdtemp(join(tmpdir(), 'orca-ring-nodes-'))
  return directory
}

describe('ring node directory', () => {
  it('keeps a local node healthy and a remote node unchecked until a check succeeds', async () => {
    const root = await freshDirectory()
    const home = await addRingNode(
      root,
      { label: 'This computer', kind: 'local', os: 'linux' },
      clock
    )
    const box = await addRingNode(
      root,
      { label: 'Dev box', kind: 'ssh', endpoint: 'ssh://dev.example' },
      clock
    )

    expect(home).toEqual({
      id: 'this-computer',
      label: 'This computer',
      kind: 'local',
      endpoint: null,
      os: 'linux',
      lastSeenAt: '2026-12-07T14:00:00.000Z',
      health: 'healthy'
    })
    expect(box.health).toBe('unchecked')
    expect(box.lastSeenAt).toBeNull()

    const listed = await loadRingNodes(root)
    expect(listed.map((node) => node.id)).toEqual(['this-computer', 'dev-box'])

    const unchecked = await probeRingNode(root, box.id, undefined, clock)
    expect(unchecked.health).toBe('unchecked')

    const down = await probeRingNode(root, box.id, false, clock)
    expect(down.health).toBe('down')
    expect(down.lastSeenAt).toBeNull()

    const healthy = await probeRingNode(root, box.id, true, clock)
    expect(healthy.health).toBe('healthy')
    expect(healthy.lastSeenAt).toBe('2026-12-07T14:00:00.000Z')

    const reread = await loadRingNodes(root)
    expect(reread.find((node) => node.id === box.id)?.health).toBe('healthy')
    expect(reread.find((node) => node.id === home.id)?.health).toBe('healthy')
  })

  it('refuses a remote node without an endpoint and does not mark a missing node healthy', async () => {
    const root = await freshDirectory()
    await expect(
      addRingNode(root, { label: 'Nowhere', kind: 'remote-server' }, clock)
    ).rejects.toBeInstanceOf(RingNodeStoreError)
    await expect(probeRingNode(root, 'missing', true, clock)).rejects.toMatchObject({
      code: 'not_found'
    })
    expect(await loadRingNodes(root)).toEqual([])
  })
})
