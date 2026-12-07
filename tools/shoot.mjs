// shoot.mjs — drive the route once and capture the four contact-sheet shots at the
// checkpoints (frozen, so the frames are deterministic). Writes screenshots/.
// Usage: node tools/shoot.mjs [--port 8901] [--cdp 9222]

import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchChrome, pageWsUrl, CDP, sleep, PROJECT } from './cdp.mjs';
import { ROUTE, checkState } from './route.mjs';

const args = process.argv.slice(2);
const port = Number((args.find((a) => a.startsWith('--port=')) || '--port=8901').split('=')[1]);
const cdpPort = Number((args.find((a) => a.startsWith('--cdp=')) || '--cdp=9222').split('=')[1]);

const SHOTS = {
  cover: '01-cover.jpg',
  surface: '02-surface.jpg',
  contact: '03-contact.jpg',
  win: '04-win.jpg',
};

async function main() {
  const server = await startServer(port);
  const chrome = await launchChrome(cdpPort);
  let failures = [];
  try {
    const cdp = new CDP(await pageWsUrl(cdpPort));
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.setViewport(1280, 720);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?frozen=1` });
    await cdp.waitFor(`window.__kestrel && typeof window.__kestrel.state === 'function'`, 15000);
    await cdp.evaluate('window.__kestrel.setSpeed(8)');
    await cdp.click(640, 360);
    await sleep(200);
    mkdirSync(`${PROJECT}screenshots`, { recursive: true });

    for (const step of ROUTE) {
      if (step.waitLanding) {
        await cdp.waitFor(`window.__kestrel && window.__kestrel.state().mode === 'surface'`, 30000);
        continue;
      }
      if (step.checkpoint) {
        if (step.select) await cdp.press(step.select);
        await sleep(300); // let the frame settle (frozen: the frame is deterministic)
        const state = await cdp.evaluate('window.__kestrel.state()');
        const bad = checkState(state, step.expect);
        if (bad.length) failures.push(`checkpoint ${step.checkpoint}: ${bad.join('; ')}`);
        const shot = await cdp.screenshot();
        const name = SHOTS[step.checkpoint];
        writeFileSync(`${PROJECT}screenshots/${name}`, shot);
        console.log(`${bad.length ? 'FAIL' : 'PASS'}  ${name} — ${shot.length} bytes (≤262144: ${shot.length <= 262144}) — ${JSON.stringify({ t: state.t, data: state.data, cr: state.cr, fuel: state.fuel, mode: state.mode })}`);
        continue;
      }
      await cdp.press(step.key);
      await sleep(60);
    }
    if (cdp.pageErrors.length) failures.push(`page errors: ${cdp.pageErrors.slice(0, 3).join(' | ')}`);
    if (failures.length) {
      console.log('FAILURES:\n' + failures.map((f) => '  - ' + f).join('\n'));
      process.exitCode = 1;
    } else {
      console.log('SHOOT OK — 4 screenshots written');
    }
  } finally {
    chrome.kill();
    server.kill();
  }
}

main().catch((e) => { console.error('SHOOT ERROR:', e.message); process.exitCode = 1; });
