import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, it } from 'vitest'

import { parseWorkflow, WorkflowError } from './workflow-document'
import {
  cancelWorkflow,
  commitWorkflowRun,
  executeWorkflow,
  loadWorkflowRuns
} from './workflow-run'

const source = `name: Lecture notes
steps:
  - memory:
      namespace: studies
      title: Pumping lemma
      body: It separates regular languages.
  - handoff:
      capability: agent:claude
      task: Summarize the note
`

it('runs memory writes and handoff proposals, and stops when the run is cancelled', async () => {
  const document = parseWorkflow(source)
  expect(document.steps.map((step) => step.kind)).toEqual(['memory', 'handoff'])
  expect(() => parseWorkflow('name: Bad\nsteps:\n  - shell: rm -rf /\n')).toThrow(WorkflowError)
  expect(() => parseWorkflow('name: Loop\nanchor: &a [*a]\nsteps: []\n')).toThrow(WorkflowError)
  expect(() =>
    parseWorkflow(
      '%YAML 1.1\n---\nname: Merge\nsteps:\n  - memory:\n      <<: {namespace: ops, title: Hello, body: note}\n'
    )
  ).toThrow(WorkflowError)
  expect(() =>
    parseWorkflow(
      'name: Merge\nsteps:\n  - memory:\n      !!merge <<: {namespace: ops, title: Hello, body: note}\n'
    )
  ).toThrow(WorkflowError)

  const directory = await mkdtemp(join(tmpdir(), 'orca-workflow-'))
  const calls: string[] = []
  const succeeded = await executeWorkflow(directory, document, {
    writeMemory: async (step) => {
      calls.push(`memory:${step.title}`)
    },
    proposeHandoff: async (step) => {
      calls.push(`handoff:${step.capabilityId}`)
    }
  })
  expect(succeeded.state).toBe('succeeded')
  expect(calls).toEqual(['memory:Pumping lemma', 'handoff:agent:claude'])

  const titles: string[] = []
  const cancelled = await executeWorkflow(
    directory,
    parseWorkflow(
      'name: Stop\nsteps:\n  - memory:\n      namespace: ops\n      title: One\n      body: First\n  - memory:\n      namespace: ops\n      title: Two\n      body: Second\n'
    ),
    {
      writeMemory: async (step) => {
        titles.push(step.title)
        const running = (await loadWorkflowRuns(directory)).find((run) => run.name === 'Stop')
        if (running && step.title === 'One') {
          await cancelWorkflow(directory, running.id)
        }
      },
      proposeHandoff: async () => {
        calls.push('should-not-propose')
      }
    }
  )
  expect(cancelled.state).toBe('cancelled')
  expect(titles).toEqual(['One'])
  expect(calls).not.toContain('should-not-propose')

  const failed = await executeWorkflow(
    directory,
    parseWorkflow(
      'name: Fail\nsteps:\n  - memory:\n      namespace: ops\n      title: Boom\n      body: x\n  - handoff:\n      capability: agent:claude\n      task: later\n'
    ),
    {
      writeMemory: async () => {
        throw new Error('disk full')
      },
      proposeHandoff: async () => {
        calls.push('after-failure')
      }
    }
  )
  expect(failed.state).toBe('failed')
  expect(failed.error).toBe('disk full')
  expect(failed.step).toBe(0)
  expect(calls).not.toContain('after-failure')

  const kept = await commitWorkflowRun(directory, {
    id: 'wf-kept',
    name: 'Kept',
    state: 'running',
    step: 0,
    error: null
  })
  await cancelWorkflow(directory, kept.id)
  const replaced = await commitWorkflowRun(directory, { ...kept, state: 'succeeded', step: 2 })
  expect(replaced.state).toBe('cancelled')
  expect((await loadWorkflowRuns(directory)).find((item) => item.id === kept.id)?.state).toBe(
    'cancelled'
  )
})
