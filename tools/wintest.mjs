// wintest.mjs — the full playthrough, driven by real CDP key presses through the
// exact route. Runs twice and demands the journals be byte-identical.
// Usage: node tools/wintest.mjs [--port 8901] [--cdp 9222]

import { writeFileSync } from 'node:fs';
import { startServer, launchChrome, pageWsUrl, CDP, sleep } from './cdp.mjs';
import { ROUTE, EXPECTED_FINAL, checkState } from './route.mjs';

const args = process.argv.slice(2);
const port = Number((args.find((a) => a.startsWith('--port=')) || '--port=8901').split('=')[1]);
const cdpPort = Number((args.find((a) => a.startsWith('--cdp=')) || '--cdp=9222').split('=')[1]);

let failures = [];
let checks = 0;
function check(name, ok, detail = '') {
  checks++;
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function driveRoute(cdp) {
  const checkpoints = {};
  for (const step of ROUTE) {
    if (step.waitLanding) {
      // the descent is real-time physics; wait for the touchdown (surface mode)
      await cdp.waitFor(`window.__kestrel && window.__kestrel.state().mode === 'surface'`, 30000);
      continue;
    }
    if (step.checkpoint) {
      if (step.select) await cdp.press(step.select);
      await sleep(120);
      const state = await cdp.evaluate('window.__kestrel.state()');
      const suppressed = await cdp.evaluate('window.__kestrel.suppressed()');
      const collisions = await cdp.evaluate('window.__kestrel.collisions()');
      checkpoints[step.checkpoint] = { ...state, suppressed, collisions };
      const bad = checkState(state, step.expect);
      check(`checkpoint ${step.checkpoint}`, bad.length === 0, bad.join('; '));
      check(`  ${step.checkpoint}: 0 suppressed labels`, suppressed === 0, `got ${suppressed}`);
      check(`  ${step.checkpoint}: 0 label collisions`, collisions === 0, `got ${collisions}`);
      continue;
    }
    await cdp.press(step.key);
    await sleep(60);
  }
  return checkpoints;
}

async function main() {
  const server = await startServer(port);
  const chrome = await launchChrome(cdpPort);
  try {
    const cdp = new CDP(await pageWsUrl(cdpPort));
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.setViewport(1280, 720);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?frozen=1` });
    await cdp.waitFor(`window.__kestrel && typeof window.__kestrel.state === 'function'`, 15000);
    await cdp.evaluate('window.__kestrel.setSpeed(8)');
    await cdp.click(640, 360); // focus the canvas
    await sleep(200);

    const runs = [];
    for (let run = 0; run < 2; run++) {
      if (run === 1) {
        await cdp.evaluate('window.__kestrel.restart()');
        await cdp.evaluate('window.__kestrel.setSpeed(8)');
        await sleep(200);
      }
      const checkpoints = await driveRoute(cdp);
      const state = await cdp.evaluate('window.__kestrel.state()');
      const raw = await cdp.evaluate('window.__kestrel.raw()');
      const journal = await cdp.evaluate('window.__kestrel.journal()');
      runs.push({ checkpoints, state, raw, journal });
    }

    const r = runs[0];
    const raw = r.raw;
    const st = r.state;

    // the win and the final numbers
    check('WIN', st.won === true && st.mode === 'win');
    check('DATA 454', st.data === 454, `got ${st.data}`);
    check('CR 79.0', Math.abs(st.cr - 79) < 0.001, `got ${st.cr}`);
    check('FUEL 166/180', st.fuel === 166 && st.tankCap === 180, `got ${st.fuel}/${st.tankCap}`);
    check('WORLDS 10/10', st.worlds === 10, `got ${st.worlds}`);
    check('t 595/900', st.t === 595, `got ${st.t}`);
    check('ending ANSWER THE CHOIR', st.ending === 'ANSWER THE CHOIR', `got ${st.ending}`);
    check('stance ANSWER', st.stance === 'ANSWER');

    // every system the route must use
    check('trade profit > 0', raw.tradeProfit > 0, `got ${raw.tradeProfit}`);
    check('upgrades 3/3 (fits)', raw.fits === 3, `got ${raw.fits}`);
    check('Choir 3/3 contacts', raw.contacts === 3, `got ${raw.contacts}`);
    check('exchanges 9', raw.exchanges === 9, `got ${raw.exchanges}`);
    check('decodes 3', raw.decodes === 3, `got ${raw.decodes}`);
    check('glyphs 9', raw.glyphs === 9, `got ${raw.glyphs}`);
    check('outpost + colony thriving', raw.outpost === true && raw.colony === 2, `outpost=${raw.outpost} colony=${raw.colony}`);
    check('colony income taken', raw.colonyIncomeTaken === 1, `got ${raw.colonyIncomeTaken}`);
    check('crew 5 hired + 3 rescued = 8', st.crew === 8, `got ${st.crew}`);
    check('bridge assigned (bonuses live)', raw.bridgeAssigned === true);
    check('landings 3, all safe', raw.landings.length === 3 && raw.landings.every((l) => l.safe), `got ${JSON.stringify(raw.landings)}`);
    check('samples 3', raw.samples === 3, `got ${raw.samples}`);
    check('gates 4/4', raw.gatesPassed === 4, `got ${raw.gatesPassed}`);
    check('rescues 3 (LIA, ODO, KET)', JSON.stringify([...raw.rescues].sort()) === JSON.stringify(['KET', 'LIA', 'ODO']), `got ${raw.rescues}`);
    check('left behind 1 (BREN)', JSON.stringify(raw.leftBehind) === JSON.stringify(['BREN']), `got ${raw.leftBehind}`);
    check('choices differ (BURN/SAVE/BURN)', JSON.stringify(raw.choices.map((c) => c.pick)) === JSON.stringify(['BURN', 'SAVE', 'BURN']), `got ${JSON.stringify(raw.choices.map((c) => c.pick))}`);
    check('surface snapshot anchored', raw.surfaceT === 260 && raw.surfaceFuel === 127, `t=${raw.surfaceT} fuel=${raw.surfaceFuel}`);

    // the ledgers re-add exactly (recomputed here from the journal, independent of the game)
    const dataSum = r.journal.filter((e) => e.data !== undefined).reduce((a, e) => a + e.data, 0);
    check('journal DATA sums to 454', dataSum === 454, `got ${dataSum}`);
    const crSum = 120 + r.journal.filter((e) => e.cr !== undefined).reduce((a, e) => a + e.cr, 0);
    check('journal CR sums to 79.0', Math.abs(crSum - 79) < 0.001, `got ${crSum}`);
    // fuel: start 140, every fuel event, refuels set the level to their cap
    let fuel = 140;
    for (const e of r.journal) {
      if (e.fuel === undefined) continue;
      if (e.refuel) fuel = e.cap; else fuel += e.fuel;
    }
    check('journal FUEL ends at 166', fuel === 166, `got ${fuel}`);
    // the clock never runs ahead of the log: every log line's stamp is the event's own time
    const clockAhead = r.journal.some((e) => e.t > st.t);
    check('no journal event ahead of the final clock', !clockAhead);
    // DATA is monotonic across the checkpoints
    const seq = ['cover', 'surface', 'contact', 'win'].map((n) => r.checkpoints[n].data);
    check('DATA monotonic across shots', seq[0] < seq[1] && seq[1] < seq[2] && seq[2] < seq[3], seq.join(' → '));

    // determinism: two runs, same journal byte for byte
    const j1 = JSON.stringify(runs[0].journal);
    const j2 = JSON.stringify(runs[1].journal);
    check('deterministic: journals byte-identical', j1 === j2, `run1 ${j1.length}B, run2 ${j2.length}B`);
    const s1 = JSON.stringify(runs[0].state);
    const s2 = JSON.stringify(runs[1].state);
    check('deterministic: final states identical', s1 === s2);

    // no page errors in either run
    check('0 page errors', cdp.pageErrors.length === 0, cdp.pageErrors.slice(0, 3).join(' | '));
    check('0 console errors', cdp.consoleErrors.length === 0, cdp.consoleErrors.slice(0, 3).join(' | '));

    // save the journal for the audit tool
    writeFileSync(new URL('../out/wintest-journal.json', import.meta.url).pathname, JSON.stringify({ run1: runs[0].journal, checkpoints: r.checkpoints, final: st }, null, 2));
    console.log(`\n${checks - failures.length}/${checks} checks passed`);
    if (failures.length) {
      console.log('FAILURES:\n' + failures.map((f) => '  - ' + f).join('\n'));
      process.exitCode = 1;
    }
  } finally {
    chrome.kill();
    server.kill();
  }
}

main().catch((e) => { console.error('WINTEST ERROR:', e.message); process.exitCode = 1; });
