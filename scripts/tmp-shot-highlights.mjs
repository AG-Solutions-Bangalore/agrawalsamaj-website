import { spawn } from 'node:child_process'
import fs from 'node:fs'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const port = 9342
const profile = 'C:\\Users\\ADITYA\\AppData\\Local\\Temp\\opencode\\edge-cdp-highlights9'

const child = spawn(
  edge,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-proxy-server',
    '--hide-scrollbars',
    '--no-first-run',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'http://[::1]:5173/atf-2.0',
  ],
  { stdio: 'ignore' },
)

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function getTarget() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      const page = list.find((t) => t.type === 'page' && t.url.includes('atf-2.0'))
      if (page) return page
    } catch {
      // retry
    }
    await sleep(250)
  }
  throw new Error('No page target')
}

const target = await getTarget()
const ws = new WebSocket(target.webSocketDebuggerUrl)
let nextId = 1
const pending = new Map()
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data)
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id)
    pending.delete(msg.id)
    if (msg.error) reject(new Error(msg.error.message))
    else resolve(msg.result)
  }
})
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve)
  ws.addEventListener('error', reject)
})
function send(method, params = {}) {
  const id = nextId++
  ws.send(JSON.stringify({ id, method, params }))
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }))
}

await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 1000,
  deviceScaleFactor: 1,
  mobile: true,
})
await sleep(3500)
await send('Runtime.evaluate', {
  expression: `(() => {
    const el = document.querySelector('section[aria-label="Event highlights"]');
    const rect = el.getBoundingClientRect();
    window.scrollTo({ top: rect.top + window.scrollY - 90, behavior: 'instant' });
  })()`,
})
await sleep(2600)
const box = await send('Runtime.evaluate', {
  returnByValue: true,
  expression: `(() => {
    const el = document.querySelector('.atf-highlight-stage');
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height) };
  })()`,
})
console.log('stage', box.result.value)
const shot = await send('Page.captureScreenshot', { format: 'png' })
fs.writeFileSync('uploads/highlights-mobile.png', Buffer.from(shot.data, 'base64'))
console.log('saved')

ws.close()
child.kill()
process.exit(0)
