import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { isRouteLabel, RouteError } from './route-policy'

export const COST_LEDGER_VERSION = 1

export type CostEntry = {
  id: string
  capabilityId: string
  amount: number
  unit: string
  at: string
}

function ledgerPath(directory: string): string {
  return join(directory, 'cost-ledger.json')
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = error.code
    return typeof code === 'string' ? code : undefined
  }
  return undefined
}

function isUnit(value: string): boolean {
  return /^[A-Za-z][A-Za-z0-9]{0,15}$/.test(value)
}

function parseLedger(text: string): CostEntry[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new RouteError('Cost ledger is not readable.')
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new RouteError('Cost ledger is not readable.')
  }
  const version = Object.getOwnPropertyDescriptor(parsed, 'version')?.value
  const entries = Object.getOwnPropertyDescriptor(parsed, 'entries')?.value
  if (version !== COST_LEDGER_VERSION || !Array.isArray(entries)) {
    throw new RouteError('Cost ledger is not readable.')
  }
  const safe: CostEntry[] = []
  for (const entry of entries) {
    if (typeof entry !== 'object' || entry === null) {
      throw new RouteError('Cost ledger is not readable.')
    }
    const id = Object.getOwnPropertyDescriptor(entry, 'id')?.value
    const capabilityId = Object.getOwnPropertyDescriptor(entry, 'capabilityId')?.value
    const amount = Object.getOwnPropertyDescriptor(entry, 'amount')?.value
    const unit = Object.getOwnPropertyDescriptor(entry, 'unit')?.value
    const at = Object.getOwnPropertyDescriptor(entry, 'at')?.value
    if (
      typeof id !== 'string' ||
      typeof capabilityId !== 'string' ||
      typeof amount !== 'number' ||
      typeof unit !== 'string' ||
      typeof at !== 'string' ||
      !Number.isFinite(amount) ||
      !isRouteLabel(capabilityId) ||
      !isUnit(unit)
    ) {
      throw new RouteError('Cost ledger is not readable.')
    }
    safe.push({ id, capabilityId, amount, unit, at })
  }
  return safe
}

export async function loadCostLedger(directory: string): Promise<CostEntry[]> {
  try {
    return parseLedger(await readFile(ledgerPath(directory), 'utf8'))
  } catch (error) {
    if (error instanceof RouteError) {
      throw error
    }
    if (errorCode(error) === 'ENOENT') {
      return []
    }
    throw new RouteError('Cost ledger is not readable.')
  }
}

export function parseSuppliedAmount(value: string): number {
  const text = value.trim()
  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    throw new RouteError('Amount must be a number you supply.')
  }
  const amount = Number(text)
  if (!Number.isFinite(amount)) {
    throw new RouteError('Amount must be a number you supply.')
  }
  return amount
}

export async function recordCost(
  directory: string,
  input: { capabilityId: string; amount: number; unit: string },
  at: string = new Date().toISOString()
): Promise<CostEntry> {
  if (!isRouteLabel(input.capabilityId) || !isUnit(input.unit) || !Number.isFinite(input.amount)) {
    throw new RouteError('Record a capability, a finite amount, and a short unit.')
  }
  const entries = await loadCostLedger(directory)
  const entry: CostEntry = {
    id: `cost-${entries.length + 1}`,
    capabilityId: input.capabilityId,
    amount: input.amount,
    unit: input.unit,
    at
  }
  await mkdir(directory, { recursive: true })
  await writeFile(
    ledgerPath(directory),
    `${JSON.stringify({ version: COST_LEDGER_VERSION, entries: [...entries, entry] }, null, 2)}\n`
  )
  return entry
}
