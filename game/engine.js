// engine.js — the game loop, the keyboard + mouse, the landing physics, and the
// debug hook the test tools drive (window.__kestrel). Time only moves when the
// player acts, so two runs of the same keys give the same journal byte for byte.

import {
  WORLDS, MARKET, TIME,
} from './tables.js';
import {
  newGame, event, addTime, addData, flyTo, scanHere, hireNext, assignBridge, fitNext,
  buyFe, sellFe, sellFe20, buyHe, sellHe, refuel, foundOutpost, expandColony, colonyIncome,
  harvestRing, rescueKet, openDerelict, evaMove, evaDecode, evaSing, evaChoose,
  setStance, flyGates, snapshot, markSurfaceSnapshot,
} from './state.js';
import { renderOrbit, estBurnTo } from './orbit.js';
import { renderSurface } from './surface.js';
import { renderContact } from './contact.js';
import { renderWin } from './win.js';
import { ensureAudio, sfxScan, sfxDiscovery, sfxLand, sfxChoir, sfxClick } from './audio.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let S = newGame();
const ui = {
  lastTrade: 'LAST: BOUGHT 10 FE @ 2.3',
  suppressed: 0, collisions: 0,
  speed: 1, frozen: new URLSearchParams(location.search).has('frozen'),
  animT: 0, errors: [], clicks: [],
};
window.__kestrel = {
  state: () => snapshot(S),
  journal: () => S.journal,
  raw: () => JSON.parse(JSON.stringify(S, (k, v) => (v instanceof Set ? [...v] : v))),
  setSpeed: (n) => { ui.speed = n; },
  freeze: () => { ui.frozen = true; },
  unfreeze: () => { ui.frozen = false; },
  markSurface: () => markSurfaceSnapshot(S),
  errors: () => ui.errors,
  suppressed: () => ui.suppressed,
  collisions: () => ui.collisions,
  collisionLog: () => ui.collisionLog || [],
  press: (code) => onKey({ code }),
  restart: () => { S = newGame(); },
};
window.addEventListener('error', (e) => ui.errors.push(String(e.message || e.error)));
window.addEventListener('unhandledrejection', (e) => ui.errors.push(String(e.reason)));

/** Start a landing at a landable world: a real descent the player must manage. */
function startLanding() {
  const w = WORLDS[S.here];
  if (typeof S.here !== 'number' || !w.land || S.mode !== 'orbit') return false;
  S.mode = 'landing';
  S.landing = { world: S.here, alt: 48, vs: 0, hs: 0.8, pad: 12, throttle: 50, done: false, safe: false, steer: 0 };
  S.aura = 'ALERT';
  event(S, 'land', `LANDING — ${w.name} · ALT 48 m`, {});
  return true;
}

/** One physics step of the descent (dt in seconds). */
function tickLanding(dt) {
  const L = S.landing;
  if (!L || L.done) return;
  const targetVs = (100 - L.throttle) * 0.06; // throttle 50 -> 3.0 m/s (safe), 0 -> 6.0 (crash)
  L.vs += (targetVs - L.vs) * Math.min(1, dt * 2.5);
  L.alt -= L.vs * dt;
  L.hs *= Math.max(0, 1 - dt * 0.5);
  L.pad += (0 - L.pad) * Math.min(1, dt * 0.35); // the autopilot centres the pad
  if (L.steer !== 0) L.pad += L.steer * dt * 6;
  if (L.alt <= 0) {
    L.alt = 0;
    L.done = true;
    const safe = L.vs <= 4 && Math.abs(L.pad) <= 10;
    L.safe = safe;
    S.landings.push({ world: L.world, vs: L.vs, hs: L.hs, pad: L.pad, safe });
    if (safe) {
      S.lastLanding = { world: L.world, vs: L.vs, hs: L.hs, pad: L.pad, throttle: L.throttle, safe: true };
      addTime(S, TIME.land);
      event(S, 'land', `TOUCHDOWN — ${WORLDS[L.world].name} · V/S ${L.vs.toFixed(1)} ✓ SAFE`, {});
      S.mode = 'surface';
      S.surfaceWorld = L.world;
      S.aura = 'CURIOUS';
      sfxLand();
    } else {
      S.fuel = Math.max(0, S.fuel - 10);
      addTime(S, TIME.land);
      event(S, 'land', `CRASH — ${WORLDS[L.world].name} · V/S ${L.vs.toFixed(1)} · −10 FUEL · RETRY`, {});
      S.landing = { world: L.world, alt: 48, vs: 0, hs: 0.8, pad: 12, throttle: 50, done: false, safe: false, steer: 0 };
    }
  }
}

/** Sample the surface with the rover (+15 DATA, once per world). */
function sampleHere() {
  const w = WORLDS[S.here];
  if (typeof S.here !== 'number' || !w.sample || S.fits < 2) return false;
  if (!S.sampledHere) S.sampledHere = new Set();
  if (S.sampledHere.has(S.here)) return false;
  addTime(S, TIME.sample);
  S.samples++;
  S.sampledHere.add(S.here);
  addData(S, 15, `SAMPLED ${w.name}`);
  sfxDiscovery();
  return true;
}

/** The keyboard: one map per mode. Every action is a real state change. */
function onKey(e) {
  const code = e.code;
  ensureAudio();
  const mode = S.mode;
  if (mode === 'win') {
    if (code === 'KeyR') { S = newGame(); }
    return;
  }
  if (mode === 'landing') {
    const L = S.landing;
    if (!L) return;
    if (code === 'KeyW') L.throttle = Math.min(100, L.throttle + 5);
    if (code === 'KeyS') L.throttle = Math.max(0, L.throttle - 5);
    if (code === 'KeyA') L.pad -= 2;
    if (code === 'KeyD') L.pad += 2;
    return;
  }
  if (mode === 'contact') {
    const ev = S.eva;
    if (!ev) return;
    if (ev.choiceOpen && !ev.choiceMade) {
      if (code === 'Digit1') { evaChoose(S, 'BURN'); sfxChoir(); }
      if (code === 'Digit2') { evaChoose(S, 'SAVE'); sfxChoir(); }
      return;
    }
    if (code === 'KeyA') evaMove(S, -1);
    if (code === 'KeyD') evaMove(S, 1);
    if (code === 'KeyG') { if (evaDecode(S)) sfxDiscovery(); }
    if (code === 'Digit1') evaSing(S, 'LOW');
    if (code === 'Digit2') evaSing(S, 'MID');
    if (code === 'Digit3') evaSing(S, 'HIGH');
    if (code === 'Digit4') setStance(S, 'ANSWER');
    if (code === 'Digit5') setStance(S, 'SILENCE');
    if (code === 'Digit6') setStance(S, 'JOIN');
    if (code === 'KeyO' && ev.choiceMade) { S.mode = 'orbit'; S.eva = null; }
    return;
  }
  if (mode === 'surface') {
    // digits still select a world (the EST BURN pill follows the selection)
    if (/^Digit[0-9]$/.test(code)) {
      const n = code === 'Digit0' ? 9 : parseInt(code.slice(5), 10) - 1;
      S.selected = n;
      sfxClick();
      return;
    }
    if (code === 'KeyR') sampleHere();
    if (code === 'KeyF') foundOutpost(S);
    if (code === 'KeyX') expandColony(S);
    if (code === 'KeyC') colonyIncome(S);
    if (code === 'KeyO') { S.mode = 'orbit'; S.surfaceWorld = null; }
    return;
  }
  // orbit mode
  if (/^Digit[0-9]$/.test(code)) {
    const n = code === 'Digit0' ? 9 : parseInt(code.slice(5), 10) - 1;
    S.selected = n;
    sfxClick();
    return;
  }
  if (code === 'KeyT') {
    const ok = flyTo(S, S.selected);
    if (ok) sfxClick();
    return;
  }
  if (code === 'KeyE') { if (scanHere(S)) sfxScan(); return; }
  if (code === 'KeyY') { if (buyFe(S)) ui.lastTrade = 'LAST: BOUGHT 10 FE @ 2.3'; return; }
  if (code === 'KeyS') { // sell FE at the market here: 20 at once when the hold is full
    const mkt = typeof S.here === 'number' ? WORLDS[S.here].name : 'HEARTH';
    const n = S.cargo.fe;
    const ok = n >= 20 ? sellFe20(S, MARKET.feSell, mkt) : sellFe(S, MARKET.feSell, mkt);
    if (ok) ui.lastTrade = `LAST: SOLD ${n} FE @ ${MARKET.feSell.toFixed(1)}`;
    return;
  }
  if (code === 'KeyJ') { if (buyHe(S)) ui.lastTrade = 'LAST: BOUGHT 5 HE @ 7.0'; return; }
  if (code === 'KeyK') { if (sellHe(S)) ui.lastTrade = 'LAST: SOLD 5 HE @ 9.2'; return; }
  if (code === 'KeyH') { hireNext(S); return; }
  if (code === 'KeyB') { assignBridge(S); return; }
  if (code === 'KeyV') { fitNext(S); return; }
  if (code === 'KeyR') { refuel(S); return; }
  if (code === 'KeyU') { harvestRing(S); return; } // the ring at VOSS: +8 fuel
  if (code === 'KeyL') { startLanding(); return; }
  if (code === 'KeyD') { openDerelict(S); return; }
  if (code === 'KeyG') { flyGates(S); return; }
  if (code === 'KeyC') { // rescue KET at the BELT anomaly
    if (S.here === 9) rescueKet(S);
    return;
  }
}
window.addEventListener('keydown', onKey);

/** The mouse: click a chart row to select a world, a choice to answer it. */
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (W / rect.width);
  const y = (e.clientY - rect.top) * (H / rect.height);
  ensureAudio();
  if (S.mode === 'orbit') {
    // chart rows: x 16..240, y 96..286 (10 rows of 19px from y 96)
    if (x >= 16 && x <= 240 && y >= 96 && y <= 286) {
      const row = Math.floor((y - 96) / 19);
      if (row >= 0 && row < 10) { S.selected = row; sfxClick(); }
    }
  }
  if (S.mode === 'contact' && S.eva && S.eva.choiceOpen && !S.eva.choiceMade) {
    // choice modal options: x 396..884, option 1 y 204..248, option 2 y 256..300
    if (x >= 396 && x <= 884) {
      if (y >= 204 && y <= 248) { evaChoose(S, 'BURN'); sfxChoir(); }
      else if (y >= 256 && y <= 300) { evaChoose(S, 'SAVE'); sfxChoir(); }
    }
  }
});

/** The main loop: physics, then the scene for the current mode. */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!ui.frozen) ui.animT += dt;
  if (S.mode === 'landing') {
    for (let i = 0; i < ui.speed; i++) tickLanding(dt);
  }
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  const flame = ui.frozen ? 1 : 0.92 + 0.08 * Math.sin(ui.animT * 4);
  ui.flame = flame;
  if (S.mode === 'orbit') renderOrbit(ctx, S, ui);
  else if (S.mode === 'landing' || S.mode === 'surface') renderSurface(ctx, S, ui);
  else if (S.mode === 'contact') renderContact(ctx, S, ui);
  else if (S.mode === 'win') renderWin(ctx, S, ui);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
