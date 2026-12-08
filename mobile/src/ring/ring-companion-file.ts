import { Directory, File, Paths } from 'expo-file-system'

import type { RingStatusReport } from '../../../src/shared/ring/ring-status-report'
import { companionReport } from './ring-companion'

const FILE_NAME = 'ring-companion.json'

function companionFile(): File {
  return new File(new Directory(Paths.document), FILE_NAME)
}

export async function readCompanionReport(): Promise<RingStatusReport | null> {
  const file = companionFile()
  if (!file.exists) {
    return null
  }
  const report = companionReport(JSON.parse(await file.text()))
  if (!report) {
    throw new Error('Ring report is not readable.')
  }
  return report
}

export async function writeCompanionReport(report: RingStatusReport): Promise<void> {
  const file = companionFile()
  file.create({ intermediates: true, overwrite: true })
  file.writeSync(`${JSON.stringify(report)}\n`)
}
