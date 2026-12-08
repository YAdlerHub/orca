import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'
import type { CommandSpec } from '../discovery/command-spec'

export const ROUTE_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['route', 'show'],
    summary: 'Show route defaults and the cost numbers recorded for them',
    usage: 'orca route show [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: [
      'Reads ring/route-policy.json and ring/cost-ledger.json.',
      'It does not call a model and it does not store an API key.'
    ],
    examples: ['orca route show']
  },
  {
    path: ['route', 'set'],
    summary: 'Pick the capability to use when a query matches more than one',
    usage: 'orca route set --match <text> --capability <id> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'match', 'capability'],
    notes: [
      'The match is the whole query, compared without regard to case.',
      'A single match needs no rule. Several matches use this rule only when the capability is one of them.'
    ],
    examples: ['orca route set --match git --capability tool:git']
  },
  {
    path: ['route', 'choose'],
    summary: 'Show the default capability for a query',
    usage: 'orca route choose <text> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'text'],
    positionalArgs: ['text'],
    notes: ['Uses the capability registry already on this computer. It does not launch a model.'],
    examples: ['orca route choose git']
  },
  {
    path: ['route', 'cost'],
    summary: 'Record a cost number the caller supplies',
    usage: 'orca route cost --capability <id> --amount <number> --unit <label> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'capability', 'amount', 'unit'],
    notes: [
      'Stores the amount and a short unit such as usd or tokens.',
      'It does not look up a price, call a provider, or keep an API key.'
    ],
    examples: ['orca route cost --capability tool:git --amount 0.02 --unit usd']
  }
]
