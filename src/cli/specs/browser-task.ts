import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'
import type { CommandSpec } from '../discovery/command-spec'

export const BROWSER_TASK_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['browser-task', 'show'],
    summary: 'Show the pages a browser task would open',
    usage: 'orca browser-task show --file <path> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'file'],
    notes: ['Reads the task file. It does not open a page.'],
    examples: ['orca browser-task show --file task.yaml']
  },
  {
    path: ['browser-task', 'run'],
    summary: 'Open the task pages with the existing browser and take a snapshot',
    usage: 'orca browser-task run --file <path> --confirm [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'file', 'confirm'],
    booleanFlags: ['confirm'],
    notes: [
      'Steps are a page open or a snapshot. A script, a cookie change, and a file URL are refused.',
      'Page opens use the existing browser.goto call. Snapshots use the existing browser.snapshot call.',
      'Nothing runs until --confirm is set.'
    ],
    examples: ['orca browser-task run --file task.yaml --confirm']
  }
]
