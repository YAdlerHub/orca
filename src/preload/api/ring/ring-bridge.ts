import { ipcRenderer } from 'electron'

import type { DesktopBrowserTaskResult } from '../../../shared/ring/browser-task-desktop'
import type {
  DesktopCostEntry,
  DesktopRouteChoice,
  DesktopRouteRule
} from '../../../shared/ring/route-desktop'
import type {
  DesktopScanAllowlist,
  DesktopScanRequest,
  DesktopScanResult
} from '../../../shared/ring/scan-desktop'
import type {
  DesktopWorkflowList,
  DesktopWorkflowResult
} from '../../../shared/ring/workflow-desktop'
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
    ipcRenderer.invoke('scan:run', input),
  routeShow: (): Promise<{ rules: DesktopRouteRule[]; costs: DesktopCostEntry[] }> =>
    ipcRenderer.invoke('route:show'),
  routeSet: (input: { match: string; capabilityId: string }): Promise<DesktopRouteRule[]> =>
    ipcRenderer.invoke('route:set', input),
  routeChoose: (text: string): Promise<DesktopRouteChoice> =>
    ipcRenderer.invoke('route:choose', text),
  routeCost: (input: {
    capabilityId: string
    amount: string
    unit: string
  }): Promise<DesktopCostEntry> => ipcRenderer.invoke('route:cost', input),
  workflowList: (): Promise<DesktopWorkflowList> => ipcRenderer.invoke('workflow:list'),
  workflowRun: (input: { file: string }): Promise<DesktopWorkflowResult> =>
    ipcRenderer.invoke('workflow:run', input),
  workflowCancel: (id: string): Promise<DesktopWorkflowResult> =>
    ipcRenderer.invoke('workflow:cancel', id),
  browserTaskPlan: (input: { file: string; confirm: boolean }): Promise<DesktopBrowserTaskResult> =>
    ipcRenderer.invoke('browser-task:plan', input)
} satisfies PreloadApi['ring']
