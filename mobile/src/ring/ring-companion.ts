import {
  filterRingStatus,
  type RingStatusReport
} from '../../../src/shared/ring/ring-status-report'

export type CompanionDecision = 'approve' | 'reject'

/** Notes and capabilities whose words overlap the query. An empty query keeps the report. */
export function searchCompanion(report: RingStatusReport, text: string): RingStatusReport {
  return filterRingStatus(report, text)
}

/** Record the owner's decision. Only a proposed handoff changes. */
export function decideHandoff(
  report: RingStatusReport,
  id: string,
  decision: CompanionDecision
): RingStatusReport {
  return {
    ...report,
    handoffs: report.handoffs.map((handoff) => {
      if (handoff.id !== id || handoff.state !== 'proposed') {
        return handoff
      }
      return { ...handoff, state: decision === 'approve' ? 'approved' : 'rejected' }
    })
  }
}
