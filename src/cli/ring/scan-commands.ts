import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

import { getOptionalStringFlag, getRequiredStringFlag } from '../arguments/flags'
import type { CommandHandler } from '../dispatch/dispatch'
import { writeStdoutLine } from '../output/stdout-line'
import { RuntimeClientError } from '../runtime/connection/types'
import { allowScanTarget, loadScanAllowlist } from './scan-allowlist'
import { ScanRefused } from './scan-plan'
import { resolveScanWorkspace, runConfirmedScan } from './scan-run'

function ringDirectory(userDataPath: string): string {
  return join(userDataPath, 'ring')
}

function rethrow(error: unknown): never {
  if (error instanceof ScanRefused) {
    throw new RuntimeClientError(error.code, error.message)
  }
  throw error
}

function formatTargets(targets: readonly string[], json: boolean): string {
  if (json) {
    return JSON.stringify({ targets }, null, 2)
  }
  return targets.length === 0 ? 'No allowlisted targets.' : targets.join('\n')
}

export const SCAN_HANDLERS: Record<string, CommandHandler> = {
  'scan list': async ({ client, json }) => {
    try {
      const targets = await loadScanAllowlist(ringDirectory(client.userDataPath))
      writeStdoutLine(formatTargets(targets, json))
    } catch (error) {
      rethrow(error)
    }
  },
  'scan allow': async ({ client, flags, json }) => {
    try {
      const targets = await allowScanTarget(
        ringDirectory(client.userDataPath),
        getRequiredStringFlag(flags, 'target')
      )
      writeStdoutLine(formatTargets(targets, json))
    } catch (error) {
      rethrow(error)
    }
  },
  'scan run': async ({ client, flags, cwd, json }) => {
    try {
      const directory = ringDirectory(client.userDataPath)
      await mkdir(directory, { recursive: true })
      const workspaceFlag = getOptionalStringFlag(flags, 'workspace')
      const workspace = workspaceFlag ? await resolveScanWorkspace(cwd, workspaceFlag) : undefined
      const output = await runConfirmedScan(
        {
          tool: getRequiredStringFlag(flags, 'tool'),
          confirm: flags.get('confirm') === true,
          workspacePath: workspace?.path,
          workspaceIsDirectory: workspace?.isDirectory,
          target: getOptionalStringFlag(flags, 'target'),
          allowlist: await loadScanAllowlist(directory),
          cwd: directory
        },
        process.env
      )
      writeStdoutLine(
        json
          ? JSON.stringify(output, null, 2)
          : output.stdout.trim() || `Scan finished with exit ${output.code ?? 'none'}.`
      )
    } catch (error) {
      rethrow(error)
    }
  }
}
