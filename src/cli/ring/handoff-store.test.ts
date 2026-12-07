import { access, chmod, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import type { CapabilityProbe } from './capability-probe'
import { refreshCapabilities } from './capability-registry'
import { approveHandoff } from './handoff-run'
import { loadHandoffs, proposeHandoff } from './handoff-store'
import { MemoryStoreError } from './memory-store'
import { addRingNode } from './ring-node-store'

const clock = (): string => '2026-12-07T16:30:00.000Z'
let directory: string | undefined
let bin: string | undefined
let previousPath: string | undefined

afterEach(async () => {
  if (previousPath === undefined) {
    delete process.env.PATH
  } else {
    process.env.PATH = previousPath
  }
  previousPath = undefined
  if (directory) {
    await rm(directory, { recursive: true, force: true })
    directory = undefined
  }
  if (bin) {
    await rm(bin, { recursive: true, force: true })
    bin = undefined
  }
})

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

describe('agent handoff', () => {
  it('runs an available agent and does not mark the packet done before a zero exit', async () => {
    directory = await mkdtemp(join(tmpdir(), 'orca-handoff-'))
    bin = await mkdtemp(join(tmpdir(), 'orca-handoff-bin-'))
    await writeFile(join(bin, 'claude'), '#!/bin/sh\nexit 0\n')
    await writeFile(join(bin, 'codex'), '#!/bin/sh\nexit 3\n')
    await chmod(join(bin, 'claude'), 0o755)
    await chmod(join(bin, 'codex'), 0o755)
    await addRingNode(directory, { label: 'This computer', kind: 'local', os: 'linux' })
    await refreshCapabilities(directory, probe(bin))

    await expect(
      proposeHandoff(directory, { capabilityId: 'agent:gemini', task: 'Missing agent' }, clock)
    ).rejects.toBeInstanceOf(MemoryStoreError)
    expect(await loadHandoffs(directory)).toEqual([])

    previousPath = process.env.PATH
    process.env.PATH = bin
    const proposed = await proposeHandoff(
      directory,
      { capabilityId: 'agent:claude', task: 'Ship the note' },
      clock
    )
    expect(proposed.state).toBe('proposed')
    const done = await approveHandoff(directory, proposed.id)
    expect(done.state).toBe('done')
    expect(done.exitCode).toBe(0)

    const failing = await proposeHandoff(
      directory,
      { capabilityId: 'agent:codex', task: 'Ship the other note' },
      clock
    )
    const failed = await approveHandoff(directory, failing.id)
    expect(failed.state).toBe('failed')
    expect(failed.exitCode).toBe(3)
  })
})
