import { ipcRenderer } from 'electron'

import type { RingAskResult, RingStatusReport } from '../../../shared/ring/ring-status-report'
import type { PreloadApi } from '../../api-types'

export const ringApi = {
  status: (): Promise<RingStatusReport> => ipcRenderer.invoke('ring:status'),
  ask: (text: string): Promise<RingAskResult> => ipcRenderer.invoke('ring:ask', text)
} satisfies PreloadApi['ring']
