import './style.css'
import {
  waitForEvenAppBridge,
  CreateStartUpPageContainer,
  TextContainerProperty,
  TextContainerUpgrade,
} from '@evenrealities/even_hub_sdk'

const TEXT_CONTAINER_ID = 1

type Action = 'left' | 'down' | 'up' | 'right' | 'enter'

const KEY_TO_ACTION: Record<string, Action> = {
  w: 'up',
  a: 'left',
  s: 'down',
  d: 'right',
  ' ': 'enter',
}

const ACTION_GLYPH: Record<Action, string> = {
  left: '◀ left',
  down: '▼ down',
  up: '▲ up',
  right: '▶ right',
  enter: '● enter',
}

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main class="bridge">
    <h1>Mudra → G2 Bridge</h1>
    <p class="status" id="status">Initializing…</p>
    <p class="hint">タップしてフォーカスを保ち、Mudra のジェスチャを G2 に転送します</p>
    <div class="readout">
      <div>Last key: <code id="last-key">—</code></div>
      <div>Action: <code id="last-action">—</code></div>
      <div>Count: <code id="count">0</code></div>
    </div>
    <input id="capture" class="capture" aria-label="key capture" placeholder="ここにフォーカス (タップして) → Mudraでキー送信" autocomplete="off" autocapitalize="off" spellcheck="false" />
    <div class="legend">
      <div class="legend-title">マッピング (Mudra Gesture Mapper 側で設定):</div>
      <ul>
        <li><code>w</code> → ▲ up (Pinch &amp; Slide ↑)</li>
        <li><code>a</code> → ◀ left (Pinch &amp; Slide ←)</li>
        <li><code>s</code> → ▼ down (Pinch &amp; Slide ↓)</li>
        <li><code>d</code> → ▶ right (Pinch &amp; Slide →)</li>
        <li><code>Space</code> → ● enter (Double Tap)</li>
      </ul>
    </div>
  </main>
`

const statusEl = document.querySelector<HTMLElement>('#status')!
const lastKeyEl = document.querySelector<HTMLElement>('#last-key')!
const lastActionEl = document.querySelector<HTMLElement>('#last-action')!
const countEl = document.querySelector<HTMLElement>('#count')!
const captureEl = document.querySelector<HTMLInputElement>('#capture')!

const setStatus = (msg: string) => {
  statusEl.textContent = msg
  console.log('[bridge]', msg)
}

const focusCapture = () => {
  captureEl.focus({ preventScroll: true })
}
focusCapture()
document.addEventListener('click', focusCapture)
window.addEventListener('focus', focusCapture)
captureEl.addEventListener('blur', () => setTimeout(focusCapture, 0))

let pressCount = 0
let bridgeReady = false
let bridge: Awaited<ReturnType<typeof waitForEvenAppBridge>> | null = null

async function initBridge() {
  try {
    setStatus('Waiting for Even App bridge…')
    bridge = await waitForEvenAppBridge()
    setStatus('Creating startup page…')

    const text: TextContainerProperty = new TextContainerProperty({
      xPosition: 0,
      yPosition: 0,
      width: 576,
      height: 288,
      borderWidth: 1,
      borderColor: 5,
      paddingLength: 8,
      containerID: TEXT_CONTAINER_ID,
      containerName: 'mudra-readout',
      content: 'Mudra Bridge\nReady',
      isEventCapture: 0,
    })

    const result = await bridge.createStartUpPageContainer(
      new CreateStartUpPageContainer({
        containerTotalNum: 1,
        textObject: [text],
      }),
    )

    if (result === 0) {
      bridgeReady = true
      setStatus('Ready — press any key')
    } else {
      setStatus(`createStartUpPageContainer failed: ${result}`)
    }
  } catch (err) {
    setStatus(`Bridge init error: ${String(err)}`)
  }
}

async function pushToGlasses(text: string) {
  if (!bridgeReady || !bridge) return
  try {
    await bridge.textContainerUpgrade(
      new TextContainerUpgrade({
        containerID: TEXT_CONTAINER_ID,
        containerName: 'mudra-readout',
        content: text,
      }),
    )
  } catch (err) {
    console.warn('[bridge] textContainerUpgrade failed', err)
  }
}

function describeKey(key: string): string {
  if (key === ' ') return 'Space'
  if (key.length === 1) return key
  return `[${key}]`
}

document.addEventListener('keydown', (e) => {
  pressCount += 1
  const rawKey = describeKey(e.key)
  const action = KEY_TO_ACTION[e.key.toLowerCase()]
  const actionLabel = action ? ACTION_GLYPH[action] : '— unmapped'

  lastKeyEl.textContent = rawKey
  lastActionEl.textContent = actionLabel
  countEl.textContent = String(pressCount)

  const glassesContent = action
    ? `${ACTION_GLYPH[action]}\n\nkey: ${rawKey}\ncount: ${pressCount}`
    : `unmapped key: ${rawKey}\ncount: ${pressCount}`
  void pushToGlasses(glassesContent)
})

void initBridge()
