import { createServer, type Server } from 'node:net'

import { describe, expect, it } from 'vitest'

import { checkRingNodeReachable } from './ring-node-reachability'

async function listen(): Promise<{ server: Server; port: number }> {
  const server = createServer((socket) => {
    socket.end()
  })
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve())
  })
  const address = server.address()
  if (address === null || typeof address === 'string') {
    throw new Error('expected a TCP port')
  }
  return { server, port: address.port }
}

describe('ring node reachability', () => {
  it('reports a remote server healthy only while the port accepts a connection', async () => {
    const { server, port } = await listen()
    try {
      await expect(
        checkRingNodeReachable({ kind: 'remote-server', endpoint: `127.0.0.1:${port}` }, 1000)
      ).resolves.toBe(true)
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
    await expect(
      checkRingNodeReachable({ kind: 'remote-server', endpoint: `127.0.0.1:${port}` }, 1000)
    ).resolves.toBe(false)
  })

  it('does not report an ssh port healthy when nothing accepts the connection', async () => {
    await expect(
      checkRingNodeReachable({ kind: 'ssh', endpoint: 'ssh://127.0.0.1:1' }, 1000)
    ).resolves.toBe(false)
  })
})
