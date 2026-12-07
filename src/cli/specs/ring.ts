import type { CommandSpec } from '../discovery/command-spec'
import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'

export const RING_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['ring', 'nodes'],
    summary: 'List computers registered with this Orca control plane',
    usage: 'orca ring nodes [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: [
      'Reads the node directory stored in this profile. It does not contact other machines.',
      'A local node is healthy. A remote node stays unchecked until a reachability check reports otherwise.'
    ],
    examples: ['orca ring nodes', 'orca ring nodes --json']
  },
  {
    path: ['ring', 'nodes', 'add'],
    summary: 'Register this computer or another machine in the node directory',
    usage:
      'orca ring nodes add --label <name> --kind <local|remote-server|ssh> [--endpoint <address>] [--os <name>] [--id <id>] [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'label', 'kind', 'endpoint', 'os', 'id'],
    notes: [
      '--kind local records this computer and marks it healthy.',
      '--kind remote-server or ssh requires --endpoint and is stored as unchecked.',
      'Unchecked means no reachability check has succeeded. It is not a healthy node.',
      'The directory file is not locked. Run one add or probe at a time.'
    ],
    examples: [
      'orca ring nodes add --label "This computer" --kind local',
      'orca ring nodes add --label "Dev box" --kind ssh --endpoint ssh://dev.example'
    ]
  },
  {
    path: ['ring', 'nodes', 'probe'],
    summary: 'Refresh one node in the directory',
    usage: 'orca ring nodes probe <id> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'id'],
    positionalArgs: ['id'],
    notes: [
      'A local node is marked healthy.',
      'A remote node is marked unchecked. This command does not open a connection, so it cannot mark a remote node healthy or down.'
    ],
    examples: ['orca ring nodes probe this-computer']
  }
]
