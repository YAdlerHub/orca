import { expect, it } from 'vitest'

import { isFilesystemRoot, planScan, ScanRefused, type ScanRequest } from './scan-plan'

function request(overrides: Partial<ScanRequest> = {}): ScanRequest {
  return {
    tool: 'gitleaks',
    confirm: true,
    workspacePath: '/tmp/workspace',
    workspaceIsDirectory: true,
    allowlist: [],
    cwd: '/tmp/ring',
    ...overrides
  }
}

it('keeps workspace scanners inside one directory and network scanners on an allowlisted target', () => {
  expect(planScan(request()).args).toEqual(['detect', '--no-git', '--source', '.', '--redact'])
  expect(planScan(request()).cwd).toBe('/tmp/workspace')
  expect(planScan(request({ tool: 'semgrep' })).args).toEqual([
    'scan',
    '--quiet',
    '--metrics=off',
    '.'
  ])
  expect(() => planScan(request({ confirm: false }))).toThrow(ScanRefused)
  expect(() => planScan(request({ workspacePath: '/' }))).toThrow(/filesystem root/)
  expect(isFilesystemRoot('/')).toBe(true)
  expect(() => planScan(request({ workspaceIsDirectory: false }))).toThrow(ScanRefused)
  expect(() => planScan(request({ target: 'https://example.com' }))).toThrow(/network target/)

  const allowed = request({
    tool: 'nuclei',
    workspacePath: undefined,
    workspaceIsDirectory: undefined,
    target: 'https://example.com',
    allowlist: ['https://example.com']
  })
  expect(planScan(allowed).args).toEqual(['-u', 'https://example.com', '-silent', '-no-interactsh'])
  expect(() => planScan({ ...allowed, confirm: false })).toThrow(/--confirm/)
  expect(() => planScan({ ...allowed, allowlist: [] })).toThrow(/allowlist/)
  expect(() => planScan({ ...allowed, target: '*' })).toThrow(/wildcard/)
  expect(() => planScan({ ...allowed, target: 'https://example.com;id' })).toThrow(
    /host, URL, or ARN/
  )
  expect(() => planScan({ ...allowed, workspacePath: '/tmp/workspace' })).toThrow(/workspace/)

  expect(() =>
    planScan({
      ...allowed,
      tool: 'prowler',
      target: 'example.com',
      allowlist: ['example.com']
    })
  ).toThrow(/whole account/)
  const arn = 'arn:aws:s3:::bucket'
  expect(planScan({ ...allowed, tool: 'prowler', target: arn, allowlist: [arn] }).args).toEqual([
    'aws',
    '--resource-arn',
    arn
  ])
  expect(() => planScan({ ...allowed, tool: 'nmap' })).toThrow(/gitleaks, semgrep/)
})
