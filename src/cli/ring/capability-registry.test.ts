import { access, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { queryCapabilities, type CapabilityProbe } from './capability-probe'
import {
  declareCapability,
  ensureLocalNode,
  loadCapabilities,
  refreshCapabilities
} from './capability-registry'
import { addRingNode, RingNodeStoreError } from './ring-node-store'

let directory: string | undefined

afterEach(async () => {
  if (directory) {
    await rm(directory, { recursive: true, force: true })
    directory = undefined
  }
})

async function freshDirectory(): Promise<string> {
  directory = await mkdtemp(join(tmpdir(), 'orca-capabilities-'))
  return directory
}

function probe(pathEnv: string): CapabilityProbe {
  return {
    pathEnv,
    platform: 'linux',
    exists: async (candidate) => {
      try {
        await access(candidate)
        return true
      } catch {
        return false
      }
    }
  }
}

describe('capability registry', () => {
  it('records only the executables on PATH and ranks a git query away from an unrelated script', async () => {
    const root = await freshDirectory()
    const bin = await mkdtemp(join(tmpdir(), 'orca-capabilities-bin-'))
    try {
      await writeFile(join(bin, 'git'), '')
      await addRingNode(root, { label: 'This computer', kind: 'local', os: 'linux' })
      await addRingNode(root, { label: 'Dev box', kind: 'ssh', endpoint: 'ssh://dev.example' })

      const refreshed = await refreshCapabilities(root, probe(bin))
      const git = refreshed.find((entry) => entry.id === 'tool:git')
      const leaks = refreshed.find((entry) => entry.id === 'tool:gitleaks')
      const claude = refreshed.find((entry) => entry.id === 'agent:claude')
      expect(git).toMatchObject({ available: true, nodeId: 'this-computer', source: 'path' })
      expect(leaks).toMatchObject({ available: false, source: 'path' })
      expect(claude).toMatchObject({ available: false })
      expect(refreshed.find((entry) => entry.id === 'machine:this-computer')?.available).toBe(true)
      expect(refreshed.find((entry) => entry.id === 'machine:dev-box')?.available).toBe(false)

      await declareCapability(
        root,
        { id: 'nightly', kind: 'script', title: 'Nightly backup', command: 'backup-photos' },
        probe(bin),
        'this-computer'
      )
      await declareCapability(
        root,
        { id: 'github-copilot', kind: 'subscription', title: 'GitHub Copilot' },
        probe(bin),
        'this-computer'
      )
      const stored = await loadCapabilities(root)
      expect(stored.find((entry) => entry.id === 'script:nightly')).toMatchObject({
        available: false,
        source: 'declared'
      })
      expect(stored.find((entry) => entry.id === 'subscription:github-copilot')).toMatchObject({
        available: false,
        source: 'declared',
        command: null
      })
      const kept = await refreshCapabilities(root, probe(bin))
      expect(kept.find((entry) => entry.id === 'subscription:github-copilot')?.available).toBe(
        false
      )
      const matches = queryCapabilities(stored, 'git')
      expect(matches.map((entry) => entry.id)).toContain('tool:git')
      expect(matches.map((entry) => entry.id)).not.toContain('script:nightly')
      expect(queryCapabilities(stored, '')).toEqual([])
    } finally {
      await rm(bin, { recursive: true, force: true })
    }
  })

  it('adds this computer once, then lists the tools on PATH', async () => {
    const root = await freshDirectory()
    const bin = await mkdtemp(join(tmpdir(), 'orca-capabilities-bin-'))
    try {
      await writeFile(join(bin, 'git'), '')
      await ensureLocalNode(root, 'linux')
      await ensureLocalNode(root, 'linux')
      const git = (await refreshCapabilities(root, probe(bin))).find(
        (entry) => entry.id === 'tool:git'
      )
      expect(git).toMatchObject({ available: true, nodeId: 'this-computer', kind: 'tool' })
    } finally {
      await rm(bin, { recursive: true, force: true })
    }
  })

  it('rejects a script with an empty command and a refresh with no local node', async () => {
    const root = await freshDirectory()
    await expect(
      declareCapability(
        root,
        { id: 'backup', kind: 'script', title: 'Backup', command: '   ' },
        probe(''),
        'this-computer'
      )
    ).rejects.toBeInstanceOf(RingNodeStoreError)
    expect(await loadCapabilities(root)).toEqual([])
    await expect(refreshCapabilities(root, probe(''))).rejects.toBeInstanceOf(RingNodeStoreError)
    expect(await loadCapabilities(root)).toEqual([])
  })
})
