import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export class RouteError extends Error {
  readonly code = 'invalid_argument' as const

  constructor(message: string) {
    super(message)
    this.name = 'RouteError'
  }
}

export const ROUTE_POLICY_VERSION = 1

export type RouteRule = {
  match: string
  capabilityId: string
}

export type RouteCandidate = {
  id: string
}

function policyPath(directory: string): string {
  return join(directory, 'route-policy.json')
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = error.code
    return typeof code === 'string' ? code : undefined
  }
  return undefined
}

export function isRouteLabel(value: string): boolean {
  return value.length > 0 && value === value.trim() && !/[\0\r\n]/.test(value)
}

function parsePolicy(text: string): RouteRule[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new RouteError('Route policy is not readable.')
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new RouteError('Route policy is not readable.')
  }
  const version = Object.getOwnPropertyDescriptor(parsed, 'version')?.value
  const rules = Object.getOwnPropertyDescriptor(parsed, 'rules')?.value
  if (version !== ROUTE_POLICY_VERSION || !Array.isArray(rules)) {
    throw new RouteError('Route policy is not readable.')
  }
  const safe: RouteRule[] = []
  for (const entry of rules) {
    if (typeof entry !== 'object' || entry === null) {
      throw new RouteError('Route policy is not readable.')
    }
    const match = Object.getOwnPropertyDescriptor(entry, 'match')?.value
    const capabilityId = Object.getOwnPropertyDescriptor(entry, 'capabilityId')?.value
    if (typeof match !== 'string' || typeof capabilityId !== 'string') {
      throw new RouteError('Route policy is not readable.')
    }
    if (!isRouteLabel(match) || !isRouteLabel(capabilityId)) {
      throw new RouteError('Route policy is not readable.')
    }
    safe.push({ match, capabilityId })
  }
  return safe
}

export async function loadRoutePolicy(directory: string): Promise<RouteRule[]> {
  try {
    return parsePolicy(await readFile(policyPath(directory), 'utf8'))
  } catch (error) {
    if (error instanceof RouteError) {
      throw error
    }
    if (errorCode(error) === 'ENOENT') {
      return []
    }
    throw new RouteError('Route policy is not readable.')
  }
}

export async function setRouteRule(
  directory: string,
  match: string,
  capabilityId: string
): Promise<RouteRule[]> {
  if (!isRouteLabel(match) || !isRouteLabel(capabilityId)) {
    throw new RouteError('Name the query and the capability.')
  }
  const current = await loadRoutePolicy(directory)
  const next = [
    { match, capabilityId },
    ...current.filter((rule) => rule.match.toLowerCase() !== match.toLowerCase())
  ]
  await mkdir(directory, { recursive: true })
  await writeFile(
    policyPath(directory),
    `${JSON.stringify({ version: ROUTE_POLICY_VERSION, rules: next }, null, 2)}\n`
  )
  return next
}

export function chooseDefault(
  query: string,
  matches: readonly RouteCandidate[],
  rules: readonly RouteRule[]
): string | null {
  if (matches.length === 0) {
    return null
  }
  if (matches.length === 1) {
    return matches[0].id
  }
  const key = query.trim().toLowerCase()
  for (const rule of rules) {
    if (rule.match.trim().toLowerCase() !== key) {
      continue
    }
    if (matches.some((match) => match.id === rule.capabilityId)) {
      return rule.capabilityId
    }
  }
  return null
}
