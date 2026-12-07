import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { recordCommandObservation } from './memory-observe'
import {
  addMemoryEntry,
  briefMemory,
  loadMemory,
  MemoryStoreError,
  searchMemory
} from './memory-store'

const clock = (): string => '2026-12-07T16:00:00.000Z'
let directory: string | undefined

afterEach(async () => {
  if (directory) {
    await rm(directory, { recursive: true, force: true })
    directory = undefined
  }
})

describe('shared memory', () => {
  it('returns a course note for its own words and keeps a session note out of that namespace', async () => {
    directory = await mkdtemp(join(tmpdir(), 'orca-memory-'))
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
  })

  it('rejects a path id and records only the exit code of a real process', async () => {
    directory = await mkdtemp(join(tmpdir(), 'orca-memory-'))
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
