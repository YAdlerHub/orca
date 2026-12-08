import { expect, it } from 'vitest'

import { localDebuggingPort } from './local-debugging-port'

it('opens a local debugging port only for an unprivileged numeric port', () => {
  expect(localDebuggingPort('9222')).toBe('9222')
  expect(localDebuggingPort(' 9222 ')).toBe('9222')
  expect(localDebuggingPort('80')).toBeNull()
  expect(localDebuggingPort('65536')).toBeNull()
  expect(localDebuggingPort('9222;rm')).toBeNull()
  expect(localDebuggingPort(undefined)).toBeNull()
})
