import { mkdir } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'

import { chromium } from 'playwright-core'

const out = process.argv[2] ?? 'shots'
const port = process.env.ORCA_CDP_PORT ?? '9222'
const pages = [
  ['Ring', 'ring.png'],
  ['Memory', 'memory.png'],
  ['Indexing', 'indexing.png'],
  ['Capabilities', 'capabilities.png'],
  ['Connections', 'connections.png']
]

async function waitForDebugger() {
  const deadline = Date.now() + 120000
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`)
      if (response.ok) {
        return
      }
    } catch {
      // The installer has launched; the port opens after the window does.
    }
    await delay(1000)
  }
  throw new Error(`Orca did not open a debugger on 127.0.0.1:${port}`)
}

await waitForDebugger()
const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`)
const page = browser.contexts()[0]?.pages()[0]
if (!page) {
  throw new Error('Orca opened a debugger with no page')
}
page.setDefaultTimeout(20000)
await mkdir(out, { recursive: true })

const dialog = page.getByRole('dialog')
if ((await dialog.count()) > 0) {
  await page.keyboard.press('Escape')
  const skip = page.getByRole('button', { name: 'Skip', exact: true })
  if ((await skip.count()) > 0) {
    await skip.first().click()
  }
}

for (const [name, file] of pages) {
  await page.getByRole('button', { name, exact: true }).click()
  await delay(1000)
  await page.screenshot({ path: `${out}/${file}` })
  console.log(`saved ${file}`)
}
process.exit(0)
