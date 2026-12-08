import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'
import type { CommandSpec } from '../discovery/command-spec'

export const WORKFLOW_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['workflow', 'list'],
    summary: 'List workflow runs and their states',
    usage: 'orca workflow list [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: ['Reads ring/workflow-runs.json. It does not start a run.'],
    examples: ['orca workflow list']
  },
  {
    path: ['workflow', 'run'],
    summary: 'Run a workflow file of memory writes and handoff proposals',
    usage: 'orca workflow run --file <path> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'file'],
    notes: [
      'Each step is one memory write or one handoff proposal. A shell, a command, and a YAML alias are refused.',
      'A handoff step only proposes. Approving it, which can launch an agent, stays on handoff approve.',
      'States are pending, running, succeeded, failed, and cancelled. A failed or cancelled run does not take later steps.'
    ],
    examples: ['orca workflow run --file notes.yaml']
  },
  {
    path: ['workflow', 'cancel'],
    summary: 'Cancel a pending or running workflow',
    usage: 'orca workflow cancel --id <id> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'id'],
    notes: ['A finished run stays finished.'],
    examples: ['orca workflow cancel --id wf-1']
  }
]
