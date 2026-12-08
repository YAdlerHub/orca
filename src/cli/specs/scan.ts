import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'
import type { CommandSpec } from '../discovery/command-spec'

export const SCAN_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['scan', 'list'],
    summary: 'List targets the owner has allowed for network scanners',
    usage: 'orca scan list [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: ['Reads ring/scan-allowlist.json. It does not run a scanner.'],
    examples: ['orca scan list']
  },
  {
    path: ['scan', 'allow'],
    summary: 'Allow one host, URL, or ARN for a later confirmed scan',
    usage: 'orca scan allow <target> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'target'],
    positionalArgs: ['target'],
    notes: [
      'Stores the exact string. A wildcard, a blank value, and shell punctuation are refused.',
      'Allowing a target does not run a scanner.'
    ],
    examples: ['orca scan allow https://example.com']
  },
  {
    path: ['scan', 'run'],
    summary: 'Run one installed scanner inside a workspace or against one allowlisted target',
    usage:
      'orca scan run --tool <gitleaks|semgrep|nuclei|amass|prowler> (--workspace <dir> | --target <value>) --confirm [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'tool', 'workspace', 'target', 'confirm'],
    booleanFlags: ['confirm'],
    notes: [
      'gitleaks and semgrep run only inside one workspace directory, with the process working directory set there. A filesystem root is refused.',
      'gitleaks uses --no-git so it does not walk a parent repository. semgrep turns metrics off.',
      'nuclei, amass, and prowler run only when --target matches the allowlist exactly and --confirm is set.',
      'prowler also requires an ARN, so a bare account scan is refused.',
      'A missing binary is an error. Nothing invents findings. The command is spawned directly, not through a shell.'
    ],
    examples: [
      'orca scan run --tool gitleaks --workspace . --confirm',
      'orca scan run --tool nuclei --target https://example.com --confirm'
    ]
  }
]
