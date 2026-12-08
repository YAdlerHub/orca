export type DesktopScanAllowlist = {
  targets: string[]
}

export type DesktopScanRequest = {
  tool: string
  workspace: string
  target: string
  confirm: boolean
}

export type DesktopScanResult = {
  ok: boolean
  message: string
}
