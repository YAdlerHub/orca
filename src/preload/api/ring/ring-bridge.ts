import { ipcRenderer } from 'electron'

import type {
  DesktopScanAllowlist,
  DesktopScanRequest,
  DesktopScanResult
} from '../../../shared/ring/scan-desktop'
import type {
  RingAskResult,
  RingStatusHandoff,
  RingStatusReport
} from '../../../shared/ring/ring-status-report'
import type { PreloadApi } from '../../api-types'

export const ringApi = {
  status: (): Promise<RingStatusReport> => ipcRenderer.invoke('ring:status'),
  registry: (): Promise<RingStatusReport> => ipcRenderer.invoke('ring:registry'),
  ask: (text: string): Promise<RingAskResult> => ipcRenderer.invoke('ring:ask', text),
  brief: (text: string): Promise<{ brief: string }> => ipcRenderer.invoke('ring:brief', text),
  proposeHandoff: (input: { capabilityId: string; task: string }): Promise<RingStatusHandoff> =>
    ipcRenderer.invoke('handoff:propose', input),
  approveHandoff: (id: string): Promise<RingStatusHandoff> =>
    ipcRenderer.invoke('handoff:approve', id),
  rejectHandoff: (id: string): Promise<RingStatusHandoff> =>
    ipcRenderer.invoke('handoff:reject', id),
  scanAllowlist: (): Promise<DesktopScanAllowlist> => ipcRenderer.invoke('scan:allowlist'),
  scanAllow: (target: string): Promise<DesktopScanAllowlist> =>
    ipcRenderer.invoke('scan:allow', target),
  scanRun: (input: DesktopScanRequest): Promise<DesktopScanResult> =>
    ipcRenderer.invoke('scan:run', input)
} satisfies PreloadApi['ring']
