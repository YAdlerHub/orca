import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

function readPublishConfig(forkRelease: boolean): {
  owner: string
  repo: string
  releaseType: string
  publisherName: string | null
  verifyUpdateCodeSignature: boolean | null
} {
  const env = { ...process.env }
  delete env.ORCA_FORK_RELEASE
  delete env.ORCA_LOCAL_BUILD_VERSION
  const output = execFileSync(
    process.execPath,
    [
      '-e',
      `
        if (process.env.FORK === '1') {
          process.env.ORCA_FORK_RELEASE = '1'
          process.env.ORCA_LOCAL_BUILD_VERSION = '0.1.0-ring'
        }
        const config = require('./config/electron-builder.config.cjs')
        const win = config.win
        process.stdout.write(JSON.stringify({
          owner: config.publish.owner,
          repo: config.publish.repo,
          releaseType: config.publish.releaseType,
          publisherName: win.signtoolOptions.publisherName ?? null,
          verifyUpdateCodeSignature: win.verifyUpdateCodeSignature ?? null
        }))
      `
    ],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: { ...env, FORK: forkRelease ? '1' : '0' }
    }
  )
  return JSON.parse(output)
}

describe('fork electron-builder publish', () => {
  it('publishes unsigned packages to this fork', () => {
    const publish = readPublishConfig(true)
    expect(publish).toEqual({
      owner: 'YAdlerHub',
      repo: 'orca',
      releaseType: 'release',
      publisherName: null,
      verifyUpdateCodeSignature: false
    })
  })

  it('keeps a normal package on this fork even without the release flag', () => {
    const publish = readPublishConfig(false)
    expect(publish.owner).toBe('YAdlerHub')
    expect(publish.repo).toBe('orca')
  })
})
