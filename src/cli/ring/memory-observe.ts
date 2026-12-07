import { runProcess } from '@orca/process-host'

import { addMemoryEntry, MemoryStoreError, type MemoryEntry } from './memory-store'

export async function recordCommandObservation(
  directory: string,
  input: {
    task: string
    program: string
    args?: readonly string[]
    nodeId?: string | null
    agent?: string | null
    sessionId?: string | null
  },
  clock?: () => string
): Promise<MemoryEntry> {
  const task = input.task.trim()
  if (!task) {
    throw new MemoryStoreError('invalid_argument', 'Task is required')
  }
  const program = input.program.trim()
  if (!program || program.includes('..')) {
    throw new MemoryStoreError('invalid_argument', 'Command is required and cannot contain ..')
  }
  const result = await runProcess({
    program,
    args: input.args ? [...input.args] : [],
    timeoutMs: 15000
  })
  const exitCode = result.code
  return addMemoryEntry(
    directory,
    {
      namespace: 'sessions',
      title: task,
      body: `${task}\nexit ${exitCode === null ? 'none' : String(exitCode)}`,
      tags: ['session'],
      nodeId: input.nodeId,
      agent: input.agent,
      sessionId: input.sessionId,
      exitCode
    },
    clock
  )
}
