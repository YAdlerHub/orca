export type AgentMemoryNamespace = 'sessions' | 'studies' | 'ops'

export type AgentMemoryNote = {
  id: string
  namespace: AgentMemoryNamespace
  title: string
  body: string
  tags: string[]
  snippet: string
}

export type AgentMemorySave = {
  namespace: AgentMemoryNamespace
  title: string
  body: string
  tags?: string[]
}
