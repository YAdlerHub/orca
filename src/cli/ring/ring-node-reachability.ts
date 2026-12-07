import { connect } from 'node:net'
import { runProcess } from '@orca/process-host'

import { RingNodeStoreError, type RingNodeKind } from './ring-node-store'

const DEFAULT_REMOTE_PORT = 6768

export async function checkRingNodeReachable(
  node: { kind: RingNodeKind; endpoint: string | null },
  timeoutMs = 5000
): Promise<boolean> {
  if (node.kind === 'local') {
    return true
  }
  const endpoint = node.endpoint?.trim()
  if (!endpoint) {
    throw new RingNodeStoreError('invalid_argument', 'A remote node needs an endpoint to probe')
  }
  if (node.kind === 'ssh') {
    return sshReachable(endpoint, timeoutMs)
  }
  return tcpReachable(endpoint, timeoutMs)
}

function fail(message: string): never {
  throw new RingNodeStoreError('invalid_argument', message)
}

function endpointUrl(endpoint: string, protocol: string): URL {
  try {
    return new URL(endpoint.includes('://') ? endpoint : `${protocol}://${endpoint}`)
  } catch {
    fail('Endpoint is not a host')
  }
}

function hostAndPort(url: URL, fallbackPort: number): { host: string; port: number } {
  const host = url.hostname
  if (!host || host.startsWith('-') || host.includes(' ')) {
    fail('Endpoint host is not allowed')
  }
  const port = url.port ? Number(url.port) : fallbackPort
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    fail('Endpoint port is not allowed')
  }
  return { host, port }
}

function tcpReachable(endpoint: string, timeoutMs: number): Promise<boolean> {
  const { host, port } = hostAndPort(endpointUrl(endpoint, 'tcp'), DEFAULT_REMOTE_PORT)
  return new Promise((resolve) => {
    const socket = connect({ host, port })
    let settled = false
    const finish = (reachable: boolean): void => {
      if (settled) {
        return
      }
      settled = true
      socket.destroy()
      resolve(reachable)
    }
    socket.setTimeout(timeoutMs)
    socket.once('connect', () => finish(true))
    socket.once('timeout', () => finish(false))
    socket.once('error', () => finish(false))
  })
}

async function sshReachable(endpoint: string, timeoutMs: number): Promise<boolean> {
  const url = endpointUrl(endpoint, 'ssh')
  const { host, port } = hostAndPort(url, 22)
  const user = decodeURIComponent(url.username)
  if (user.startsWith('-')) {
    fail('Endpoint user is not allowed')
  }
  const destination = user ? `${user}@${host}` : host
  const seconds = Math.max(1, Math.ceil(timeoutMs / 1000))
  try {
    const result = await runProcess({
      program: 'ssh',
      args: [
        '-o',
        'BatchMode=yes',
        '-o',
        `ConnectTimeout=${seconds}`,
        '-o',
        'StrictHostKeyChecking=yes',
        '-p',
        String(port),
        destination,
        'true'
      ],
      timeoutMs
    })
    return result.code === 0 && !result.timedOut
  } catch {
    return false
  }
}
