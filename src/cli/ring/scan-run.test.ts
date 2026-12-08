import { access, chmod, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'

import { expect, it } from 'vitest'

import { allowScanTarget } from './scan-allowlist'
import { runConfirmedScan, runDesktopScan } from './scan-run'

async function fakeBin(root: string): Promise<string> {
  const bin = join(root, 'bin')
  await mkdir(bin)
  const script = [
    "const { writeFileSync } = require('node:fs')",
    'const marker = process.env.SCAN_MARKER',
    "if (marker) writeFileSync(marker, process.argv.slice(2).join(' '))",
    ''
  ].join('\n')
  await writeFile(join(bin, 'tool.js'), script)
  const names = ['gitleaks', 'semgrep', 'nuclei', 'amass', 'prowler']
  for (const name of names) {
    await writeFile(join(bin, name), `#!/bin/sh\nexec node "$(dirname "$0")/tool.js" "$@"\n`)
    await chmod(join(bin, name), 0o755)
    await writeFile(join(bin, `${name}.cmd`), `@echo off\r\nnode "%~dp0tool.js" %*\r\n`)
  }
  return bin
}

it('does not spawn a network scanner that the owner has not allowed', async () => {
  const root = await mkdtemp(join(tmpdir(), 'orca-scan-'))
  const bin = await fakeBin(root)
  const workspace = join(root, 'workspace')
  const marker = join(root, 'marker')
  await mkdir(workspace)
  const env = {
    ...process.env,
    PATH: `${bin}${delimiter}${process.env.PATH ?? ''}`,
    SCAN_MARKER: marker
  }
  await expect(
    runConfirmedScan(
      {
        tool: 'nuclei',
        confirm: true,
        target: 'https://example.com',
        allowlist: [],
        cwd: root,
        workspacePath: undefined
      },
      env
    )
  ).rejects.toThrow(/allowlist/)
  await expect(
    runDesktopScan(root, { tool: 'nuclei', target: '*', confirm: true }, root, env)
  ).rejects.toThrow(/wildcard/)
  await expect(access(marker)).rejects.toThrow()
  const ran = await runConfirmedScan(
    {
      tool: 'gitleaks',
      confirm: true,
      workspacePath: workspace,
      workspaceIsDirectory: true,
      allowlist: [],
      cwd: root
    },
    env
  )
  expect(ran.code).toBe(0)
  expect(await readFile(marker, 'utf8')).toContain('--no-git')
  await expect(allowScanTarget(root, '*')).rejects.toThrow(/host, URL, or ARN/)
  expect(await allowScanTarget(root, 'https://example.com')).toEqual(['https://example.com'])
})
