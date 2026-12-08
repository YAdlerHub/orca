import { useEffect, useState, type JSX } from 'react'

import { useTranslate } from '@/i18n/use-translate'
import { readMcpServerList } from '@/runtime/mcp-servers/mcp-servers-client'
import type { RuntimeClientTarget } from '../../../../shared/remote-runtime/host-catalog/runtime-client-target'
import type { RingStatusCapability } from '../../../../shared/ring/ring-status-report'

const LOCAL: RuntimeClientTarget = { kind: 'local' }

export function ConnectionsSurface(): JSX.Element {
  const t = useTranslate()
  const [servers, setServers] = useState<{ id: string; name: string; detail: string }[]>([])
  const [integrations, setIntegrations] = useState<RingStatusCapability[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    void readMcpServerList(LOCAL)
      .then((list) => {
        if (live) {
          setServers(
            list.servers.map((server) => ({
              id: server.id,
              name: server.name,
              detail: server.detail
            }))
          )
        }
      })
      .catch((cause: unknown) => {
        if (live) {
          setError(
            cause instanceof Error
              ? cause.message
              : t('workplace.page.unreadable', 'Could not read this surface.')
          )
        }
      })
    void Promise.resolve(window.api.ring.registry())
      .then((report) => {
        if (!live || !report || !Array.isArray(report.capabilities)) {
          return
        }
        setIntegrations(
          report.capabilities.filter(
            (capability) => capability.kind === 'integration' || capability.kind === 'subscription'
          )
        )
      })
      .catch(() => undefined)
    return () => {
      live = false
    }
    // Servers are read once when the section opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex flex-col gap-4">
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <section>
        <h2 className="mb-2 text-xs font-medium">{t('workplace.page.mcp', 'MCP servers')}</h2>
        {servers.length === 0 ? (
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
        {integrations.length === 0 ? (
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
