import { ipcMain } from 'electron'

import { BrowserTaskError, loadBrowserTask } from '../../../cli/ring/browser-task'
import type { DesktopBrowserTaskResult } from '../../../shared/ring/browser-task-desktop'

function textField(value: unknown, key: string): string {
  if (typeof value !== 'object' || value === null) {
    return ''
  }
  const field = Object.getOwnPropertyDescriptor(value, key)?.value
  return typeof field === 'string' ? field : ''
}

function confirmed(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  return Object.getOwnPropertyDescriptor(value, 'confirm')?.value === true
}

export function registerBrowserTaskHandlers(): void {
  ipcMain.handle(
    'browser-task:plan',
    async (_event, input: unknown): Promise<DesktopBrowserTaskResult> => {
      try {
        const task = await loadBrowserTask(process.cwd(), textField(input, 'file'))
        const run = confirmed(input)
        return {
          ok: true,
          run,
          message: run ? task.name : 'Confirm the browser task before it opens a page.',
          name: task.name,
          steps: run ? task.steps : []
        }
      } catch (error) {
        if (error instanceof BrowserTaskError) {
          return { ok: false, run: false, message: error.message, name: null, steps: [] }
        }
        throw error
      }
    }
  )
}
