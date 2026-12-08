import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, it } from 'vitest'

import { parseSuppliedAmount, recordCost } from './cost-ledger'
import { chooseDefault, setRouteRule } from './route-policy'

it('picks a policy default only when several capabilities match, and stores the supplied cost', async () => {
  const matches = [{ id: 'tool:git' }, { id: 'tool:gitleaks' }]
  expect(chooseDefault('git', matches, [])).toBeNull()
  expect(chooseDefault('git', [{ id: 'tool:git' }], [])).toBe('tool:git')
  expect(chooseDefault('git', matches, [{ match: 'git', capabilityId: 'tool:git' }])).toBe(
    'tool:git'
  )
  expect(chooseDefault('git', matches, [{ match: 'git', capabilityId: 'tool:missing' }])).toBeNull()
  expect(chooseDefault('', [], [])).toBeNull()

  const directory = await mkdtemp(join(tmpdir(), 'orca-route-'))
  const rules = await setRouteRule(directory, 'git', 'tool:git')
  expect(chooseDefault('Git', matches, rules)).toBe('tool:git')
  expect(parseSuppliedAmount('0.02')).toBe(0.02)
  expect(() => parseSuppliedAmount('Infinity')).toThrow(/number you supply/)
  expect(() => parseSuppliedAmount('sk-live-secret')).toThrow(/number you supply/)
  const entry = await recordCost(
    directory,
    { capabilityId: 'tool:git', amount: 0.02, unit: 'usd' },
    '2026-12-08T00:00:00.000Z'
  )
  expect(entry.amount).toBe(0.02)
  await expect(
    recordCost(directory, { capabilityId: 'tool:git', amount: Number.NaN, unit: 'usd' })
  ).rejects.toThrow(/finite amount/)
})
