export type DesktopRouteRule = {
  match: string
  capabilityId: string
}

export type DesktopCostEntry = {
  id: string
  capabilityId: string
  amount: number
  unit: string
  at: string
}

export type DesktopRouteChoice = {
  capabilityId: string | null
}
