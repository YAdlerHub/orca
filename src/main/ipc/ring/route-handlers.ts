import { join } from 'node:path'

import { ipcMain } from 'electron'

import { queryCapabilities } from '../../../cli/ring/capability-probe'
import { loadCapabilities } from '../../../cli/ring/capability-registry'
import { loadCostLedger, parseSuppliedAmount, recordCost } from '../../../cli/ring/cost-ledger'
import {
  chooseDefault,
  loadRoutePolicy,
  RouteError,
  setRouteRule
} from '../../../cli/ring/route-policy'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import type {
  DesktopCostEntry,
  DesktopRouteChoice,
  DesktopRouteRule
} from '../../../shared/ring/route-desktop'

function ringDirectory(): string {
  return join(getAppEnvironment().getPath('userData'), 'ring')
}

function textField(value: unknown, key: string): string {
  if (typeof value !== 'object' || value === null) {
    return ''
  }
  const field = Object.getOwnPropertyDescriptor(value, key)?.value
  return typeof field === 'string' ? field : ''
}

export function registerRouteHandlers(): void {
  ipcMain.handle(
    'route:show',
    async (): Promise<{
      rules: DesktopRouteRule[]
      costs: DesktopCostEntry[]
    }> => {
      const directory = ringDirectory()
      return { rules: await loadRoutePolicy(directory), costs: await loadCostLedger(directory) }
    }
  )
  ipcMain.handle('route:set', async (_event, input: unknown): Promise<DesktopRouteRule[]> => {
    if (typeof input !== 'object' || input === null) {
      throw new RouteError('Name the query and the capability.')
    }
    return setRouteRule(
      ringDirectory(),
      textField(input, 'match'),
      textField(input, 'capabilityId')
    )
  })
  ipcMain.handle('route:choose', async (_event, text: unknown): Promise<DesktopRouteChoice> => {
    const query = typeof text === 'string' ? text : ''
    const directory = ringDirectory()
    const matches = queryCapabilities(await loadCapabilities(directory), query)
    return { capabilityId: chooseDefault(query, matches, await loadRoutePolicy(directory)) }
  })
  ipcMain.handle('route:cost', async (_event, input: unknown): Promise<DesktopCostEntry> => {
    if (typeof input !== 'object' || input === null) {
      throw new RouteError('Record a capability, a finite amount, and a short unit.')
    }
    return recordCost(ringDirectory(), {
      capabilityId: textField(input, 'capabilityId'),
      amount: parseSuppliedAmount(textField(input, 'amount')),
      unit: textField(input, 'unit')
    })
  })
}
