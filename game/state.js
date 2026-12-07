// state.js — the run's state, its journal, and the ledgers the win screen re-adds.
// The route is a fixed sequence of real actions; every number comes from tables.js,
// so the ledgers reconcile exactly and two runs produce the same journal byte for byte.

import {
  GOAL_DATA, CLOCK_TOTAL, START_CR, START_FUEL, TANK_I_CAP, TANK_II_CAP,
  WORLDS, LEGS, HIRE_ORDER, FIT_GROUPS, MARKET, DERELICTS, GATES,
  DATA_VALUES, FUEL_VALUES, TIME,
} from './tables.js';
import { fmtStamp } from './util.js';

/** A fresh run. `here` is the world id or 'HEARTH' (home station). */
export function newGame() {
  return {
    mode: 'orbit', // orbit | landing | surface | contact | win
    here: 'HEARTH',
    selected: 0,
    t: 0,
    data: 0,
    cr: START_CR,
    fuel: START_FUEL,
    tankCap: TANK_I_CAP,
    cargo: { fe: 0, he: 0 },
    crew: ['ANKA'],
    hired: 0,
    bridgeAssigned: false,
    fits: 0, // FIT_GROUPS fitted
    worldsCharted: new Set(),
    scans: 0,
    glyphs: 0,
    decodes: 0,
    exchanges: 0,
    samples: 0,
    contacts: 0,
    choices: [], // {derelict, person, pick: 'BURN'|'SAVE', data, fuel}
    rescues: [], // names brought home
    leftBehind: [], // names left behind
    outpost: false,
    colony: 0, // 0 none, 1 founded, 2 thriving
    colonyIncomeTaken: 0,
    gatesPassed: 0,
    stance: null,
    ending: null,
    landings: [], // {world, vs, hs, pad, safe}
    lastLanding: null,
    ketRescued: false,
    won: false,
    act: 'I',
    aura: 'CURIOUS',
    log: [], // {t, text} last lines shown on screen
    journal: [], // every event, for the audit
    eva: null, // contact state while inside a derelict
    landing: null, // live landing physics
    tradeProfit: 0,
    surfaceWorld: null,
    contactWorld: null,
    surfaceT: null,
    surfaceFuel: null,
    scienceBonusGiven: false,
  };
}

/** Mark the surface snapshot (for the win fuel ledger's anchor): the fuel level the surface header shows. */
export function markSurfaceSnapshot(s) {
  s.surfaceT = s.t;
  s.surfaceFuel = s.fuel;
}

/** Append one event to the journal and the on-screen log. */
export function event(s, kind, text, delta) {
  const e = { t: s.t, kind, text, ...delta };
  s.journal.push(e);
  s.log.push({ t: s.t, text: `${fmtStamp(s.t)} ${text}` });
  if (s.log.length > 40) s.log.shift();
  return e;
}

export function addTime(s, min) { s.t += min; }
export function addData(s, n, why) {
  s.data += n;
  event(s, 'data', `${why} · +${n} DATA`, { data: n });
}
export function addCr(s, n, why) {
  s.cr = Math.round((s.cr + n) * 10) / 10;
  const sign = n >= 0 ? '+' : '';
  event(s, 'cr', `${why} · ${sign}${n.toFixed(1)} CR`, { cr: n });
}
export function addFuel(s, n, why) {
  s.fuel += n;
  event(s, 'fuel', `${why} · ${n >= 0 ? '+' : ''}${n} FUEL`, { fuel: n });
}

/** The flown burn for a leg: base * 0.7 (ENGINE, BURN −30%) * 0.8 (ROOK, BURN −20%)
 * once fitted/assigned — 0.56 together, as the LEGS comment promises. */
export function legBurn(s, leg) {
  let mult = 1;
  if (s.fits >= 1) mult *= 0.7;
  if (s.bridgeAssigned) mult *= 0.8;
  return Math.round(leg.base * mult);
}

/** Fly to a world: fuel, time, and the arrival log line. Returns false when the burn cannot be paid. */
export function flyTo(s, worldId) {
  const leg = LEGS.find((l) => l.to === worldId && (l.from === s.here || l.from === (typeof s.here === 'number' ? s.here : 'HEARTH')));
  if (!leg) return false;
  const burn = legBurn(s, leg);
  if (s.fuel < burn) return false;
  addTime(s, TIME.fly);
  addFuel(s, -burn, `FLY TO ${WORLDS[worldId].name}`);
  s.here = worldId;
  s.selected = worldId;
  return true;
}

/** Scan the world the ship is at: fixed DATA, +4 once from the SCIENCE station. */
export function scanHere(s) {
  const w = WORLDS[s.here];
  if (typeof s.here !== 'number' || s.worldsCharted.has(s.here)) return false;
  addTime(s, TIME.scan);
  addData(s, w.scan, `SCAN — ${w.name}`);
  if (s.bridgeAssigned && !s.scienceBonusGiven) {
    s.scienceBonusGiven = true;
    addData(s, DATA_VALUES.science, 'SCIENCE BONUS — ILYA');
  }
  s.worldsCharted.add(s.here);
  s.scans++;
  return true;
}

/** Hire the next crew member (10 CR, 5 min). */
export function hireNext(s) {
  if (s.hired >= HIRE_ORDER.length) return false;
  const c = HIRE_ORDER[s.hired];
  if (s.cr < c.cost) return false;
  addTime(s, TIME.hire);
  addCr(s, -c.cost, `HIRED ${c.name} · ${c.role}`);
  s.crew.push(c.name);
  s.hired++;
  return true;
}

/** Send the crew to their bridge stations: the bonuses become live. */
export function assignBridge(s) {
  if (s.bridgeAssigned || s.hired < HIRE_ORDER.length) return false;
  addTime(s, TIME.assign);
  s.bridgeAssigned = true;
  event(s, 'bridge', 'BRIDGE ASSIGNED — ALL STATIONS MANNED', {});
  return true;
}

/** Fit the next upgrade group (20 CR, 10 min). */
export function fitNext(s) {
  if (s.fits >= FIT_GROUPS.length) return false;
  const g = FIT_GROUPS[s.fits];
  if (s.cr < g.cost) return false;
  addTime(s, TIME.fit);
  addCr(s, -g.cost, `FIT ${g.names.join(' + ')}`);
  s.fits++;
  if (s.fits === 1) { s.tankCap = TANK_I_CAP; event(s, 'fit', 'FUEL CAP 140 · REFUEL', {}); }
  if (s.fits === 3) { s.tankCap = TANK_II_CAP; event(s, 'fit', 'TANK II FITTED — FUEL CAP 180', {}); }
  return true;
}

/** Buy 10 FE at the market (2.3 each). */
export function buyFe(s) {
  const cost = 10 * MARKET.feBuy;
  if (s.cr < cost) return false;
  addTime(s, TIME.trade);
  addCr(s, -cost, 'BOUGHT 10 FE @ 2.3');
  s.cargo.fe += 10;
  return true;
}

/** Sell FE at the current market's price. */
export function sellFe(s, price, marketName) {
  if (s.cargo.fe < 10) return false;
  const gain = Math.round(10 * price * 10) / 10;
  addTime(s, TIME.trade);
  addCr(s, gain, `SOLD 10 FE @ ${price.toFixed(2)} — ${marketName}`);
  s.cargo.fe -= 10;
  s.tradeProfit = Math.round((s.tradeProfit + (gain - 10 * MARKET.feBuy)) * 10) / 10;
  return true;
}

/** Sell 20 FE at once (the big Pyrrha run). */
export function sellFe20(s, price, marketName) {
  if (s.cargo.fe < 20) return false;
  const gain = Math.round(20 * price * 10) / 10;
  addTime(s, TIME.trade);
  addCr(s, gain, `SOLD 20 FE @ ${price.toFixed(2)} — ${marketName}`);
  s.cargo.fe -= 20;
  s.tradeProfit = Math.round((s.tradeProfit + (gain - 20 * MARKET.feBuy)) * 10) / 10;
  return true;
}

/** Buy 5 HE at the market (7.0 each). */
export function buyHe(s) {
  const cost = 5 * MARKET.heBuy;
  if (s.cr < cost) return false;
  addTime(s, TIME.trade);
  addCr(s, -cost, 'BOUGHT 5 HE @ 7.0');
  s.cargo.he += 5;
  return true;
}

/** Sell 5 HE at VOSS (9.2 each). */
export function sellHe(s) {
  if (s.cargo.he < 5) return false;
  const gain = Math.round(5 * MARKET.heSellVoss * 10) / 10;
  addTime(s, TIME.trade);
  addCr(s, gain, `SOLD 5 HE @ ${MARKET.heSellVoss.toFixed(1)} — VOSS`);
  s.cargo.he -= 5;
  s.tradeProfit = Math.round((s.tradeProfit + (gain - 5 * MARKET.heBuy)) * 10) / 10;
  return true;
}

/** Refuel to the tank cap at a market world. */
export function refuel(s) {
  if (s.fuel >= s.tankCap) return false;
  addTime(s, TIME.refuel);
  const got = s.tankCap - s.fuel;
  s.fuel = s.tankCap;
  event(s, 'fuel', `REFUEL — ${typeof s.here === 'number' ? WORLDS[s.here].name : s.here} → ${s.tankCap}`, { fuel: got, refuel: true, cap: s.tankCap });
  return true;
}

/** Found the outpost at TARROW, expand it to a colony, collect its income. */
export function foundOutpost(s) {
  if (s.here !== 3 || s.outpost || s.cr < 20) return false;
  addTime(s, TIME.found);
  addCr(s, -20, 'FOUNDED OUTPOST — TARROW');
  s.outpost = true;
  s.colony = 1;
  return true;
}
export function expandColony(s) {
  if (s.colony !== 1 || s.cr < 20) return false;
  addTime(s, TIME.expand);
  addCr(s, -20, 'EXPANDED COLONY — GARDEN + MARKET');
  addData(s, DATA_VALUES.colony, 'EXPANDED COLONY');
  s.colony = 2;
  s.act = 'II'; // the colony act: the chart is done, the settlement begins
  return true;
}
export function colonyIncome(s) {
  if (s.colony !== 2 || s.colonyIncomeTaken >= 1) return false;
  addTime(s, TIME.income);
  addCr(s, 40, 'COLONY INCOME ×1');
  s.colonyIncomeTaken++;
  // the surface snapshot: the fuel level the surface header shows from here on
  // (fuel does not change while on the surface, so this anchors the win ledger)
  markSurfaceSnapshot(s);
  return true;
}

/** Harvest the ring at VOSS: +8 fuel. */
export function harvestRing(s) {
  if (s.here !== 8) return false;
  addTime(s, TIME.harvest);
  addFuel(s, FUEL_VALUES.harvest, 'HARVEST RING — VOSS');
  return true;
}

/** The stranded surveyor KET at the BELT: rescue costs fuel, gives DATA, joins the crew. */
export function rescueKet(s) {
  if (s.here !== 9 || s.ketRescued || s.fuel < FUEL_VALUES.rescueKet) return false;
  addTime(s, TIME.rescueKet);
  addFuel(s, -FUEL_VALUES.rescueKet, 'RESCUED KET — THE SHATTERED BELT');
  addData(s, DATA_VALUES.rescueKet, 'RESCUED KET · SURVEYOR');
  s.ketRescued = true;
  s.rescues.push('KET');
  s.crew.push('KET');
  s.aura = 'RESCUE';
  return true;
}

/** Open a derelict: EVA interior with 3 rooms, 3 glyphs, a decode, 3 exchanges, a choice.
 * Entering the AIRLOCK collects its glyph at once (the first of three). */
export function openDerelict(s) {
  const d = DERELICTS.find((x) => x.world === s.here);
  if (!d || s.contacts >= 3) return false;
  s.eva = {
    derelict: d, room: 0, glyphsGot: 0, decoded: false,
    exchanges: 0, sung: [], choiceOpen: false, choiceMade: null,
  };
  s.mode = 'contact';
  s.contactWorld = s.here;
  s.act = 'III'; // the choir act: the derelicts are the Choir's story
  event(s, 'eva', `ENTERED DERELICT — ${d.name}`, {});
  s.eva.glyphsGot = 1;
  s.glyphs++;
  addData(s, DATA_VALUES.glyph, `GLYPH 1/3 — ${d.name}`);
  return true;
}

/** Walk the EVA: moving into a room collects its glyph (+6 DATA each). */
export function evaMove(s, dir) {
  const e = s.eva;
  if (!e) return false;
  const next = e.room + dir;
  if (next < 0 || next > 2) return false;
  e.room = next;
  if (e.glyphsGot <= next) {
    e.glyphsGot = next + 1;
    s.glyphs++;
    addData(s, DATA_VALUES.glyph, `GLYPH ${e.glyphsGot}/3 — ${e.derelict.name}`);
  }
  return true;
}

/** Decode the derelict's signal (+8 DATA, once per derelict). */
export function evaDecode(s) {
  const e = s.eva;
  if (!e || e.decoded || e.glyphsGot < 3) return false;
  e.decoded = true;
  s.decodes++;
  addData(s, DATA_VALUES.decode, `DECODED — ${e.derelict.name}`);
  return true;
}

/** Sing a tone to the Choir: one exchange (+12 DATA each, 3 per derelict). */
export function evaSing(s, tone) {
  const e = s.eva;
  if (!e || !e.decoded || e.exchanges >= 3 || e.sung.includes(tone)) return false;
  e.exchanges++;
  e.sung.push(tone);
  s.exchanges++;
  addData(s, DATA_VALUES.exchange, `SANG ${tone} · EXCHANGE ${e.exchanges} OF 3`);
  if (e.exchanges === 3) {
    e.choiceOpen = true;
    event(s, 'choice', `A LIFE ON THE OTHER SIDE OF THE DOOR — ${e.derelict.person} IS HURT`, {});
  }
  return true;
}

/** The trade-off choice: BURN 12 fuel to rescue (+20 DATA, they join) or SAVE fuel (+0, remembered). */
export function evaChoose(s, pick) {
  const e = s.eva;
  if (!e || !e.choiceOpen || e.choiceMade) return false;
  if (pick === 'BURN' && s.fuel < FUEL_VALUES.choiceBurn) return false;
  addTime(s, TIME.contact);
  const d = e.derelict;
  if (pick === 'BURN') {
    addFuel(s, -FUEL_VALUES.choiceBurn, `CHOICE — BURN 12 FUEL · RESCUE ${d.person}`);
    addData(s, DATA_VALUES.choiceBurn, `RESCUED ${d.person} · ${d.role}`);
    s.rescues.push(d.person);
    s.crew.push(d.person);
    s.aura = 'RESCUE';
  } else {
    addFuel(s, 0, `CHOICE — SAVE FUEL · LEAVE ${d.person}`);
    event(s, 'choice', `THE CHOIR REMEMBERS — ${d.person} LEFT BEHIND`, {});
    s.leftBehind.push(d.person);
  }
  s.choices.push({ derelict: d.name, person: d.person, pick, data: pick === 'BURN' ? DATA_VALUES.choiceBurn : 0, fuel: pick === 'BURN' ? -FUEL_VALUES.choiceBurn : 0 });
  e.choiceMade = pick;
  s.contacts++;
  if (s.contacts === 3) s.act = 'III';
  return true;
}

/** Set the stance at the Last Choir: ANSWER / SILENCE / JOIN. */
export function setStance(s, stance) {
  if (s.contacts < 3 || s.stance) return false;
  s.stance = stance;
  event(s, 'stance', `STANCE — ${stance} · THE ENDING IS SET`, {});
  return true;
}

/** Fly the four finale gates: each +10 DATA, 5 minutes. Then the chart is complete. */
export function flyGates(s) {
  if (s.worldsCharted.size < 10 || s.contacts < 3 || s.rescues.length < 1 || !s.stance) return false;
  for (const g of GATES) {
    addTime(s, TIME.gate);
    addData(s, DATA_VALUES.gate, `${g.name} PASSED ✓`);
    s.gatesPassed++;
  }
  s.won = true;
  s.ending = s.stance === 'ANSWER' ? 'ANSWER THE CHOIR' : s.stance === 'SILENCE' ? 'THE SILENT CHART' : 'JOIN THE CHOIR';
  s.mode = 'win';
  s.aura = 'TRIUMPHANT';
  event(s, 'win', `THE CHART IS COMPLETE — ${s.ending}`, {});
  return true;
}

/** The win screen's DATA ledger: grouped rows, each with a running total. */
export function dataLedger(s) {
  const rows = [];
  let run = 0;
  const push = (label, n) => { run += n; rows.push({ label, n, run }); };
  const scanSum = [...s.worldsCharted].reduce((a, id) => a + WORLDS[id].scan, 0);
  push(`SCANS — ${s.scans} WORLDS`, scanSum);
  push('SCIENCE BONUS — ILYA', s.bridgeAssigned ? DATA_VALUES.science : 0);
  push(`GLYPHS — ${s.glyphs} × 6`, s.glyphs * DATA_VALUES.glyph);
  push(`DECODES — ${s.decodes} × 8`, s.decodes * DATA_VALUES.decode);
  push(`EXCHANGES — ${s.exchanges} × 12`, s.exchanges * DATA_VALUES.exchange);
  push(`SAMPLES — ${s.samples} × 15`, s.samples * DATA_VALUES.sample);
  push('CHOICES — BURN +20 · SAVE +0 · BURN +20', s.choices.reduce((a, c) => a + c.data, 0));
  push('COLONY — TARROW', s.colony === 2 ? DATA_VALUES.colony : 0);
  push(`GATES — ${s.gatesPassed} × 10`, s.gatesPassed * DATA_VALUES.gate);
  push('RESCUED KET — THE BELT', s.ketRescued ? DATA_VALUES.rescueKet : 0);
  return { rows, total: run };
}

/** The win screen's CR ledger: every credit and debit in order, with a running total. */
export function crLedger(s) {
  const rows = [];
  let run = START_CR;
  rows.push({ label: 'START — CR 120', n: null, run });
  for (const e of s.journal) {
    if (e.kind !== 'cr') continue;
    run = Math.round((run + e.cr) * 10) / 10;
    rows.push({ label: e.text.replace(/ · [+-]?[\d.]+ CR$/, ''), n: e.cr, run });
  }
  return { rows, total: run };
}

/** The win screen's FUEL ledger: anchored at the surface snapshot, then every event to the end. */
export function fuelLedger(s, anchorLevel) {
  const rows = [];
  let run = anchorLevel;
  rows.push({ label: '… EARLIER — FUEL ' + anchorLevel, n: null, run });
  let past = false;
  for (const e of s.journal) {
    if (e.kind !== 'fuel') continue;
    // the anchor is the surface header: skip fuel events at or before it
    if (e.t <= s.surfaceT && !past) continue;
    past = true;
    if (e.refuel) { run = e.cap; rows.push({ label: e.text, n: null, run }); continue; }
    run += e.fuel;
    rows.push({ label: e.text.replace(/ · [+-]?\d+ FUEL$/, ''), n: e.fuel, run });
  }
  return { rows, total: run };
}

/** A snapshot of the run for a screenshot: header numbers + clock + act + selection. */
export function snapshot(s) {
  return {
    t: s.t, data: s.data, cr: s.cr, fuel: s.fuel, tankCap: s.tankCap,
    worlds: s.worldsCharted.size, crew: s.crew.length, mode: s.mode,
    here: s.here, selected: s.selected, act: s.act, aura: s.aura,
    choices: s.choices.map((c) => `${c.derelict} — ${c.pick}`),
    rescues: [...s.rescues], leftBehind: [...s.leftBehind],
    gates: s.gatesPassed, stance: s.stance, ending: s.ending, won: s.won,
    log: s.log.slice(-4).map((l) => l.text),
  };
}
