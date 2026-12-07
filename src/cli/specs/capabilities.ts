import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'
import type { CommandSpec } from '../discovery/command-spec'

export const CAPABILITY_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['capabilities'],
    summary: 'List capabilities registered for the computers in this profile',
    usage: 'orca capabilities [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: [
      'Reads ring/capabilities.json. It does not probe PATH until `orca capabilities refresh`.',
      'An unavailable row was probed and the executable was absent. It is not a guess that the tool works.'
    ],
    examples: ['orca capabilities', 'orca capabilities --json']
  },
  {
    path: ['capabilities', 'refresh'],
    summary: 'Probe this computer for known agent CLIs and tools, and record each ring node',
    usage: 'orca capabilities refresh [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: [
      'Looks up claude, codex, gemini, git, gh, docker, gitleaks, semgrep, node, and pnpm on PATH.',
      'A missing executable is stored as unavailable.',
      'Each ring node becomes a machine capability. Only a healthy node is available.',
      'The probe runs on the computer where you run this command and is stored on the local node. Add that node first. Other machines are machine rows only; their tools are not scanned.',
      'Declared scripts, integrations, and subscriptions are kept.',
      'Refresh does not read subscription sign-in. Declare a subscription yourself, or leave it off the list.',
      'The directory file is not locked. Run one refresh or declare at a time.'
    ],
    examples: ['orca capabilities refresh']
  },
  {
    path: ['capabilities', 'query'],
    summary: 'Find registered capabilities whose id, title, or summary contain the words you type',
    usage: 'orca capabilities query <text> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'text'],
    positionalArgs: ['text'],
    notes: [
      'Matches whole words. A query of git hits tool:git and does not hit gitleaks or an unrelated script.',
      'No match prints an empty list.'
    ],
    examples: ['orca capabilities query git']
  },
  {
    path: ['capabilities', 'declare'],
    summary: 'Register a script, integration, or subscription the probe list does not know',
    usage:
      'orca capabilities declare --kind <script|integration|subscription> --id <id> --title <name> [--command <command>] [--summary <text>] [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'kind', 'id', 'title', 'command', 'summary'],
    notes: [
      'A script requires --command. An empty command is rejected.',
      'The command is marked available only when that file or PATH entry exists and is executable.',
      'A subscription or integration without a command is recorded and stays unavailable. Declaring it does not mean you are signed in.'
    ],
    examples: [
      'orca capabilities declare --kind script --id backup --title "Backup photos" --command backup-photos'
    ]
  }
]
