import { join } from 'node:path'

import { getRequiredStringFlag } from '../arguments/flags'
import type { CommandHandler } from '../dispatch/dispatch'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import { queryCapabilities } from './capability-probe'
import { loadCapabilities } from './capability-registry'
import { loadCostLedger, parseSuppliedAmount, recordCost } from './cost-ledger'
import { chooseDefault, loadRoutePolicy, RouteError, setRouteRule } from './route-policy'

function ringDirectory(userDataPath: string): string {
  return join(userDataPath, 'ring')
}

function rethrow(error: unknown): never {
  if (error instanceof RouteError) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

export const ROUTE_HANDLERS: Record<string, CommandHandler> = {
  'route show': async ({ client, json }) => {
    try {
      const directory = ringDirectory(client.userDataPath)
      const rules = await loadRoutePolicy(directory)
      const costs = await loadCostLedger(directory)
      writeStdoutLine(json ? JSON.stringify({ rules, costs }, null, 2) : formatShow(rules, costs))
    } catch (error) {
      rethrow(error)
    }
  },
  'route set': async ({ client, flags, json }) => {
    try {
      const rules = await setRouteRule(
        ringDirectory(client.userDataPath),
        getRequiredStringFlag(flags, 'match'),
        getRequiredStringFlag(flags, 'capability')
      )
      writeStdoutLine(json ? JSON.stringify({ rules }, null, 2) : formatRules(rules))
    } catch (error) {
      rethrow(error)
    }
  },
  'route choose': async ({ client, flags, json }) => {
    try {
      const text = getRequiredStringFlag(flags, 'text')
      const directory = ringDirectory(client.userDataPath)
      const matches = queryCapabilities(await loadCapabilities(directory), text)
      const capabilityId = chooseDefault(text, matches, await loadRoutePolicy(directory))
      writeStdoutLine(
        json
          ? JSON.stringify(
              { capabilityId, matches: matches.map((capability) => capability.id) },
              null,
              2
            )
          : (capabilityId ?? 'No default.')
      )
    } catch (error) {
      rethrow(error)
    }
  },
  'route cost': async ({ client, flags, json }) => {
    try {
      const entry = await recordCost(ringDirectory(client.userDataPath), {
        capabilityId: getRequiredStringFlag(flags, 'capability'),
        amount: parseSuppliedAmount(getRequiredStringFlag(flags, 'amount')),
        unit: getRequiredStringFlag(flags, 'unit')
      })
      writeStdoutLine(
        json
          ? JSON.stringify({ entry }, null, 2)
          : `${entry.capabilityId}  ${entry.amount} ${entry.unit}`
      )
    } catch (error) {
      rethrow(error)
    }
  }
}

function formatRules(rules: readonly { match: string; capabilityId: string }[]): string {
  return rules.length === 0
    ? 'No route defaults.'
    : rules.map((rule) => `${rule.match}  ${rule.capabilityId}`).join('\n')
}

function formatShow(
  rules: readonly { match: string; capabilityId: string }[],
  costs: readonly { capabilityId: string; amount: number; unit: string }[]
): string {
  const costText =
    costs.length === 0
      ? 'No costs recorded.'
      : costs.map((entry) => `${entry.capabilityId}  ${entry.amount} ${entry.unit}`).join('\n')
  return `${formatRules(rules)}\n${costText}`
}
