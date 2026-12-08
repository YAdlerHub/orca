import type { HandlerGroup } from '../dispatch/handler-group-manifest'

export const RING_FEATURE_HANDLER_GROUPS: readonly HandlerGroup[] = [
  {
    name: 'memory',
    keys: ['memory add', 'memory search', 'memory brief', 'memory observe'],
    load: async () => (await import('./memory-commands.js')).MEMORY_HANDLERS
  },
  {
    name: 'knowledge',
    keys: ['knowledge index', 'knowledge search'],
    load: async () => (await import('./knowledge-commands.js')).KNOWLEDGE_HANDLERS
  },
  {
    name: 'handoff',
    keys: ['handoff list', 'handoff propose', 'handoff approve', 'handoff reject'],
    load: async () => (await import('./handoff-commands.js')).HANDOFF_HANDLERS
  },
  {
    name: 'scan',
    keys: ['scan list', 'scan allow', 'scan run'],
    load: async () => (await import('./scan-commands.js')).SCAN_HANDLERS
  },
  {
    name: 'route',
    keys: ['route show', 'route set', 'route choose', 'route cost'],
    load: async () => (await import('./route-commands.js')).ROUTE_HANDLERS
  },
  {
    name: 'workflow',
    keys: ['workflow list', 'workflow run', 'workflow cancel'],
    load: async () => (await import('./workflow-commands.js')).WORKFLOW_HANDLERS
  },
  {
    name: 'browser-task',
    keys: ['browser-task show', 'browser-task run'],
    load: async () => (await import('./browser-task-commands.js')).BROWSER_TASK_HANDLERS
  }
]
