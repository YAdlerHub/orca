import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'
import type { CommandSpec } from '../discovery/command-spec'

export const KNOWLEDGE_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['knowledge', 'index'],
    summary: 'Index text files in a directory into the profile database',
    usage: 'orca knowledge index --root <directory> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'root'],
    notes: [
      'Reads .md, .markdown, and .txt files. Skips node_modules, .git, and symbolic links.',
      'A later index replaces the previous one. The profile database must already exist.'
    ],
    examples: ['orca knowledge index --root ./notes']
  },
  {
    path: ['knowledge', 'search'],
    summary: 'Search indexed text by whole words',
    usage: 'orca knowledge search <text> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'text'],
    positionalArgs: ['text'],
    examples: ['orca knowledge search "pumping lemma"']
  }
]
