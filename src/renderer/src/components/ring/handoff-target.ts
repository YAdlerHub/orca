let queuedCapabilityId: string | null = null

export function queueHandoffCapability(id: string): void {
  queuedCapabilityId = id
}

export function peekQueuedHandoffCapability(): string | null {
  return queuedCapabilityId
}

export function clearQueuedHandoffCapability(): void {
  queuedCapabilityId = null
}
