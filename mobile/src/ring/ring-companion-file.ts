import { Directory, File, Paths } from 'expo-file-system'

import type { RingStatusReport } from '../../../src/shared/ring/ring-status-report'

const FILE_NAME = 'ring-companion.json'

function companionFile(): File {
  return new File(new Directory(Paths.document), FILE_NAME)
}

export async function readCompanionReport(): Promise<RingStatusReport | null> {
  const file = companionFile()
  if (!file.exists) {
    return null
  }
  const parsed: unknown = JSON.parse(await file.text())
  if (!parsed || typeof parsed !== 'object' || !('nodes' in parsed)) {
    return null
  }
  return parsed as RingStatusReport
}

export async function writeCompanionReport(report: RingStatusReport): Promise<void> {
  const file = companionFile()
  file.create({ intermediates: true, overwrite: true })
  file.writeSync(`${JSON.stringify(report)}\n`)
}
