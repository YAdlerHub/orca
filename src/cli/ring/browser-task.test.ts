import { expect, it } from 'vitest'

import { BrowserTaskError, parseBrowserTask } from './browser-task'

const source = `name: Example
steps:
  - goto: https://example.com/docs
  - snapshot
`

it('plans page opens and snapshots, and refuses a script, a file URL, and a YAML alias', () => {
  const task = parseBrowserTask(source)
  expect(task.steps).toEqual([
    { kind: 'goto', url: 'https://example.com/docs' },
    { kind: 'snapshot' }
  ])
  expect(() => parseBrowserTask('name: Bad\nsteps:\n  - eval: document.cookie\n')).toThrow(
    BrowserTaskError
  )
  expect(() => parseBrowserTask('name: Bad\nsteps:\n  - goto: javascript:alert(1)\n')).toThrow(
    BrowserTaskError
  )
  expect(() => parseBrowserTask('name: Bad\nsteps:\n  - goto: file:///etc/passwd\n')).toThrow(
    BrowserTaskError
  )
  expect(() => parseBrowserTask('name: Loop\nanchor: &a [*a]\nsteps:\n  - snapshot\n')).toThrow(
    BrowserTaskError
  )
})
