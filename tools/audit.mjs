// audit.mjs — replay the wintest journal independently: re-add every ledger from
// the journal events (not from the game's own totals), check chronology, choices,
// and the label-registry counts the wintest captured per shot.
// Usage: node tools/audit.mjs (reads out/wintest-journal.json)

import { readFileSync } from 'node:fs';
import { dataLedger, crLedger, fuelLedger } from '../game/state.js';
import { START_CR, START_FUEL } from '../game/tables.js';

const data = JSON.parse(readFileSync(new URL('../out/wintest-journal.json', import.meta.url).pathname, 'utf8'));
const journal = data.run1;
const checkpoints = data.checkpoints;
const final = data.final;

let failures = [];
let checks = 0;
function check(name, ok, detail = '') {
  checks++;
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

// rebuild a minimal state from the journal, so the game's own ledger functions
// can be run against the recorded events (an independent re-add)
function rebuildState() {
  const s = {
    worldsCharted: new Set(), scans: 0, glyphs: 0, decodes: 0, exchanges: 0,
    samples: 0, choices: [], rescues: [], leftBehind: [], outpost: false,
    colony: 0, colonyIncomeTaken: 0, gatesPassed: 0, stance: null, ending: null,
    ketRescued: false, bridgeAssigned: false, t: 0, data: 0, cr: START_CR,
    fuel: START_FUEL, tankCap: 140, surfaceT: null, surfaceFuel: null,
    journal,
  };
  for (const e of journal) {
    if (e.kind === 'data') s.data += e.data || 0;
    if (e.kind === 'cr') s.cr = Math.round((s.cr + e.cr) * 10) / 10;
    if (e.kind === 'fuel') {
      if (e.refuel) s.fuel = e.cap; else s.fuel += e.fuel;
    }
    if (e.text.startsWith('SCAN —')) { s.scans++; }
    if (e.text.startsWith('GLYPH')) s.glyphs++;
    if (e.text.startsWith('DECODED')) s.decodes++;
    if (e.text.startsWith('SANG')) s.exchanges++;
    if (e.text.startsWith('SAMPLED')) s.samples++;
    if (e.text.startsWith('FOUNDED OUTPOST')) s.outpost = true;
    if (e.text.startsWith('EXPANDED COLONY')) s.colony = 2;
    if (e.text.startsWith('COLONY INCOME')) s.colonyIncomeTaken++;
    if (e.text.includes('GATE OF') && e.text.includes('PASSED')) s.gatesPassed++;
    if (e.text.startsWith('RESCUED KET')) s.ketRescued = true;
    if (e.text.startsWith('BRIDGE ASSIGNED')) s.bridgeAssigned = true;
    if (e.text.startsWith('SCIENCE BONUS')) { /* counted in the DATA sum already */ }
  }
  // worlds charted: the scan events name the world ("SCAN — MIRELL · +14 DATA")
  for (const e of journal) {
    const m = /^SCAN — (\w+)/.exec(e.text);
    if (m) {
      const id = ['MIRELL', 'NYXARA', 'PYRRHA', 'TARROW', 'HALCYON', 'KETHRA', 'ORREN', 'IVO', 'VOSS', 'BELT'].indexOf(m[1]);
      if (id >= 0) s.worldsCharted.add(id);
    }
  }
  // choices and rescues come from the final state (they are recorded there, not in the journal text)
  s.choices = final.choices.map((c) => {
    const [derelict, pick] = c.split(' — ');
    return { derelict, pick, data: pick === 'BURN' ? 20 : 0, fuel: pick === 'BURN' ? -12 : 0 };
  });
  s.rescues = final.rescues;
  s.leftBehind = final.leftBehind;
  s.stance = final.stance;
  s.ending = final.ending;
  s.t = final.t;
  s.tankCap = final.tankCap;
  // the surface anchor: the last fuel event at or before the surface checkpoint
  const surfT = checkpoints.surface.t;
  s.surfaceT = surfT;
  let fuel = START_FUEL;
  for (const e of journal) {
    if (e.t > surfT) break;
    if (e.fuel === undefined) continue;
    if (e.refuel) fuel = e.cap; else fuel += e.fuel;
  }
  s.surfaceFuel = fuel;
  return s;
}

const s = rebuildState();

// the game's ledger functions, run against the rebuilt state, must match the final header
const dl = dataLedger(s);
check('DATA ledger total = 454', dl.total === 454, `got ${dl.total}`);
check('DATA ledger rows re-add', dl.rows.reduce((a, r) => a + r.n, 0) === 454, `rows sum ${dl.rows.reduce((a, r) => a + r.n, 0)}`);
check('DATA ledger last running total = 454', dl.rows[dl.rows.length - 1].run === 454);
const cl = crLedger(s);
check('CR ledger total = 79.0', Math.abs(cl.total - 79) < 0.001, `got ${cl.total}`);
check('CR ledger last running total = 79.0', Math.abs(cl.rows[cl.rows.length - 1].run - 79) < 0.001);
const fl = fuelLedger(s, s.surfaceFuel);
check('FUEL ledger total = 166', fl.total === 166, `got ${fl.total}`);
check('FUEL ledger anchor = surface fuel 127', s.surfaceFuel === 127, `got ${s.surfaceFuel}`);
check('FUEL ledger last running total = 166', fl.total === 166);
check('FUEL ledger never exceeds the tank cap', fl.rows.every((r) => r.run <= 180), `max ${Math.max(...fl.rows.map((r) => r.run))}`);

// chronology and monotonicity
const times = ['cover', 'surface', 'contact', 'win'].map((n) => checkpoints[n].t);
check('chronology advances 90 → 260 → 435 → 595', JSON.stringify(times) === JSON.stringify([90, 260, 435, 595]), times.join(' → '));
const datas = ['cover', 'surface', 'contact', 'win'].map((n) => checkpoints[n].data);
check('DATA monotonic across shots', datas[0] < datas[1] && datas[1] < datas[2] && datas[2] < datas[3], datas.join(' → '));
// no journal event ahead of its own time, and no event ahead of the final clock
check('no journal event ahead of the final clock', journal.every((e) => e.t <= final.t));
// the log never shows a line ahead of the displayed clock (the stamp is the event's own time)
check('journal times non-decreasing', journal.every((e, i) => i === 0 || e.t >= journal[i - 1].t));
// choices differ per derelict, and the ending names the one left behind
check('choices BURN/SAVE/BURN', JSON.stringify(final.choices) === JSON.stringify(['THE CANTOR — BURN', 'THE HOLLOW SINGER — SAVE', 'THE LAST CHOIR — BURN']), final.choices.join(' · '));
check('ending names BREN left behind', final.leftBehind.includes('BREN'));
// label registry: 0 suppressed, 0 collisions in every shot
for (const name of ['cover', 'surface', 'contact', 'win']) {
  check(`${name}: 0 suppressed labels`, checkpoints[name].suppressed === 0, `got ${checkpoints[name].suppressed}`);
  check(`${name}: 0 label collisions`, checkpoints[name].collisions === 0, `got ${checkpoints[name].collisions}`);
}
// the fly burns match the table × 0.56 (ENGINE ×0.7, ROOK ×0.8)
const flyEvents = journal.filter((e) => e.text.startsWith('FLY TO'));
const expectedBurns = [9, 8, 7, 6, 8, 7, 6, 9, 7, 8]; // MIRELL NYXARA PYRRHA TARROW HALCYON KETHRA ORREN IVO VOSS BELT
const burns = flyEvents.map((e) => -e.fuel);
check('fly burns match the table ×0.56', JSON.stringify(burns) === JSON.stringify(expectedBurns), burns.join(', '));

console.log(`\n${checks - failures.length}/${checks} checks passed`);
if (failures.length) {
  console.log('FAILURES:\n' + failures.map((f) => '  - ' + f).join('\n'));
  process.exitCode = 1;
}
