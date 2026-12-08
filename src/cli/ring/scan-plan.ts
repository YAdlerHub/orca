import { parse } from 'node:path'

export class ScanRefused extends Error {
  readonly code = 'invalid_argument' as const

  constructor(message: string) {
    super(message)
    this.name = 'ScanRefused'
  }
}

const WORKSPACE_TOOLS = ['gitleaks', 'semgrep'] as const
const TARGET_TOOLS = ['nuclei', 'amass', 'prowler'] as const

export type ScanTool = (typeof WORKSPACE_TOOLS)[number] | (typeof TARGET_TOOLS)[number]

export type ScanPlan = {
  tool: ScanTool
  program: string
  args: string[]
  cwd: string
}

export type ScanRequest = {
  tool: string
  confirm: boolean
  workspacePath?: string
  workspaceIsDirectory?: boolean
  target?: string
  allowlist: readonly string[]
  cwd: string
}

export function isFilesystemRoot(resolved: string): boolean {
  return resolved === parse(resolved).root
}

export function isSafeScanTarget(target: string): boolean {
  if (target.length === 0 || target !== target.trim()) {
    return false
  }
  if (target.includes('*') || target.includes('?')) {
    return false
  }
  return !/[\0\r\n;|&`$<>]/.test(target)
}

function workspaceTool(tool: string): tool is (typeof WORKSPACE_TOOLS)[number] {
  return tool === 'gitleaks' || tool === 'semgrep'
}

function targetTool(tool: string): tool is (typeof TARGET_TOOLS)[number] {
  return tool === 'nuclei' || tool === 'amass' || tool === 'prowler'
}

function workspaceArgs(tool: (typeof WORKSPACE_TOOLS)[number]): string[] {
  if (tool === 'gitleaks') {
    return ['detect', '--no-git', '--source', '.', '--redact']
  }
  return ['scan', '--quiet', '--metrics=off', '.']
}

function targetArgs(tool: (typeof TARGET_TOOLS)[number], target: string): string[] {
  if (tool === 'nuclei') {
    return ['-u', target, '-silent', '-no-interactsh']
  }
  if (tool === 'amass') {
    return ['enum', '-passive', '-d', target]
  }
  return ['aws', '--resource-arn', target]
}

function planWorkspace(tool: (typeof WORKSPACE_TOOLS)[number], request: ScanRequest): ScanPlan {
  if (request.target) {
    throw new ScanRefused('gitleaks and semgrep do not take a network target.')
  }
  const workspace = request.workspacePath ?? ''
  if (
    workspace.length === 0 ||
    request.workspaceIsDirectory !== true ||
    isFilesystemRoot(workspace)
  ) {
    throw new ScanRefused('Scan one workspace directory, not a filesystem root.')
  }
  return { tool, program: tool, args: workspaceArgs(tool), cwd: workspace }
}

function requireTarget(request: ScanRequest): string {
  if (request.workspacePath) {
    throw new ScanRefused('nuclei, amass, and prowler do not scan a workspace.')
  }
  const target = request.target ?? ''
  if (target.includes('*') || target.includes('?')) {
    throw new ScanRefused('Refusing a wildcard target.')
  }
  if (!isSafeScanTarget(target)) {
    throw new ScanRefused('Name one host, URL, or ARN.')
  }
  if (!request.allowlist.includes(target)) {
    throw new ScanRefused(`${target} is not on the scan allowlist.`)
  }
  return target
}

function planTarget(tool: (typeof TARGET_TOOLS)[number], request: ScanRequest): ScanPlan {
  const target = requireTarget(request)
  if (tool === 'prowler' && !target.startsWith('arn:')) {
    throw new ScanRefused(
      'prowler only runs against an allowlisted ARN, so it cannot scan a whole account.'
    )
  }
  if (isFilesystemRoot(request.cwd)) {
    throw new ScanRefused('Scan one workspace directory, not a filesystem root.')
  }
  return { tool, program: tool, args: targetArgs(tool, target), cwd: request.cwd }
}

export function planScan(request: ScanRequest): ScanPlan {
  if (!request.confirm) {
    throw new ScanRefused('Pass --confirm to run this scan.')
  }
  if (workspaceTool(request.tool)) {
    return planWorkspace(request.tool, request)
  }
  if (targetTool(request.tool)) {
    return planTarget(request.tool, request)
  }
  throw new ScanRefused('Scan tool must be gitleaks, semgrep, nuclei, amass, or prowler.')
}
