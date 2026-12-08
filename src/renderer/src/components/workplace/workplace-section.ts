import { useSyncExternalStore } from 'react'

export type WorkplaceSection = 'chat' | 'canvas' | 'connections'

let section: WorkplaceSection = 'chat'
const listeners = new Set<() => void>()

export function queueWorkplaceSection(next: WorkplaceSection): void {
  section = next
  for (const listener of listeners) {
    listener()
  }
}

export function useWorkplaceSection(): WorkplaceSection {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => section
  )
}
