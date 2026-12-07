import { mkdtemp, rm } from 'node:fs/promises'
import { createServer, type Server } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { normalizeCommandPositionals, parseArgs, validateCommandAndFlags } from '../arguments/args'
import type { HandlerContext } from '../dispatch/dispatch'
import { specPaths } from '../discovery/command-spec'
import type { RuntimeClient } from '../runtime/client'
import { COMMAND_SPECS } from '../specs'
import { loadRingNodes } from './ring-node-store'
import { RING_NODE_HANDLERS } from './ring-nodes'

let directory: string
let stdout: string

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'orca-ring-cli-'))
})

afterEach(async () => {
  vi.restoreAllMocks()
  await rm(directory, { recursive: true, force: true })
})

async function run(argv: string[]): Promise<void> {
  const paths = COMMAND_SPECS.flatMap((spec) => specPaths(spec))
  const parsed = normalizeCommandPositionals(COMMAND_SPECS, parseArgs(argv, paths, COMMAND_SPECS))
  validateCommandAndFlags(COMMAND_SPECS, parsed)
  stdout = ''
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    stdout += String(chunk)
    return true
  })
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: these handlers only read userDataPath.
  const client = { userDataPath: directory } as unknown as RuntimeClient
  const context: HandlerContext = {
    flags: parsed.flags,
    client,
    cwd: directory,
    json: parsed.flags.has('json'),
    rawArgs: argv
  }
  const handler = RING_NODE_HANDLERS[parsed.commandPath.join(' ')]
  if (!handler) {
    throw new Error(`missing handler for ${parsed.commandPath.join(' ')}`)
  }
  await handler(context)
}

describe('ring node commands', () => {
  it('registers a local node and leaves a remote node unchecked', async () => {
    await run(['ring', 'nodes', 'add', '--label', 'This computer', '--kind', 'local', '--json'])
    expect(stdout).toContain('"id": "this-computer"')
    expect(stdout).toContain('"health": "healthy"')
    expect(stdout).toContain(`"os": "${process.platform}"`)

    await run([
      'ring',
      'nodes',
      'add',
      '--label',
      'Dev box',
      '--kind',
      'ssh',
      '--endpoint',
      'ssh://dev.example',
      '--json'
    ])
    expect(stdout).toContain('"id": "dev-box"')
    expect(stdout).toContain('"health": "unchecked"')

    const stored = await loadRingNodes(join(directory, 'ring'))
    expect(stored.map((node) => [node.id, node.health])).toEqual([
      ['this-computer', 'healthy'],
      ['dev-box', 'unchecked']
    ])
  })

  it('marks a remote server down when its port refuses the connection', async () => {
    const server: Server = createServer((socket) => {
      socket.end()
    })
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve())
    })
    const address = server.address()
    if (address === null || typeof address === 'string') {
      throw new Error('expected a TCP port')
    }
    await new Promise<void>((resolve) => server.close(() => resolve()))

    await run([
      'ring',
      'nodes',
      'add',
      '--label',
      'Closed',
      '--kind',
      'remote-server',
      '--endpoint',
      `127.0.0.1:${address.port}`,
      '--json'
    ])
    expect(stdout).toContain('"health": "unchecked"')

    await run(['ring', 'nodes', 'probe', 'closed', '--json'])
    expect(stdout).toContain('"health": "down"')
    const stored = await loadRingNodes(join(directory, 'ring'))
    expect(stored.find((node) => node.id === 'closed')?.health).toBe('down')
  })
})
