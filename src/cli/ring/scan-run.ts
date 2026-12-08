import { realpath, stat } from 'node:fs/promises'
import { isAbsolute, resolve } from 'node:path'

import { runProcess } from '@orca/process-host'

import { allowScanTarget, loadScanAllowlist } from './scan-allowlist'
import { planScan, ScanRefused, type ScanPlan, type ScanRequest } from './scan-plan'

export type ScanOutput = {
  code: number | null
  stdout: string
  stderr: string
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = error.code
    return typeof code === 'string' ? code : undefined
  }
  return undefined
}

function textField(value: unknown, key: string): string {
  if (typeof value !== 'object' || value === null) {
    return ''
  }
  const field = Object.getOwnPropertyDescriptor(value, key)?.value
  return typeof field === 'string' ? field : ''
}

export async function resolveScanWorkspace(
  baseCwd: string,
  workspace: string
): Promise<{ path: string; isDirectory: boolean }> {
  const absolute = isAbsolute(workspace) ? workspace : resolve(baseCwd, workspace)
  try {
    const path = await realpath(absolute)
    const info = await stat(path)
    return { path, isDirectory: info.isDirectory() }
  } catch {
    throw new ScanRefused('The workspace directory does not exist.')
  }
}

export async function executeScan(plan: ScanPlan, env: NodeJS.ProcessEnv): Promise<ScanOutput> {
  try {
    const result = await runProcess(
      {
        program: plan.program,
        args: plan.args,
        cwd: plan.cwd,
        env,
        timeoutMs: 120000,
        maxOutputBytes: 200000
      },
      'tail'
    )
    return { code: result.code, stdout: result.stdout, stderr: result.stderr }
  } catch (error) {
    if (errorCode(error) === 'ENOENT') {
      throw new ScanRefused(`${plan.program} is not installed.`)
    }
    throw error
  }
}

export async function runConfirmedScan(
  request: ScanRequest,
  env: NodeJS.ProcessEnv
): Promise<ScanOutput> {
  return executeScan(planScan(request), env)
}

export async function runDesktopScan(
  directory: string,
  input: unknown,
  baseCwd: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<string> {
  if (typeof input !== 'object' || input === null) {
    throw new ScanRefused('Name a scan tool.')
  }
  const workspaceText = textField(input, 'workspace')
  const workspace = workspaceText ? await resolveScanWorkspace(baseCwd, workspaceText) : undefined
  const output = await runConfirmedScan(
    {
      tool: textField(input, 'tool'),
      confirm: Object.getOwnPropertyDescriptor(input, 'confirm')?.value === true,
      workspacePath: workspace?.path,
      workspaceIsDirectory: workspace?.isDirectory,
      target: textField(input, 'target') || undefined,
      allowlist: await loadScanAllowlist(directory),
      cwd: directory
    },
    env
  )
  const text = output.stdout.trim()
  return text.length > 0 ? text : `Scan finished with exit ${output.code ?? 'none'}.`
}

export async function rememberScanTarget(directory: string, target: string): Promise<string[]> {
  return allowScanTarget(directory, target)
}
