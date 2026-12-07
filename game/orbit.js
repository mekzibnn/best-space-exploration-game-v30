// orbit.js — the orbital hero: the star chart, the market, the bridge, and the
// cover's full-bleed spectacle (the Gate of Dawn, Mirell, and the KESTREL flying
// through them, big enough to know her at a glance).

import { WORLDS, CHART_POS, LEGS, MARKET } from './tables.js';
import { legBurn } from './state.js';
import { dawnSky, drawPlanet } from './art.js';
import { drawRocket } from './rocket.js';
import { drawHeader, drawLog, drawAura, drawFooter, drawChart, drawMarket, drawBridge, newRegistry, registerLabel } from './hud.js';
import { mulberry32, glow, tornPanel } from './util.js';

/** The burn to the selected world from here (the EST BURN pill's number). */
export function estBurnTo(s, worldId) {
  if (s.here === worldId) return 0;
  const leg = LEGS.find((l) => l.to === worldId && (l.from === s.here || l.from === (typeof s.here === 'number' ? s.here : 'HEARTH')));
  return leg ? legBurn(s, leg) : 0;
}

/** The star map: the ten worlds as a route network, the ship's position marked. */
function drawStarMap(ctx, s, x, y, w, h) {
  const rng = mulberry32(81);
  tornPanel(ctx, x, y, w, h, '#f5e6c8', '#b45309', rng, 4);
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE VEYL REACH', x + 12, y + 18);
  // route lines in visit order
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  order.forEach((id, i) => {
    const [px, py] = CHART_POS[id];
    const sx = x + 16 + (px / 200) * (w - 32);
    const sy = y + 28 + (py / 150) * (h - 40);
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.stroke();
  WORLDS.forEach((wd, id) => {
    const [px, py] = CHART_POS[id];
    const sx = x + 16 + (px / 200) * (w - 32);
    const sy = y + 28 + (py / 150) * (h - 40);
    ctx.fillStyle = wd.color;
    ctx.beginPath(); ctx.arc(sx, sy, s.worldsCharted.has(id) ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
    if (s.here === id) {
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.fillText('HERE', sx + 11, sy + 3);
    }
  });
}

/**
 * Render the orbit mode (the cover). `ui` carries the last trade line and the
 * button rectangles the engine uses for mouse clicks.
 */
export function renderOrbit(ctx, s, ui) {
  const reg = newRegistry();
  dawnSky(ctx, 1280, 720, 7);
  const cx = 700, cy = 300;
  // the Gate of Dawn: a giant gold ring the KESTREL flies through
  glow(ctx, cx, cy, 330, '#f59e0b', 0.5);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.24);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.ellipse(0, 0, 265, 205, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, 0, 265, 205, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Mirell, the ringed giant, glowing through the gate
  drawPlanet(ctx, cx, cy, 108, '#2dd4bf', '#0f766e', true);
  // the KESTREL, big and unmistakable, flying through the gate nose-up
  drawRocket(ctx, cx + 62, cy - 18, 245, -0.55, 1, false);
  // a second small ship, far off, for scale
  drawRocket(ctx, cx - 210, cy - 150, 54, -0.9, 0.7, false);
  // labels under the gate and the planet, on two lines so they never touch;
  // the gate's label sits BELOW the ring (the ring crosses y cy+179 at this x)
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIRELL — THE RINGED GIANT', cx - 40, cy + 152);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('GATE OF DAWN — THE FIRST GATE', cx + 130, cy + 225);
  registerLabel(reg, cx - 190, cy + 136, 300, 20, 'MIRELL');
  registerLabel(reg, cx + 10, cy + 209, 260, 20, 'GATE OF DAWN');
  // left: the chart. right: the star map and the market.
  drawChart(ctx, s, 16, 56, 224, 268, reg);
  drawStarMap(ctx, s, 1040, 56, 224, 150);
  drawMarket(ctx, s, 1040, 216, 224, 148, ui.lastTrade);
  // header pills (EST BURN shows the next leg's real cost)
  const sel = s.selected;
  const burn = estBurnTo(s, sel);
  drawHeader(ctx, s, burn, WORLDS[sel].name, reg);
  // bottom band: log + bridge + AURA
  drawLog(ctx, s, 16, 556, 420, 122);
  drawBridge(ctx, s, 448, 556, 560, 122, reg);
  drawAura(ctx, s, 1020, 556, 244, 122);
  drawFooter(ctx, 1, 'ORBIT');
  ui.suppressed = reg.suppressed;
  ui.collisions = reg.collisions;
  ui.collisionLog = reg.collisionLog;
  return reg;
}
