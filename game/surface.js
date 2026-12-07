// surface.js — the surface: a real-time landing (throttle, velocity, pad) and the
// living colony. The sky is dense — a big planet, clouds, sun — never empty.

import { WORLDS } from './tables.js';
import { drawHeader, drawLog, drawAura, drawFooter, newRegistry } from './hud.js';
import { drawRocket, drawRover, drawColonist } from './rocket.js';
import { drawPlanet } from './art.js';
import { estBurnTo } from './orbit.js';
import { mulberry32, glow, ellipse, tornPanel, paperGrain } from './util.js';

/** The landing telemetry panel: ALT / V/S / H/S / PAD / THROTTLE + the verdict. */
function drawTelemetry(ctx, s, x, y, w, h) {
  const rng = mulberry32(91);
  tornPanel(ctx, x, y, w, h, '#1c1030', '#14b8a6', rng, 4);
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  const world = s.surfaceWorld !== null ? WORLDS[s.surfaceWorld] : WORLDS[s.here];
  ctx.fillText(`LANDING — ${world.name}`, x + 12, y + 20);
  const L = s.lastLanding;
  const rows = L
    ? [
        ['ALT', '0 m'],
        ['V/S', `${L.vs.toFixed(1)} m/s ✓ SAFE`],
        ['H/S', `${L.hs.toFixed(1)} m/s ✓`],
        ['PAD', `${Math.abs(L.pad).toFixed(0)} m ✓`],
        ['THROTTLE', `${L.throttle}%`],
      ]
    : [
        ['ALT', '48 m'],
        ['V/S', '— m/s'],
        ['H/S', '— m/s'],
        ['PAD', '— m'],
        ['THROTTLE', '50%'],
      ];
  ctx.font = '12px Georgia, serif';
  rows.forEach((r, i) => {
    const ry = y + 42 + i * 19;
    ctx.fillStyle = '#a78bfa';
    ctx.fillText(r[0], x + 12, ry);
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(r[1], x + 92, ry);
  });
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(L ? 'TOUCHDOWN SAFE ✓ — ROVER READY' : 'LAND SOFTLY — V/S ≤ 4 · ON THE PAD', x + 12, y + h - 12);
  ctx.fillStyle = '#a78bfa';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('W/S THROTTLE · A/D STEER · L LAND', x + 12, y + h - 28);
}

/** The world card: the site, its anomaly, and the keys that work here. */
function drawWorldCard(ctx, s, x, y, w, h) {
  const rng = mulberry32(101);
  tornPanel(ctx, x, y, w, h, '#f5e6c8', '#b45309', rng, 4);
  const world = s.surfaceWorld !== null ? WORLDS[s.surfaceWorld] : WORLDS[s.here];
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(world.name, x + 12, y + 20);
  ctx.fillStyle = '#1c1917';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(world.site, x + 12, y + 38);
  ctx.fillStyle = world.color;
  ctx.beginPath(); ctx.arc(x + 18, y + 56, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.fillText(`SCAN +${world.scan} DATA ✓`, x + 32, y + 60);
  ctx.fillStyle = '#57534e';
  ctx.font = '11px Georgia, serif';
  const keys = world.colony
    ? 'F FOUND · X EXPAND · C INCOME'
    : world.sample ? 'R SAMPLE (ROVER) · O ORBIT' : 'O RETURN TO ORBIT';
  ctx.fillText(keys, x + 12, y + 78);
  ctx.fillText('D DERELICT · G GATES WHEN READY', x + 12, y + 94);
}

/** The colony: two warm domes, a green garden, a market stall, working colonists. */
function drawColony(ctx, x, y, s) {
  // garden: crop rows
  ctx.fillStyle = '#166534';
  for (let r = 0; r < 4; r++) {
    ctx.fillRect(x + r * 46, y, 34, 10);
  }
  ctx.fillStyle = '#4ade80';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.beginPath(); ctx.arc(x + r * 46 + 6 + c * 8, y + 5, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // domes: warm-lit paper domes
  for (const [dx, dy, dr] of [[x + 220, y - 6, 34], [x + 300, y - 2, 26]]) {
    const g = ctx.createLinearGradient(dx - dr, dy - dr, dx + dr, dy + dr);
    g.addColorStop(0, '#fef3c7');
    g.addColorStop(1, '#f59e0b');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(dx, dy, dr, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(dx - 4, dy - 2, 8, 10);
  }
  // market stall with its price board
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 380, y - 34, 90, 34);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(x + 384, y - 30, 82, 26);
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET', x + 425, y - 19);
  ctx.font = '10px Georgia, serif';
  ctx.fillText('FE 3.9 · HE 9.2', x + 425, y - 7);
  ctx.textAlign = 'left';
  // colonists at work
  drawColonist(ctx, x + 60, y + 18, 1);
  drawColonist(ctx, x + 150, y + 20, 0.9);
  ctx.fillStyle = '#166534';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('OUTPOST — TARROW · THRIVING ✓', x + 4, y - 22);
  ctx.fillStyle = '#0f766e';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('COLONY INCOME +40 CR', x + 4, y - 8);
}

/**
 * Render the surface mode. `landing` is the live descent (or null when landed);
 * the screenshot is taken landed, with the KESTREL big on her pad.
 */
export function renderSurface(ctx, s, ui) {
  const reg = newRegistry();
  // dense sky: dawn gradient + a big planet + clouds + sun — no empty band
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#7c3aed');
  g.addColorStop(0.35, '#e11d48');
  g.addColorStop(0.6, '#fda4af');
  g.addColorStop(1, '#fde68a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  glow(ctx, 1080, 90, 120, '#fef9c3', 0.7);
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath(); ctx.arc(1080, 90, 26, 0, Math.PI * 2); ctx.fill();
  // HALCYON hangs huge in the sky
  drawPlanet(ctx, 1020, 150, 92, '#7dd3fc', '#075985', false);
  // clouds across the whole sky
  const rng = mulberry32(111);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 12; i++) {
    const cx = rng() * 1280, cy = 60 + rng() * 300, cs = 30 + rng() * 55;
    ellipse(ctx, cx, cy, cs, cs * 0.32);
    ellipse(ctx, cx + cs * 0.5, cy + 6, cs * 0.65, cs * 0.26);
  }
  paperGrain(ctx, 0, 0, 1280, 720, 113, 160, 0.03);
  // ground: garden terrain, warm and lit
  const gg = ctx.createLinearGradient(0, 470, 0, 688);
  gg.addColorStop(0, '#86efac');
  gg.addColorStop(0.5, '#4ade80');
  gg.addColorStop(1, '#166534');
  ctx.fillStyle = gg;
  ctx.fillRect(0, 470, 1280, 218);
  ctx.fillStyle = 'rgba(22,101,52,0.35)';
  for (let i = 0; i < 24; i++) {
    const gx = (i * 53) % 1280;
    ctx.fillRect(gx, 560 + ((i * 37) % 110), 26, 4);
  }
  // the landing pad: a dashed ring, centre stage
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.ellipse(640, 600, 130, 26, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANDING PAD', 640, 648);
  // the KESTREL, landed nose-up, big — her flame off, legs down
  const L = s.landing;
  if (L && !L.done) {
    // descending: dashed trajectory + flame + the pad below
    ctx.strokeStyle = 'rgba(254,243,199,0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(640, 120); ctx.lineTo(640, 600); ctx.stroke();
    ctx.setLineDash([]);
    const y = 600 - (L.alt / 48) * 420;
    drawRocket(ctx, 640, y, 250, 0, 1, false);
  } else {
    drawRocket(ctx, 640, 470, 265, 0, 0, true);
  }
  // the rover, deployed beside the pad
  drawRover(ctx, 880, 590, 1.1, true);
  // the colony, thriving, on the upper ground to the left of the pad — above the
  // log panel (y 556+), which used to hide the domes and the garden behind it
  drawColony(ctx, 60, 520, s);
  // header, telemetry, world card, bottom band, footer
  const sel = s.selected;
  drawHeader(ctx, s, estBurnTo(s, sel), WORLDS[sel].name, reg);
  drawTelemetry(ctx, s, 16, 56, 220, 168);
  drawWorldCard(ctx, s, 1040, 56, 224, 112);
  drawLog(ctx, s, 16, 556, 420, 122);
  drawAura(ctx, s, 1020, 556, 244, 122);
  // colony banner between log and AURA, low on the ground and clear of the
  // LANDING PAD label (640, 648) — centred to the right of the pad instead
  ctx.fillStyle = s.colony === 2 ? '#166534' : '#78350f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.colony === 2 ? 'COLONY THRIVING ✓ · INCOME +40 CR' : 'OUTPOST — TARROW', 900, 660);
  drawFooter(ctx, 2, 'SURFACE');
  ui.suppressed = reg.suppressed;
  ui.collisions = reg.collisions;
  ui.collisionLog = reg.collisionLog;
  return reg;
}
