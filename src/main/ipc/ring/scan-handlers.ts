import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

import { ipcMain } from 'electron'

import { loadScanAllowlist } from '../../../cli/ring/scan-allowlist'
import { ScanRefused } from '../../../cli/ring/scan-plan'
import { rememberScanTarget, runDesktopScan } from '../../../cli/ring/scan-run'
import { getAppEnvironment } from '../../../shared/app-lifecycle/app-environment'
import type { DesktopScanAllowlist, DesktopScanResult } from '../../../shared/ring/scan-desktop'

function ringDirectory(): string {
  return join(getAppEnvironment().getPath('userData'), 'ring')
}

export function registerScanHandlers(): void {
  ipcMain.handle('scan:allowlist', async (): Promise<DesktopScanAllowlist> => {
    return { targets: await loadScanAllowlist(ringDirectory()) }
  })
  ipcMain.handle('scan:allow', async (_event, target: unknown): Promise<DesktopScanAllowlist> => {
    if (typeof target !== 'string') {
      throw new ScanRefused('Name one host, URL, or ARN.')
    }
    return { targets: await rememberScanTarget(ringDirectory(), target) }
  })
  ipcMain.handle('scan:run', async (_event, input: unknown): Promise<DesktopScanResult> => {
    const directory = ringDirectory()
    await mkdir(directory, { recursive: true })
    try {
      const message = await runDesktopScan(directory, input, process.cwd())
      return { ok: true, message }
    } catch (error) {
      if (error instanceof ScanRefused) {
        return { ok: false, message: error.message }
      }
      throw error
    }
  })
}
