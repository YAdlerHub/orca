import { readFile, stat } from 'node:fs/promises'
import { isAbsolute, resolve } from 'node:path'

import { parse } from 'yaml'

import { normalizeBrowserNavigationUrl } from '../../shared/browser/navigation/browser-url'

export class BrowserTaskError extends Error {
  readonly code = 'invalid_argument' as const

  constructor(message: string) {
    super(message)
    this.name = 'BrowserTaskError'
  }
}

export type BrowserTaskStep = { kind: 'goto'; url: string } | { kind: 'snapshot' }

export type BrowserTask = {
  name: string
  steps: BrowserTaskStep[]
}

const MAX_BROWSER_TASK_BYTES = 64_000
const MAX_BROWSER_TASK_STEPS = 8

function field(value: unknown, key: string): unknown {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined
  }
  return Object.getOwnPropertyDescriptor(value, key)?.value
}

function requiredText(value: unknown, key: string, limit: number): string {
  const raw = field(value, key)
  if (typeof raw !== 'string') {
    throw new BrowserTaskError('A browser task field must be text.')
  }
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed.length > limit) {
    throw new BrowserTaskError('A browser task field is empty or too long.')
  }
  return trimmed
}

function httpUrl(raw: string): string {
  const normalized = normalizeBrowserNavigationUrl(raw)
  if (!normalized) {
    throw new BrowserTaskError('A browser task can open an http or https page.')
  }
  let url: URL
  try {
    url = new URL(normalized)
  } catch {
    throw new BrowserTaskError('A browser task can open an http or https page.')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new BrowserTaskError('A browser task can open an http or https page.')
  }
  if (url.username.length > 0 || url.password.length > 0) {
    throw new BrowserTaskError('A browser task URL cannot carry a password.')
  }
  return url.toString()
}

function parseStep(value: unknown): BrowserTaskStep {
  if (value === 'snapshot') {
    return { kind: 'snapshot' }
  }
  const goto = field(value, 'goto')
  const snapshot = field(value, 'snapshot')
  if (typeof goto === 'string' && snapshot === undefined) {
    return { kind: 'goto', url: httpUrl(goto) }
  }
  if (snapshot === true && goto === undefined) {
    return { kind: 'snapshot' }
  }
  throw new BrowserTaskError('A browser task step is one page open or one snapshot.')
}

export function parseBrowserTask(source: string): BrowserTask {
  let parsed: unknown
  try {
    parsed = parse(source, { maxAliasCount: 0, uniqueKeys: true })
  } catch {
    throw new BrowserTaskError('Browser task file is not readable YAML.')
  }
  const name = requiredText(parsed, 'name', 80)
  const steps = field(parsed, 'steps')
  if (!Array.isArray(steps) || steps.length === 0 || steps.length > MAX_BROWSER_TASK_STEPS) {
    throw new BrowserTaskError('A browser task needs 1 to 8 steps.')
  }
  return { name, steps: steps.map(parseStep) }
}

export async function loadBrowserTask(cwd: string, file: string): Promise<BrowserTask> {
  const trimmed = file.trim()
  if (!trimmed) {
    throw new BrowserTaskError('Name a browser task file.')
  }
  const path = isAbsolute(trimmed) ? trimmed : resolve(cwd, trimmed)
  try {
    const info = await stat(path)
    if (!info.isFile() || info.size > MAX_BROWSER_TASK_BYTES) {
      throw new BrowserTaskError('Browser task file is not readable YAML.')
    }
  } catch (error) {
    if (error instanceof BrowserTaskError) {
      throw error
    }
    throw new BrowserTaskError('Browser task file is not readable YAML.')
  }
  return parseBrowserTask(await readFile(path, 'utf8'))
}
