import { getRequiredStringFlag } from '../arguments/flags'
import { getBrowserCommandTarget } from '../browser/browser-command-target'
import type { CommandHandler } from '../dispatch/dispatch'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import type {
  BrowserGotoResult,
  BrowserSnapshotResult
} from '../../shared/browser/runtime/runtime-browser-contracts'
import { BrowserTaskError, loadBrowserTask, type BrowserTask } from './browser-task'

function rethrow(error: unknown): never {
  if (error instanceof BrowserTaskError) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

function formatTask(task: BrowserTask): string {
  const lines = task.steps.map((step) => (step.kind === 'goto' ? `goto ${step.url}` : 'snapshot'))
  return [`${task.name}`, ...lines].join('\n')
}

export const BROWSER_TASK_HANDLERS: Record<string, CommandHandler> = {
  'browser-task show': async ({ flags, cwd, json }) => {
    try {
      const task = await loadBrowserTask(cwd, getRequiredStringFlag(flags, 'file'))
      writeStdoutLine(json ? JSON.stringify(task, null, 2) : formatTask(task))
    } catch (error) {
      rethrow(error)
    }
  },
  'browser-task run': async ({ client, flags, cwd, json }) => {
    try {
      const task = await loadBrowserTask(cwd, getRequiredStringFlag(flags, 'file'))
      if (flags.get('confirm') !== true) {
        throw new BrowserTaskError('Confirm the browser task before it opens a page.')
      }
      const target = await getBrowserCommandTarget(flags, cwd, client)
      const lines = [task.name]
      for (const step of task.steps) {
        if (step.kind === 'goto') {
          const result = await client.call<BrowserGotoResult>(
            'browser.goto',
            { url: step.url, ...target },
            { timeoutMs: 60_000 }
          )
          lines.push(`${result.result.url} — ${result.result.title}`)
        } else {
          const result = await client.call<BrowserSnapshotResult>('browser.snapshot', target)
          lines.push(`${result.result.title} ${result.result.url}`)
        }
      }
      writeStdoutLine(json ? JSON.stringify({ name: task.name, lines }, null, 2) : lines.join('\n'))
    } catch (error) {
      rethrow(error)
    }
  }
}
