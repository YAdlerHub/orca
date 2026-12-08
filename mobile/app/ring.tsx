import { useLocalSearchParams, useRouter } from 'expo-router'

import { RingCompanionScreen } from '../src/ring/RingCompanionScreen'
import { RING_COMPANION_FIXTURE } from '../src/ring/ring-companion-fixture'
import { firstParam } from '../src/navigation/route-param-reader'

export default function RingRoute() {
  const router = useRouter()
  const params = useLocalSearchParams<{ fixture?: string | string[] }>()
  const fixture = firstParam(params.fixture) === '1'
  return (
    <RingCompanionScreen
      onBack={() => router.back()}
      seed={fixture ? RING_COMPANION_FIXTURE : null}
    />
  )
}
