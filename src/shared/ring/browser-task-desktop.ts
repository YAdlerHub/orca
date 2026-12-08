export type DesktopBrowserTaskStep = { kind: 'goto'; url: string } | { kind: 'snapshot' }

export type DesktopBrowserTaskResult = {
  ok: boolean
  run: boolean
  message: string
  name: string | null
  steps: DesktopBrowserTaskStep[]
}
