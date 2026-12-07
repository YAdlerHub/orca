import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'
import type { CommandSpec } from '../discovery/command-spec'

export const MEMORY_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['memory', 'add'],
    summary: 'File a note in shared memory',
    usage:
      'orca memory add --namespace <sessions|studies|ops> --title <title> --body <text> [--tag <tag>] [--id <id>] [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'namespace', 'title', 'body', 'tag', 'id'],
    notes: [
      'Studies is the course-notes namespace. A session observation uses sessions.',
      'An id cannot contain a path. The file is not locked. Run one add or observe at a time.'
    ],
    examples: [
      'orca memory add --namespace studies --tag course:comp-101 --title "Lecture 1" --body "The halting problem is undecidable."'
    ]
  },
  {
    path: ['memory', 'search'],
    summary: 'Find notes by whole words, optionally inside one namespace or tag',
    usage: 'orca memory search <text> [--namespace <sessions|studies|ops>] [--tag <tag>] [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'text', 'namespace', 'tag'],
    positionalArgs: ['text'],
    notes: [
      'An empty query returns nothing. A namespace limit does not return notes from the other namespaces.'
    ],
    examples: ['orca memory search "halting problem" --namespace studies']
  },
  {
    path: ['memory', 'brief'],
    summary: 'Print the short extract a launch can inject for a task',
    usage: 'orca memory brief --task <text> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'task'],
    notes: ['The brief is a search extract. It does not call a model. No match prints no brief.'],
    examples: ['orca memory brief --task "halting problem"']
  },
  {
    path: ['memory', 'observe'],
    summary: 'Run a command and store its task and exit code as a session observation',
    usage:
      'orca memory observe --task <text> --command <program> [--arg <arg>] [--agent <name>] [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'task', 'command', 'arg', 'agent'],
    notes: [
      'The observation body is the task plus the exit code. It does not invent a summary of what the program did.',
      'The program is executed directly, not through a shell. A command containing .. is rejected.'
    ],
    examples: ['orca memory observe --task "Check the tool" --command /bin/true']
  }
]
