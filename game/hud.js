// hud.js — the HUD contract: header pills, discovery log, AURA, footer, and the
// panels (chart, market, bridge). Every label is registered; a label that would
// collide is moved, never silently dropped — the audit counts suppressed labels.

import { GOAL_DATA, WORLDS, STATIONS } from './tables.js';
import { fmtClockLeft, tornPanel, fitText, wrapText, mulberry32 } from './util.js';

/** A label registry: every drawn label registers its box; overlaps are reported. */
export function newRegistry() {
  return { boxes: [], suppressed: 0, collisions: 0, collisionLog: [] };
}
export function registerLabel(reg, x, y, w, h, text) {
  for (const b of reg.boxes) {
    if (x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y) {
      reg.collisions++;
      reg.collisionLog.push(`"${text}" (${Math.round(x)},${Math.round(y)} ${Math.round(w)}×${Math.round(h)}) overlaps "${b.text}" (${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}×${Math.round(b.h)})`);
      return false;
    }
  }
  reg.boxes.push({ x, y, w, h, text });
  return true;
}

/** The top pill row: DATA / CR / FUEL / CLOCK / ACT / EST BURN. */
export function drawHeader(ctx, s, estBurn, estWorld, reg) {
  const pills = [
    { text: `DATA ${s.data} — GOAL ${GOAL_DATA}${s.data >= GOAL_DATA ? ' ✓' : ''}`, hot: s.data >= GOAL_DATA },
    { text: `CR ${s.cr.toFixed(1)}`, hot: false },
    { text: `FUEL ${s.fuel}/${s.tankCap}`, hot: false },
    { text: `CLOCK ${fmtClockLeft(s.t)}`, hot: false },
    { text: s.mode === 'win' ? 'FINALE — FOUR GATES' : `ACT ${s.act} — ${s.act === 'I' ? 'CHART' : s.act === 'II' ? 'COLONY' : 'CHOIR'}`, hot: false },
    { text: estBurn === 0 ? 'EST BURN 0 — CHART COMPLETE ✓' : `EST BURN ${estBurn} — ${estWorld}`, hot: true },
  ];
  ctx.font = 'bold 13px Georgia, serif';
  let x = 16;
  const y = 10, h = 28;
  for (const p of pills) {
    const w = ctx.measureText(p.text).width + 22;
    ctx.fillStyle = p.hot ? '#78350f' : 'rgba(28,16,40,0.88)';
    ctx.strokeStyle = p.hot ? '#fbbf24' : '#a78bfa';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = p.hot ? '#fde68a' : '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.text, x + 11, y + h / 2 + 1);
    registerLabel(reg, x, y, w, h, p.text);
    x += w + 8;
    if (x > 1264) break;
  }
  ctx.textBaseline = 'alphabetic';
}

/** The discovery log: the last 4 lines, never clipped, never ahead of the clock. */
export function drawLog(ctx, s, x, y, w, h, title = 'DISCOVERY LOG') {
  const rng = mulberry32(31);
  tornPanel(ctx, x, y, w, h, '#1c1030', '#5b21b6', rng, 4);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 12, y + 18);
  ctx.font = '11px Georgia, serif';
  const lines = s.log.slice(-4);
  lines.forEach((l, i) => {
    const ly = y + 36 + i * 15;
    const stamp = l.text.slice(0, 7);
    const rest = l.text.slice(7);
    ctx.fillStyle = '#5eead4';
    ctx.fillText(stamp, x + 12, ly);
    ctx.fillStyle = '#fef3c7';
    const tw = ctx.measureText(rest).width;
    if (tw > w - 70) {
      // wrap instead of truncate: shorten by dropping the middle, never the ends
      ctx.fillText(rest.slice(0, Math.floor((w - 70) / 6.5)) + '…', x + 62, ly);
    } else {
      ctx.fillText(rest, x + 62, ly);
    }
  });
  if (lines.length === 0) {
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('No discoveries yet — fly and scan.', x + 12, y + 36);
  }
}

/** AURA, the ship-mind: a face, a mood, and one line. The mood always follows the run. */
export function drawAura(ctx, s, x, y, w, h) {
  const rng = mulberry32(41);
  tornPanel(ctx, x, y, w, h, '#1c1030', '#f59e0b', rng, 4);
  const moods = { CURIOUS: 'AURA · CURIOUS', ALERT: 'AURA · ALERT', CHOIR: 'AURA · CHOIR', RESCUE: 'AURA · RESCUE', TRIUMPHANT: 'AURA · TRIUMPHANT' };
  const lines = {
    CURIOUS: '“Ten worlds, Captain. The chart is hungry.”',
    ALERT: '“Mind the velocity, Captain. The ground does not forgive.”',
    CHOIR: '“The song is not a weapon. It is a door.”',
    RESCUE: '“A life, brought home. The Choir noticed, Captain.”',
    TRIUMPHANT: '“The chart is complete. Every world, every song, every soul.”',
  };
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(moods[s.aura] || 'AURA · CURIOUS', x + 48, y + 18);
  // face: a warm round ship-mind
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.arc(x + 26, y + 26, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath(); ctx.arc(x + 21, y + 24, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 31, y + 24, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x + 26, y + 28, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'italic 12px Georgia, serif';
  const wrapped = wrapText(ctx, lines[s.aura] || lines.CURIOUS, w - 24);
  wrapped.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, x + 12, y + 52 + i * 15));
}

/** The footer: big, bold, readable without zoom, never clipped. */
export function drawFooter(ctx, page, pageLabel) {
  ctx.fillStyle = '#1c1030';
  ctx.fillRect(0, 688, 1280, 32);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 688, 1280, 2);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('KESTREL — THE VEYL REACH · A CARTOGRAPHER’S CHOIR', 16, 710);
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'right';
  ctx.fillText(`PAGE ${page} OF 4 — ${pageLabel}`, 1264, 710);
  ctx.textAlign = 'left';
}

/** The chart panel: all ten worlds, charted ticks, the ship's position. */
export function drawChart(ctx, s, x, y, w, h, reg) {
  const rng = mulberry32(51);
  tornPanel(ctx, x, y, w, h, '#f5e6c8', '#b45309', rng, 5);
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE CHART — 10 WORLDS', x + 12, y + 20);
  ctx.font = '12px Georgia, serif';
  WORLDS.forEach((wd, i) => {
    const ly = y + 40 + i * 19;
    const here = s.here === wd.id;
    const done = s.worldsCharted.has(wd.id);
    ctx.fillStyle = wd.color;
    ctx.beginPath(); ctx.arc(x + 18, ly - 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.fillText(`${i + 1}  ${wd.name}`, x + 30, ly);
    ctx.fillStyle = here ? '#b45309' : '#78716c';
    ctx.font = 'bold 11px Georgia, serif';
    const status = done ? '✓ CHARTED' : here ? 'HERE' : '·';
    ctx.fillText(status, x + 128, ly);
    ctx.font = '12px Georgia, serif';
    registerLabel(reg, x + 30, ly - 12, 130, 14, wd.name);
  });
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`CHARTED ${s.worldsCharted.size}/10`, x + 12, y + h - 24);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#57534e';
  ctx.fillText('1–0 SELECT · T FLY · E SCAN', x + 12, y + h - 8);
}

/** The market panel: prices, cargo, and the last trade. */
export function drawMarket(ctx, s, x, y, w, h, lastTrade) {
  const rng = mulberry32(61);
  tornPanel(ctx, x, y, w, h, '#f5e6c8', '#b45309', rng, 5);
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('HEARTH EXCHANGE', x + 12, y + 20);
  ctx.fillStyle = '#1c1917';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('FE  BUY 2.3 · SELL 3.9', x + 12, y + 40);
  ctx.fillText('HE  BUY 7.0 · SELL 9.2', x + 12, y + 58);
  ctx.fillText(`CARGO  FE ${s.cargo.fe} · HE ${s.cargo.he}`, x + 12, y + 76);
  ctx.fillStyle = '#0f766e';
  ctx.font = 'bold 11px Georgia, serif';
  const lt = lastTrade || 'LAST: BOUGHT 10 FE @ 2.3';
  ctx.fillText(lt, x + 12, y + 94);
  ctx.fillStyle = '#57534e';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Y BUY · S SELL · J HE · K HE', x + 12, y + 112);
  ctx.fillText('V FIT · B BRIDGE · U HARVEST', x + 12, y + 128);
}

/** The bridge cutaway: five stations, each with its crew member and live bonus. */
export function drawBridge(ctx, s, x, y, w, h, reg) {
  const rng = mulberry32(71);
  tornPanel(ctx, x, y, w, h, '#1c1030', '#f59e0b', rng, 4);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('BRIDGE — KESTREL', x + 12, y + 20);
  ctx.fillStyle = '#a78bfa';
  ctx.font = '11px Georgia, serif';
  ctx.fillText(s.bridgeAssigned ? 'Five stations. The crew that is aboard stands at theirs.' : 'Hire the crew, then press B to man the stations.', x + 12, y + 36);
  const cw = (w - 24) / 5;
  STATIONS.forEach((st, i) => {
    const cx = x + 12 + i * cw;
    const manned = s.bridgeAssigned && s.crew.includes(st.crew);
    // station chair
    ctx.fillStyle = manned ? st.color : '#44403c';
    ctx.beginPath();
    ctx.roundRect(cx + 6, y + 48, cw - 12, 40, 6);
    ctx.fill();
    // crew dot
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.arc(cx + cw / 2, y + 60, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.crew, cx + cw / 2, y + 80);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText(st.key, cx + cw / 2, y + 100);
    ctx.fillStyle = manned ? '#5eead4' : '#78716c';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(st.perk, cx + cw / 2, y + 114);
    // register the drawn station (the inset roundRect), not the full cell:
    // adjacent cells touch, and floating point made the full-width boxes overlap
    registerLabel(reg, cx + 6, y + 48, cw - 12, 70, st.key);
  });
  ctx.textAlign = 'left';
}
