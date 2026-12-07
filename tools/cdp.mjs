// cdp.mjs — a minimal Chrome DevTools Protocol client over Node's built-in
// WebSocket, plus the Chrome + game-server launchers the test tools share.

import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

export const CHROME = '/home/hatch/chrome/linux-156.0.8078.79/chrome-linux64/chrome';
export const PROJECT = new URL('..', import.meta.url).pathname;

/** Start the game server (serve.ts) on a port; resolves when it answers. */
export async function startServer(port = 8901) {
  const proc = spawn('node', ['serve.ts'], { cwd: PROJECT, stdio: 'ignore', env: { ...process.env, PORT: String(port) } });
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/index.html`);
      if (r.ok) return proc;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  proc.kill();
  throw new Error('game server did not start');
}

/** Launch headless Chrome with remote debugging; resolves when the endpoint answers. */
export async function launchChrome(port = 9222) {
  const proc = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1280,720',
    '--hide-scrollbars',
    'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) return proc;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  proc.kill();
  throw new Error('chrome did not start');
}

/** The page target's websocket URL (the first page in the list). */
export async function pageWsUrl(port = 9222) {
  const r = await fetch(`http://127.0.0.1:${port}/json/list`);
  const targets = await r.json();
  const page = targets.find((t) => t.type === 'page');
  if (!page) throw new Error('no page target');
  return page.webSocketDebuggerUrl;
}

const KEYCODES = {
  KeyA: 65, KeyB: 66, KeyC: 67, KeyD: 68, KeyE: 69, KeyF: 70, KeyG: 71,
  KeyH: 72, KeyJ: 74, KeyK: 75, KeyL: 76, KeyO: 79, KeyR: 82, KeyS: 83,
  KeyT: 84, KeyU: 85, KeyV: 86, KeyW: 87, KeyX: 88, KeyY: 89,
  Digit0: 48, Digit1: 49, Digit2: 50, Digit3: 51, Digit4: 52, Digit5: 53,
  Digit6: 54, Digit7: 55, Digit8: 56, Digit9: 57,
};

/** A CDP session: send commands, subscribe to events, drive keys and screenshots. */
export class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this.pageErrors = [];
    this.consoleErrors = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = (e) => reject(new Error('websocket error: ' + (e.message || 'unknown')));
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method) {
        if (msg.method === 'Runtime.exceptionThrown') {
          this.pageErrors.push(JSON.stringify(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || msg.params));
        }
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
          this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
        }
        const hs = this.handlers.get(msg.method) || [];
        for (const h of hs) h(msg.params);
      }
    };
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    const p = new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
    this.ws.send(JSON.stringify({ id, method, params }));
    return p;
  }
  /** Force the viewport to exactly 1280×720 at scale 1 (the window-size flag
   * alone leaves headless Chrome at a shorter viewport). */
  async setViewport(width = 1280, height = 720) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  }
  on(method, handler) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(handler);
  }
  async evaluate(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('evaluate failed: ' + JSON.stringify(r.exceptionDetails).slice(0, 400));
    return r.result.value;
  }
  /** A real key press (keydown + keyup) through the input pipeline. */
  async press(code) {
    const keyCode = KEYCODES[code];
    if (keyCode === undefined) throw new Error('unknown key code ' + code);
    const key = code.startsWith('Digit') ? code.slice(5) : code.slice(3).toLowerCase();
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', code, key, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', code, key, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }
  async click(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
  async screenshot() {
    const r = await this.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    return Buffer.from(r.data, 'base64');
  }
  /** Wait until `expr` (evaluated in the page) is truthy, or throw after `ms`. */
  async waitFor(expr, ms = 30000, poll = 200) {
    const deadline = Date.now() + ms;
    for (;;) {
      try {
        if (await this.evaluate(expr)) return true;
      } catch { /* page not ready yet */ }
      if (Date.now() > deadline) throw new Error(`waitFor timed out: ${expr}`);
      await sleep(poll);
    }
  }
}

export { sleep };
