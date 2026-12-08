import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { recordCommandObservation } from './memory-observe'
import {
  addMemoryEntry,
  attachMemoryProfile,
  briefMemory,
  loadMemory,
  MemoryStoreError,
  searchMemory,
  searchStoredMemory
} from './memory-store'

const clock = (): string => '2026-12-07T16:00:00.000Z'
let root: string | undefined
let directory: string | undefined

afterEach(async () => {
  if (root) {
    await rm(root, { recursive: true, force: true })
    root = undefined
    directory = undefined
  }
})

async function freshRing(): Promise<string> {
  root = await mkdtemp(join(tmpdir(), 'orca-memory-'))
  attachMemoryProfile(root)
  directory = join(root, 'ring')
  mkdirSync(directory)
  return directory
}

describe('shared memory', () => {
  it('returns a course note for its own words and keeps a session note out of that namespace', async () => {
    directory = await freshRing()
    writeFileSync(
      join(directory, 'memory.json'),
      JSON.stringify({
        entries: [
          {
            id: 'imported-note',
            namespace: 'ops',
            title: 'Imported',
            body: 'Came from the json file',
            tags: [],
            createdAt: clock(),
            nodeId: null,
            agent: null,
            sessionId: null,
            exitCode: null
          }
        ]
      })
    )
    const sentence = 'The halting problem is undecidable for Turing machines.'
    const note = await addMemoryEntry(
      directory,
      {
        namespace: 'studies',
        title: 'Lecture 1',
        body: sentence,
        tags: ['course:comp-101']
      },
      clock
    )
    await addMemoryEntry(
      directory,
      {
        namespace: 'sessions',
        title: 'Agent exit',
        body: 'The halting problem came up in a session.'
      },
      clock
    )

    const hits = searchMemory(await loadMemory(directory), 'halting problem', {
      namespace: 'studies'
    })
    expect(hits.map((hit) => hit.id)).toEqual([note.id])
    expect(hits[0]?.snippet).toContain('halting problem is undecidable')
    expect(briefMemory(await loadMemory(directory), 'no such topic xyzzy')).toBe('')
    const stored = await loadMemory(directory)
    expect(stored.map((item) => item.id)).toContain('imported-note')
    expect(existsSync(join(directory, 'memory.json'))).toBe(false)
    const indexed = await searchStoredMemory(directory, 'halting problem', {
      namespace: 'studies'
    })
    expect(indexed.map((hit) => hit.id)).toEqual([note.id])
  })

  it('stores one note when the same title and body are saved twice', async () => {
    directory = await freshRing()
    const input = {
      namespace: 'studies' as const,
      title: 'Lecture 1',
      body: 'The halting problem is undecidable for Turing machines.'
    }
    const first = await addMemoryEntry(directory, input, clock)
    const second = await addMemoryEntry(directory, input, clock)
    expect(second.id).toBe(first.id)
    expect(await loadMemory(directory)).toHaveLength(1)
  })

  it('keeps a legacy file when its notes were not stored', async () => {
    directory = await freshRing()
    const legacy = join(directory, 'memory.json')
    writeFileSync(legacy, JSON.stringify({ entries: [{ title: 'no id' }, { id: 3 }] }))
    expect(await loadMemory(directory)).toEqual([])
    expect(existsSync(legacy)).toBe(true)
    writeFileSync(legacy, '{')
    expect(await loadMemory(directory)).toEqual([])
    expect(existsSync(legacy)).toBe(true)
  })

  it('rejects a path id and records only the exit code of a real process', async () => {
    directory = await freshRing()
    await expect(
      addMemoryEntry(
        directory,
        { id: '../secret', namespace: 'ops', title: 'Nope', body: 'x' },
        clock
      )
    ).rejects.toBeInstanceOf(MemoryStoreError)
    expect(await loadMemory(directory)).toEqual([])

    const observed = await recordCommandObservation(
      directory,
      {
        task: 'Exit cleanly',
        program: process.execPath,
        args: ['-e', 'process.exit(0)'],
        agent: 'stand-in'
      },
      clock
    )
    expect(observed.exitCode).toBe(0)
    expect(observed.body).toBe('Exit cleanly\nexit 0')
    expect(observed.namespace).toBe('sessions')
    const stored = await loadMemory(directory)
    expect(stored).toHaveLength(1)
    expect(stored[0]?.body).not.toContain('summary')
  })
})
