import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { isSafeScanTarget, ScanRefused } from './scan-plan'

export const SCAN_ALLOWLIST_VERSION = 1

function allowlistPath(directory: string): string {
  return join(directory, 'scan-allowlist.json')
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = error.code
    return typeof code === 'string' ? code : undefined
  }
  return undefined
}

function parseAllowlist(text: string): string[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new ScanRefused('Scan allowlist is not readable.')
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new ScanRefused('Scan allowlist is not readable.')
  }
  const version = Object.getOwnPropertyDescriptor(parsed, 'version')?.value
  const targets = Object.getOwnPropertyDescriptor(parsed, 'targets')?.value
  if (version !== SCAN_ALLOWLIST_VERSION || !Array.isArray(targets)) {
    throw new ScanRefused('Scan allowlist is not readable.')
  }
  const safe: string[] = []
  for (const entry of targets) {
    if (typeof entry !== 'string' || !isSafeScanTarget(entry)) {
      throw new ScanRefused('Scan allowlist is not readable.')
    }
    safe.push(entry)
  }
  return safe
}

export async function loadScanAllowlist(directory: string): Promise<string[]> {
  try {
    return parseAllowlist(await readFile(allowlistPath(directory), 'utf8'))
  } catch (error) {
    if (error instanceof ScanRefused) {
      throw error
    }
    if (errorCode(error) === 'ENOENT') {
      return []
    }
    throw new ScanRefused('Scan allowlist is not readable.')
  }
}

export async function allowScanTarget(directory: string, target: string): Promise<string[]> {
  if (!isSafeScanTarget(target)) {
    throw new ScanRefused('Name one host, URL, or ARN.')
  }
  const current = await loadScanAllowlist(directory)
  const next = current.includes(target) ? current : [...current, target]
  await mkdir(directory, { recursive: true })
  await writeFile(
    allowlistPath(directory),
    `${JSON.stringify({ version: SCAN_ALLOWLIST_VERSION, targets: next }, null, 2)}\n`
  )
  return next
}
