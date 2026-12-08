import { randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import { isAbsolute, join, resolve } from 'node:path'

import {
  parseWorkflow,
  WorkflowError,
  type WorkflowDocument,
  type WorkflowStep
} from './workflow-document'

export const WORKFLOW_RUN_VERSION = 1

export type WorkflowRunState = 'pending' | 'running' | 'succeeded' | 'failed' | 'cancelled'

export type WorkflowRun = {
  id: string
  name: string
  state: WorkflowRunState
  step: number
  error: string | null
}

export type WorkflowActions = {
  writeMemory: (step: Extract<WorkflowStep, { kind: 'memory' }>) => Promise<void>
  proposeHandoff: (step: Extract<WorkflowStep, { kind: 'handoff' }>) => Promise<void>
}

function storePath(directory: string): string {
  return join(directory, 'workflow-runs.json')
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = error.code
    return typeof code === 'string' ? code : undefined
  }
  return undefined
}

function isState(value: unknown): value is WorkflowRunState {
  return (
    value === 'pending' ||
    value === 'running' ||
    value === 'succeeded' ||
    value === 'failed' ||
    value === 'cancelled'
  )
}

function isRun(value: unknown): value is WorkflowRun {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const id = Object.getOwnPropertyDescriptor(value, 'id')?.value
  const name = Object.getOwnPropertyDescriptor(value, 'name')?.value
  const state = Object.getOwnPropertyDescriptor(value, 'state')?.value
  const step = Object.getOwnPropertyDescriptor(value, 'step')?.value
  const error = Object.getOwnPropertyDescriptor(value, 'error')?.value
  return (
    typeof id === 'string' &&
    typeof name === 'string' &&
    isState(state) &&
    typeof step === 'number' &&
    (error === null || typeof error === 'string')
  )
}

function parseStore(text: string): WorkflowRun[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new WorkflowError('Workflow runs are not readable.')
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new WorkflowError('Workflow runs are not readable.')
  }
  const version = Object.getOwnPropertyDescriptor(parsed, 'version')?.value
  const runs = Object.getOwnPropertyDescriptor(parsed, 'runs')?.value
  if (version !== WORKFLOW_RUN_VERSION || !Array.isArray(runs) || !runs.every(isRun)) {
    throw new WorkflowError('Workflow runs are not readable.')
  }
  return runs
}

const MAX_WORKFLOW_BYTES = 256_000

export async function loadWorkflowDocument(cwd: string, file: string): Promise<WorkflowDocument> {
  const trimmed = file.trim()
  if (!trimmed) {
    throw new WorkflowError('Name a workflow file.')
  }
  const path = isAbsolute(trimmed) ? trimmed : resolve(cwd, trimmed)
  try {
    const info = await stat(path)
    if (!info.isFile() || info.size > MAX_WORKFLOW_BYTES) {
      throw new WorkflowError('Workflow file is not readable YAML.')
    }
  } catch (error) {
    if (error instanceof WorkflowError) {
      throw error
    }
    throw new WorkflowError('Workflow file is not readable YAML.')
  }
  return parseWorkflow(await readFile(path, 'utf8'))
}

export async function loadWorkflowRuns(directory: string): Promise<WorkflowRun[]> {
  try {
    return parseStore(await readFile(storePath(directory), 'utf8'))
  } catch (error) {
    if (error instanceof WorkflowError) {
      throw error
    }
    if (errorCode(error) === 'ENOENT') {
      return []
    }
    throw new WorkflowError('Workflow runs are not readable.')
  }
}

let pendingWrite: Promise<void> = Promise.resolve()

function exclusive<T>(run: () => Promise<T>): Promise<T> {
  const result = pendingWrite.then(run, run)
  pendingWrite = result.then(
    () => undefined,
    () => undefined
  )
  return result
}

function isStopped(run: WorkflowRun): boolean {
  return run.state === 'cancelled' || run.state === 'failed'
}

async function saveWorkflowRuns(directory: string, runs: readonly WorkflowRun[]): Promise<void> {
  await mkdir(directory, { recursive: true })
  const temporary = join(
    directory,
    `.workflow-runs.${process.pid}.${randomBytes(4).toString('hex')}.json`
  )
  await writeFile(
    temporary,
    `${JSON.stringify({ version: WORKFLOW_RUN_VERSION, runs }, null, 2)}\n`
  )
  await rename(temporary, storePath(directory))
}

export async function commitWorkflowRun(
  directory: string,
  next: WorkflowRun
): Promise<WorkflowRun> {
  return exclusive(async () => {
    const runs = await loadWorkflowRuns(directory)
    const index = runs.findIndex((item) => item.id === next.id)
    const current = runs[index]
    if (current && isStopped(current)) {
      return current
    }
    if (current) {
      runs[index] = next
    } else {
      runs.push(next)
    }
    await saveWorkflowRuns(directory, runs)
    return next
  })
}

export async function cancelWorkflow(directory: string, id: string): Promise<WorkflowRun> {
  return exclusive(async () => {
    const runs = await loadWorkflowRuns(directory)
    const index = runs.findIndex((run) => run.id === id)
    const current = runs[index]
    if (!current) {
      throw new WorkflowError('No workflow run with that id.')
    }
    if (current.state !== 'pending' && current.state !== 'running') {
      throw new WorkflowError('Only a pending or running workflow can be cancelled.')
    }
    const next = { ...current, state: 'cancelled' as const }
    runs[index] = next
    await saveWorkflowRuns(directory, runs)
    return next
  })
}

export async function executeWorkflow(
  directory: string,
  document: WorkflowDocument,
  actions: WorkflowActions
): Promise<WorkflowRun> {
  const existing = await loadWorkflowRuns(directory)
  let run: WorkflowRun = {
    id: `wf-${existing.length + 1}`,
    name: document.name,
    state: 'pending',
    step: 0,
    error: null
  }
  run = await commitWorkflowRun(directory, run)
  run = await commitWorkflowRun(directory, { ...run, state: 'running' })
  for (const step of document.steps) {
    const latest = (await loadWorkflowRuns(directory)).find((item) => item.id === run.id)
    if (latest && isStopped(latest)) {
      return latest
    }
    try {
      await (step.kind === 'memory' ? actions.writeMemory(step) : actions.proposeHandoff(step))
    } catch (error) {
      return commitWorkflowRun(directory, {
        ...run,
        state: 'failed',
        error: error instanceof Error ? error.message : 'Workflow step failed.'
      })
    }
    run = await commitWorkflowRun(directory, { ...run, step: run.step + 1 })
    if (isStopped(run)) {
      return run
    }
  }
  return commitWorkflowRun(directory, { ...run, state: 'succeeded' })
}
