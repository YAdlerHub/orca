import { join } from 'node:path'

import { getRequiredStringFlag } from '../arguments/flags'
import type { CommandHandler } from '../dispatch/dispatch'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import { WorkflowError } from './workflow-document'
import { runWorkflowFile } from './workflow-actions'
import { cancelWorkflow, loadWorkflowRuns, type WorkflowRun } from './workflow-run'

function ringDirectory(userDataPath: string): string {
  return join(userDataPath, 'ring')
}

function rethrow(error: unknown): never {
  if (error instanceof WorkflowError) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

function formatRun(run: WorkflowRun): string {
  return `${run.id} ${run.name} ${run.state} step ${run.step}${run.error ? ` ${run.error}` : ''}`
}

export const WORKFLOW_HANDLERS: Record<string, CommandHandler> = {
  'workflow list': async ({ client, json }) => {
    try {
      const runs = await loadWorkflowRuns(ringDirectory(client.userDataPath))
      writeStdoutLine(json ? JSON.stringify({ runs }, null, 2) : runs.map(formatRun).join('\n'))
    } catch (error) {
      rethrow(error)
    }
  },
  'workflow run': async ({ client, flags, cwd, json }) => {
    try {
      const run = await runWorkflowFile(
        ringDirectory(client.userDataPath),
        cwd,
        getRequiredStringFlag(flags, 'file')
      )
      writeStdoutLine(json ? JSON.stringify(run, null, 2) : formatRun(run))
    } catch (error) {
      rethrow(error)
    }
  },
  'workflow cancel': async ({ client, flags, json }) => {
    try {
      const run = await cancelWorkflow(
        ringDirectory(client.userDataPath),
        getRequiredStringFlag(flags, 'id')
      )
      writeStdoutLine(json ? JSON.stringify(run, null, 2) : formatRun(run))
    } catch (error) {
      rethrow(error)
    }
  }
}
