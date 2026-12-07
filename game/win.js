// win.js — the finale: a BRIGHT dawn win screen. The four gates as a visible
// sequence with the KESTREL flying through the last one, eight crew celebrating
// on a sunlit deck, and three fully itemised ledgers that re-add exactly.

import { GATES } from './tables.js';
import { dataLedger, crLedger, fuelLedger } from './state.js';
import { drawHeader, drawFooter, newRegistry } from './hud.js';
import { brightSky, drawGate, drawChoirOrb } from './art.js';
import { drawRocket, drawFleetShip, drawCrewFigure } from './rocket.js';
import { mulberry32, tornPanel, fmtToSpare } from './util.js';

/** One ledger panel: a title, itemised rows with running totals, a TOTAL line. */
function drawLedgerPanel(ctx, x, y, w, h, title, rows, totalLabel, total) {
  const rng = mulberry32(171 + x);
  tornPanel(ctx, x, y, w, h, '#fef9e7', '#b45309', rng, 4);
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 12, y + 20);
  ctx.font = '11px Georgia, serif';
  const rowH = 12; // the CR panel holds 18 rows (START + 17 events) — 12px fits them all
  const maxRows = Math.floor((h - 52) / rowH);
  rows.slice(0, maxRows).forEach((r, i) => {
    const ry = y + 38 + i * rowH;
    ctx.fillStyle = '#1c1917';
    let label = r.label;
    // keep the label inside the panel: shorten from the middle, never the ends
    const maxLabelW = w - 110;
    while (ctx.measureText(label).width > maxLabelW && label.length > 12) {
      label = label.slice(0, -4) + '…';
    }
    ctx.fillText(label, x + 12, ry);
    ctx.fillStyle = '#0f766e';
    ctx.textAlign = 'right';
    const val = r.n === null ? '' : (r.n > 0 ? `+${r.n}` : `${r.n}`);
    const run = Number.isInteger(r.run) ? `${r.run}` : r.run.toFixed(1);
    ctx.fillText(`${val}  =  ${run}`, x + w - 12, ry);
    ctx.textAlign = 'left';
  });
  // total line
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 12, y + h - 26, w - 24, 1);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(totalLabel, x + 12, y + h - 8);
  ctx.fillStyle = '#166534';
  ctx.textAlign = 'right';
  const t = Number.isInteger(total) ? `${total}` : total.toFixed(1);
  ctx.fillText(t, x + w - 12, y + h - 8);
  ctx.textAlign = 'left';
}

/** The eight crew figures on the sunlit deck. */
function drawCelebration(ctx, s, y) {
  const figs = [
    { name: 'ANKA', role: 'CAPTAIN', color: '#14b8a6' },
    { name: 'ROOK', role: 'ENGINEER', color: '#f59e0b' },
    { name: 'VEX', role: 'PILOT', color: '#f97316' },
    { name: 'ILYA', role: 'SCIENTIST', color: '#a78bfa' },
    { name: 'MARLOWE', role: 'TRADER', color: '#fb7185' },
    { name: 'LIA', role: 'NAVIGATOR', color: '#0ea5e9', rescued: true },
    { name: 'ODO', role: 'PILOT', color: '#f59e0b', rescued: true },
    { name: 'KET', role: 'SURVEYOR', color: '#4ade80', rescued: true },
  ];
  // sunlit deck: a light paper strip with a shadow beneath
  ctx.fillStyle = 'rgba(255,251,235,0.85)';
  ctx.fillRect(0, y - 8, 1280, 118);
  ctx.fillStyle = 'rgba(20,8,30,0.15)';
  ctx.fillRect(0, y + 110, 1280, 6);
  figs.forEach((f, i) => {
    const x = 84 + i * 152;
    drawCrewFigure(ctx, x, y + 8, f.name, f.role, f.color, !!f.rescued, i % 3 === 0);
  });
}

/** Render the win mode (page 4): gates, rocket, crew, and the three ledgers. */
export function renderWin(ctx, s, ui) {
  const reg = newRegistry();
  brightSky(ctx, 1280, 720, 11);
  drawHeader(ctx, s, 0, 'CHART COMPLETE', reg);
  // title block
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE FINALE — FOUR GATES', 640, 62);
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('THE CHART IS COMPLETE', 640, 96);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#166534';
  ctx.fillText(`WORLDS CHARTED 10/10 ✓ · STANCE — ${s.stance || 'ANSWER'} ✓ · ENDING — ${s.ending || 'ANSWER THE CHOIR'}`, 640, 120);
  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`RESCUES ${s.rescues.length} · ONE LEFT BEHIND — BREN · THE CHOIR REMEMBERS`, 640, 140);
  // the four gates as a sequence, with the KESTREL flying through the last;
  // the gates sit high enough that their PASSED labels clear the crew's heads
  const gateY = 182;
  GATES.forEach((gt, i) => {
    const gx = 150 + i * 200;
    drawGate(ctx, gx, gateY, 36, gt.color, gt.name, s.gatesPassed > i);
    if (i < 3) {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(gx + 44, gateY);
      ctx.lineTo(gx + 156, gateY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });
  // the KESTREL, big, flying past the last gate with her flame lit — kept above the deck
  drawRocket(ctx, 1010, 165, 185, -0.5, 1, false);
  drawFleetShip(ctx, 1160, 150, 1.1, -0.5);
  drawFleetShip(ctx, 1120, 235, 0.8, -0.7, '#a78bfa');
  // the Choir orb, small and glowing, watching the celebration
  drawChoirOrb(ctx, 90, 120, 42, 23);
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE PALE CHOIR', 90, 178);
  // the crew, celebrating on the deck — low enough that their heads clear the
  // gate labels, high enough that the deck's shadow clears the ledgers
  drawCelebration(ctx, s, 280);
  // the three ledgers, fully itemised
  const dl = dataLedger(s);
  const cl = crLedger(s);
  const fl = fuelLedger(s, s.surfaceFuel ?? 127);
  drawLedgerPanel(ctx, 16, 396, 400, 282, 'DATA — RUN = SUM', dl.rows, 'TOTAL — DATA', dl.total);
  drawLedgerPanel(ctx, 432, 396, 400, 282, 'CR — RUN = SUM', cl.rows, 'TOTAL — CR', cl.total);
  // the fuel panel's title carries the cap note (the tank grew 140 → 180) —
  // the refuel row shows the new cap, so the ledger stays self-explanatory
  drawLedgerPanel(ctx, 848, 396, 416, 282, 'FUEL — RUN = TANK LEVEL · CAP 140→180', fl.rows, 'TANK — FUEL', fl.total);
  drawFooter(ctx, 4, `WIN · ${s.ending || 'ANSWER THE CHOIR'} · ${fmtToSpare(s.t)}`);
  ui.suppressed = reg.suppressed;
  ui.collisions = reg.collisions;
  ui.collisionLog = reg.collisionLog;
  return reg;
}
