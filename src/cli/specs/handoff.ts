import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'
import type { CommandSpec } from '../discovery/command-spec'

export const HANDOFF_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['handoff', 'list'],
    summary: 'List handoff packets',
    usage: 'orca handoff list [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: ['Reads ring/handoffs.json. It does not launch an agent.'],
    examples: ['orca handoff list']
  },
  {
    path: ['handoff', 'propose'],
    summary: 'Propose handing a task to an available agent capability',
    usage: 'orca handoff propose --capability <id> --task <text> [--memory <id>] [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'capability', 'task', 'memory'],
    notes: [
      'Propose does not launch the agent.',
      'The capability must already be an available agent. An unknown or unavailable capability is rejected and no packet is written.',
      'Approval is explicit. Nothing here skips the approval.'
    ],
    examples: ['orca handoff propose --capability agent:claude --task "Summarize the course note"']
  },
  {
    path: ['handoff', 'approve'],
    summary: 'Run the proposed agent and record its exit code',
    usage: 'orca handoff approve <id> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'id'],
    positionalArgs: ['id'],
    notes: [
      'Runs the capability command directly, not through a shell.',
      'The task and any cited memory are written to the process stdin. The packet is done only after exit 0. Any other exit is failed.',
      'This does not use the desktop agent-launch path. It runs the executable the registry recorded.'
    ],
    examples: ['orca handoff approve summarize-the-course-note']
  },
  {
    path: ['handoff', 'reject'],
    summary: 'Reject a proposed handoff without running it',
    usage: 'orca handoff reject <id> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'id'],
    positionalArgs: ['id'],
    notes: ['Only a proposed packet can be rejected.'],
    examples: ['orca handoff reject summarize-the-course-note']
  }
]
