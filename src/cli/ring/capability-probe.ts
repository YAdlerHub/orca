import { delimiter, join } from 'node:path'

import type { Capability } from './capability-registry'

export type CapabilityProbe = {
  pathEnv: string
  platform: NodeJS.Platform
  exists: (candidate: string) => Promise<boolean>
}

type ProbeSpec = {
  id: string
  kind: 'agent' | 'tool'
  command: string
  title: string
  summary: string
}

export const PROBED_CAPABILITIES: readonly ProbeSpec[] = [
  {
    id: 'agent:claude',
    kind: 'agent',
    command: 'claude',
    title: 'Claude Code',
    summary: 'Claude Code CLI'
  },
  { id: 'agent:codex', kind: 'agent', command: 'codex', title: 'Codex', summary: 'Codex CLI' },
  {
    id: 'agent:gemini',
    kind: 'agent',
    command: 'gemini',
    title: 'Gemini CLI',
    summary: 'Gemini CLI'
  },
  { id: 'tool:git', kind: 'tool', command: 'git', title: 'git', summary: 'Git version control' },
  {
    id: 'tool:gh',
    kind: 'tool',
    command: 'gh',
    title: 'GitHub CLI',
    summary: 'GitHub command line'
  },
  {
    id: 'tool:docker',
    kind: 'tool',
    command: 'docker',
    title: 'Docker',
    summary: 'Docker engine CLI'
  },
  {
    id: 'tool:gitleaks',
    kind: 'tool',
    command: 'gitleaks',
    title: 'gitleaks',
    summary: 'Secret scanner'
  },
  {
    id: 'tool:semgrep',
    kind: 'tool',
    command: 'semgrep',
    title: 'semgrep',
    summary: 'Static analysis'
  },
  { id: 'tool:node', kind: 'tool', command: 'node', title: 'Node.js', summary: 'Node.js runtime' },
  { id: 'tool:pnpm', kind: 'tool', command: 'pnpm', title: 'pnpm', summary: 'pnpm package manager' }
]

const WINDOWS_EXTENSIONS = ['.exe', '.cmd', '.bat', '.com']

export async function commandOnPath(
  command: string,
  pathEnv: string,
  exists: (candidate: string) => Promise<boolean>,
  platform: NodeJS.Platform
): Promise<boolean> {
  const name = command.trim()
  if (!name || name.includes('/') || name.includes('\\') || name.includes('..')) {
    return false
  }
  const fileNames =
    platform === 'win32'
      ? [
          name,
          ...WINDOWS_EXTENSIONS.filter((ext) => !name.toLowerCase().endsWith(ext)).map(
            (ext) => `${name}${ext}`
          )
        ]
      : [name]
  for (const directory of pathEnv.split(delimiter)) {
    if (!directory) {
      continue
    }
    for (const fileName of fileNames) {
      if (await exists(join(directory, fileName))) {
        return true
      }
    }
  }
  return false
}

function tokens(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0)
}

export function queryCapabilities(capabilities: readonly Capability[], text: string): Capability[] {
  const wanted = tokens(text)
  if (wanted.length === 0) {
    return []
  }
  const ranked: { capability: Capability; score: number }[] = []
  for (const capability of capabilities) {
    const haystack = new Set(
      tokens(
        `${capability.id} ${capability.title} ${capability.summary} ${capability.command ?? ''}`
      )
    )
    const score = wanted.filter((token) => haystack.has(token)).length
    if (score > 0) {
      ranked.push({ capability, score })
    }
  }
  ranked.sort(
    (left, right) =>
      right.score - left.score || left.capability.id.localeCompare(right.capability.id)
  )
  return ranked.map((entry) => entry.capability)
}
