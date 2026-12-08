import { parseDocument, visit } from 'yaml'

export class WorkflowError extends Error {
  readonly code = 'invalid_argument' as const

  constructor(message: string) {
    super(message)
    this.name = 'WorkflowError'
  }
}

export type WorkflowNamespace = 'sessions' | 'studies' | 'ops'

export type WorkflowStep =
  | { kind: 'memory'; namespace: WorkflowNamespace; title: string; body: string }
  | { kind: 'handoff'; capabilityId: string; task: string }

export type WorkflowDocument = {
  name: string
  steps: WorkflowStep[]
}

function field(value: unknown, key: string): unknown {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined
  }
  return Object.getOwnPropertyDescriptor(value, key)?.value
}

function requiredText(value: unknown, key: string, limit: number): string {
  const raw = field(value, key)
  if (typeof raw !== 'string') {
    throw new WorkflowError('A workflow field must be text.')
  }
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed.length > limit) {
    throw new WorkflowError('A workflow field is empty or too long.')
  }
  return trimmed
}

function parseStep(value: unknown): WorkflowStep {
  const memory = field(value, 'memory')
  const handoff = field(value, 'handoff')
  if (memory !== undefined && handoff === undefined) {
    const namespace = requiredText(memory, 'namespace', 16)
    if (namespace !== 'sessions' && namespace !== 'studies' && namespace !== 'ops') {
      throw new WorkflowError('Memory namespace must be sessions, studies, or ops.')
    }
    return {
      kind: 'memory',
      namespace,
      title: requiredText(memory, 'title', 200),
      body: requiredText(memory, 'body', 4000)
    }
  }
  if (handoff !== undefined && memory === undefined) {
    return {
      kind: 'handoff',
      capabilityId: requiredText(handoff, 'capability', 120),
      task: requiredText(handoff, 'task', 4000)
    }
  }
  throw new WorkflowError('A workflow step is one memory write or one handoff.')
}

function nodeField(value: unknown, key: string): unknown {
  if (typeof value !== 'object' || value === null) {
    return undefined
  }
  return Object.getOwnPropertyDescriptor(value, key)?.value
}

function hasMergeKey(pair: unknown): boolean {
  const key = nodeField(pair, 'key')
  const tag = nodeField(key, 'tag')
  const value = nodeField(key, 'value')
  return value === '<<' || (typeof tag === 'string' && tag.endsWith(':merge'))
}

export function parseWorkflow(source: string): WorkflowDocument {
  let parsed: unknown
  try {
    const document = parseDocument(source, {
      maxAliasCount: 0,
      uniqueKeys: true,
      merge: false,
      version: '1.2',
      schema: 'core'
    })
    if (document.errors.length > 0) {
      throw new WorkflowError('Workflow file is not readable YAML.')
    }
    visit(document, {
      Pair(_key, pair) {
        if (hasMergeKey(pair)) {
          throw new WorkflowError('A workflow file cannot use a merge key.')
        }
      }
    })
    parsed = document.toJS()
  } catch (error) {
    if (error instanceof WorkflowError) {
      throw error
    }
    throw new WorkflowError('Workflow file is not readable YAML.')
  }
  const name = requiredText(parsed, 'name', 80)
  const steps = field(parsed, 'steps')
  if (!Array.isArray(steps) || steps.length === 0 || steps.length > 32) {
    throw new WorkflowError('A workflow needs 1 to 32 steps.')
  }
  return { name, steps: steps.map(parseStep) }
}
