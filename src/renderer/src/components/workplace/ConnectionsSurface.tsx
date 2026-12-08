import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { readMcpServerList } from '@/runtime/mcp-servers/mcp-servers-client'
import type { RuntimeClientTarget } from '../../../../shared/remote-runtime/host-catalog/runtime-client-target'
import type { RingStatusCapability } from '../../../../shared/ring/ring-status-report'

const LOCAL: RuntimeClientTarget = { kind: 'local' }

type McpRow = { id: string; name: string; detail: string }

function readFailure(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback
}

export function ConnectionsSurface(): JSX.Element {
  const t = useTranslate()
  const unread = t('workplace.page.unreadable', 'Could not read this surface.')
  const [servers, setServers] = useState<McpRow[] | null>(null)
  const [integrations, setIntegrations] = useState<RingStatusCapability[] | null>(null)
  const [mcpError, setMcpError] = useState<string | null>(null)
  const [registryError, setRegistryError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    void readMcpServerList(LOCAL)
      .then((list) => {
        if (!live) {
          return
        }
        setMcpError(null)
        setServers(
          list.servers.map((server) => ({
            id: server.id,
            name: server.name,
            detail: server.detail
          }))
        )
      })
      .catch((cause: unknown) => {
        if (!live) {
          return
        }
        setServers(null)
        setMcpError(readFailure(cause, unread))
      })
    void Promise.resolve(window.api.ring.registry())
      .then((report) => {
        if (!live) {
          return
        }
        if (!report || !Array.isArray(report.capabilities)) {
          setIntegrations(null)
          setRegistryError(unread)
          return
        }
        setRegistryError(null)
        setIntegrations(
          report.capabilities.filter(
            (capability) => capability.kind === 'integration' || capability.kind === 'subscription'
          )
        )
      })
      .catch((cause: unknown) => {
        if (!live) {
          return
        }
        setIntegrations(null)
        setRegistryError(readFailure(cause, unread))
      })
    return () => {
      live = false
    }
  }, [unread])

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h2 className="mb-2 text-xs font-medium">{t('workplace.page.mcp', 'MCP servers')}</h2>
        {mcpError ? <p className="text-destructive text-sm">{mcpError}</p> : null}
        {servers === null ? null : servers.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {t('workplace.page.mcpEmpty', 'No MCP servers on this computer.')}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {servers.map((server) => (
              <li key={server.id} className="border-border rounded-md border px-3 py-2">
                <p className="text-sm font-medium">{server.name}</p>
                <p className="text-muted-foreground text-xs">{server.detail}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="mb-2 text-xs font-medium">
          {t('workplace.page.integrations', 'Integrations and subscriptions')}
        </h2>
        {registryError ? <p className="text-destructive text-sm">{registryError}</p> : null}
        {integrations === null ? null : integrations.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {t('workplace.page.integrationsEmpty', 'None declared.')}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {integrations.map((capability) => (
              <li key={capability.id} className="border-border rounded-md border px-3 py-2">
                <p className="text-sm font-medium">{capability.title}</p>
                <p className="text-muted-foreground text-xs">
                  {capability.kind} · {capability.id}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
