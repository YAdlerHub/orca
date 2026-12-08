import { join } from 'node:path'

import { ipcMain } from 'electron'

import { WorkflowError } from '../../../cli/ring/workflow-document'
import { runWorkflowFile } from '../../../cli/ring/workflow-actions'
import { cancelWorkflow, loadWorkflowRuns } from '../../../cli/ring/workflow-run'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import type {
  DesktopWorkflowList,
  DesktopWorkflowResult
} from '../../../shared/ring/workflow-desktop'

function ringDirectory(): string {
  return join(getAppEnvironment().getPath('userData'), 'ring')
}

function textField(value: unknown, key: string): string {
  if (typeof value !== 'object' || value === null) {
    return ''
  }
  const field = Object.getOwnPropertyDescriptor(value, key)?.value
  return typeof field === 'string' ? field : ''
}

function message(error: unknown): string | null {
  return error instanceof WorkflowError ? error.message : null
}

export function registerWorkflowHandlers(): void {
  ipcMain.handle('workflow:list', async (): Promise<DesktopWorkflowList> => {
    return { runs: await loadWorkflowRuns(ringDirectory()) }
  })
  ipcMain.handle('workflow:run', async (_event, input: unknown): Promise<DesktopWorkflowResult> => {
    try {
      const run = await runWorkflowFile(ringDirectory(), process.cwd(), textField(input, 'file'))
      return {
        ok: run.state === 'succeeded',
        message: run.error ?? `${run.name} ${run.state}`,
        run
      }
    } catch (error) {
      const reason = message(error)
      if (reason) {
        return { ok: false, message: reason, run: null }
      }
      throw error
    }
  })
  ipcMain.handle('workflow:cancel', async (_event, id: unknown): Promise<DesktopWorkflowResult> => {
    if (typeof id !== 'string' || id.trim().length === 0) {
      return { ok: false, message: 'No workflow run with that id.', run: null }
    }
    try {
      const run = await cancelWorkflow(ringDirectory(), id)
      return { ok: true, message: `${run.name} cancelled`, run }
    } catch (error) {
      const reason = message(error)
      if (reason) {
        return { ok: false, message: reason, run: null }
      }
      throw error
    }
  })
}
