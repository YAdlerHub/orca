export type DesktopWorkflowState = 'pending' | 'running' | 'succeeded' | 'failed' | 'cancelled'

export type DesktopWorkflowRun = {
  id: string
  name: string
  state: DesktopWorkflowState
  step: number
  error: string | null
}

export type DesktopWorkflowList = {
  runs: DesktopWorkflowRun[]
}

export type DesktopWorkflowResult = {
  ok: boolean
  message: string
  run: DesktopWorkflowRun | null
}
