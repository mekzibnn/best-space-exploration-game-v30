// contact.js — First Contact inside the derelict: the giant glowing Choir orb fills
// the frame, the EVA interior is drawn beneath it, and the rescue choice is a modal
// the player must answer. The choices already made are recorded above it.

import { WORLDS, DERELICTS, SONGS, CHOIR_LINES } from './tables.js';
import { drawHeader, drawLog, drawAura, drawFooter, newRegistry, registerLabel } from './hud.js';
import { drawChoirOrb, drawGlyph, radiationHatch } from './art.js';
import { drawAstronaut } from './rocket.js';
import { estBurnTo } from './orbit.js';
import { mulberry32, tornPanel } from './util.js';

/** The "CHOICES SO FAR" strip: every choice already made, with its consequence. */
function drawChoicesSoFar(ctx, s, x, y, w, h) {
  const rng = mulberry32(121);
  tornPanel(ctx, x, y, w, h, '#1c1030', '#f59e0b', rng, 4);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('CHOICES SO FAR — RECORDED IN THE LEDGER', x + 12, y + 18);
  ctx.font = '12px Georgia, serif';
  const rows = s.choices.map((c) => {
    const d = DERELICTS.find((x) => x.name === c.derelict);
    return c.pick === 'BURN'
      ? `${c.derelict} — BURN 12 → +20 DATA · ${d.person} RESCUED ✓`
      : `${c.derelict} — SAVE · ${d.person} REMEMBERED`;
  });
  rows.forEach((r, i) => {
    ctx.fillStyle = r.includes('RESCUED') ? '#5eead4' : '#a78bfa';
    ctx.fillText(r, x + 12, y + 38 + i * 16);
  });
  if (rows.length === 0) {
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('No choices yet — the first derelict awaits.', x + 12, y + 38);
  }
}

/** The trade-off modal: a life on the other side of the door. */
function drawChoiceModal(ctx, s, x, y, w, h) {
  const rng = mulberry32(131);
  tornPanel(ctx, x, y, w, h, '#fef3c7', '#b45309', rng, 5);
  const e = s.eva;
  const d = e ? e.derelict : DERELICTS[2];
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('A LIFE ON THE OTHER SIDE OF THE DOOR', x + w / 2, y + 26);
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`${d.person} is hurt, and the derelict is venting air.`, x + w / 2, y + 46);
  ctx.fillText('Burn fuel to carry them home — or save the fuel and leave.', x + w / 2, y + 62);
  // option 1: BURN (teal, the generous choice)
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + 16, y + 76, w - 32, 44);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`1 — BURN 12 FUEL — RESCUE ${d.person}`, x + w / 2, y + 94);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('−12 FUEL · +20 DATA · ' + d.person + ' JOINS THE CREW', x + w / 2, y + 110);
  // option 2: SAVE (grey, the cold choice)
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(x + 16, y + 128, w - 32, 44);
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`2 — SAVE FUEL — LEAVE ${d.person}`, x + w / 2, y + 146);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('0 FUEL · +0 DATA · THE CHOIR REMEMBERS', x + w / 2, y + 162);
  ctx.fillStyle = '#57534e';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('THE CHOICE IS RECORDED IN THE LEDGER · IT SHAPES THE ENDING', x + w / 2, y + 190);
  ctx.textAlign = 'left';
}

/** The First Contact panel: the three songs, what was sung, the stance. */
function drawFirstContact(ctx, s, x, y, w, h) {
  const rng = mulberry32(141);
  tornPanel(ctx, x, y, w, h, '#1c1030', '#a78bfa', rng, 4);
  const e = s.eva;
  const d = e ? e.derelict : DERELICTS[2];
  ctx.fillStyle = '#c4b5fd';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('FIRST CONTACT', x + 12, y + 20);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(d.name, x + 12, y + 38);
  ctx.fillStyle = '#a78bfa';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText('“Answer, be silent, or join the choir.”', x + 12, y + 56);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('THE THREE SONGS', x + 12, y + 78);
  ctx.font = '12px Georgia, serif';
  SONGS.forEach((song, i) => {
    const sung = e && e.sung.includes(song);
    ctx.fillStyle = sung ? '#5eead4' : '#fef3c7';
    ctx.fillText(`${i + 1}  ${song}${sung ? ' ✓' : ''}`, x + 12, y + 98 + i * 16);
  });
  const sungSoFar = e && e.sung.length ? e.sung.join(' · ') : '—';
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`YOU SANG SO FAR ✓: ${sungSoFar}`, x + 12, y + 156);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`EXCHANGE ${e ? e.exchanges : 3} OF 3 · CONTACT ${Math.min(s.contacts + 1, 3)}/3`, x + 12, y + 176);
  ctx.fillStyle = s.stance ? '#5eead4' : '#fbbf24';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(s.stance ? `STANCE — ${s.stance} ✓` : 'STANCE — CHOOSE AT THE LAST CHOIR', x + 12, y + 196);
  ctx.fillStyle = '#a78bfa';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('G DECODE · A/D MOVE', x + 12, y + 216);
  ctx.fillText('C CONTACT · O ORBIT', x + 12, y + 232);
}

/** One EVA room: floor, glyph, glowing door, radiation where it belongs. */
function drawRoom(ctx, s, x, y, w, h, name, roomIdx, astronaut) {
  const rng = mulberry32(151 + roomIdx);
  tornPanel(ctx, x, y, w, h, '#241a3d', '#5b21b6', rng, 3);
  ctx.fillStyle = '#c4b5fd';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(name, x + 10, y + 18);
  // floor
  ctx.fillStyle = '#3b2f5e';
  ctx.fillRect(x + 6, y + h - 16, w - 12, 10);
  // glyph diamond (lit when collected)
  const e = s.eva;
  const lit = e ? e.glyphsGot > roomIdx : true;
  drawGlyph(ctx, x + w * 0.5, y + 52, 20, lit);
  // radiation in the middle room
  if (roomIdx === 1) radiationHatch(ctx, x + 12, y + h - 52, 74, 30);
  // glowing door, OPEN
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + w - 52, y + 34, 42, 56);
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + w - 52, y + 34, 42, 56);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OPEN ✓', x + w - 31, y + 66);
  ctx.textAlign = 'left';
  // the astronaut, tethered — placed high enough that the figure AND its
  // label (drawn at +52 from the origin) stay inside the room; before, the
  // origin sat at y+h-22, so the label fell 30px below the room and the log
  // panel drawn after it covered it up (rooms read as unlabelled figures)
  if (astronaut) drawAstronaut(ctx, x + 84, y + h - 62, astronaut.color, astronaut.label, astronaut.injured);
  // the dashed tether path between rooms
  if (roomIdx < 2) {
    ctx.strokeStyle = 'rgba(254,243,199,0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(x + w - 4, y + h / 2);
    ctx.lineTo(x + w + 24, y + h / 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** The glyphs / decode / EVA status panel for the bottom band. */
function drawGlyphPanel(ctx, s, x, y, w, h) {
  const rng = mulberry32(161);
  tornPanel(ctx, x, y, w, h, '#1c1030', '#f59e0b', rng, 4);
  const e = s.eva;
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`GLYPHS ${s.glyphs}/9 · DECODE ${e && e.decoded ? '✓' : '·'}`, x + 12, y + 20);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`CONTACT ${Math.min(s.contacts + 1, 3)}/3 · RESCUE —`, x + 12, y + 40);
  ctx.fillText(`CHOICES ${s.choices.length} · STANCE ${s.stance || '—'}`, x + 12, y + 58);
  ctx.fillStyle = '#a78bfa';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('A/D MOVE · G DECODE · C CONTACT', x + 12, y + 80);
  ctx.fillText('1 BURN · 2 SAVE · 4/5/6 STANCE', x + 12, y + 96);
}

/**
 * Render the contact mode (page 3): the giant Choir orb, the choice modal,
 * the recorded choices, the First Contact panel, and the drawn EVA interior.
 */
export function renderContact(ctx, s, ui) {
  const reg = newRegistry();
  // the orb fills the frame: gold light behind everything
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#1e1040');
  bg.addColorStop(0.5, '#3b1d5e');
  bg.addColorStop(1, '#1e1040');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 720);
  drawChoirOrb(ctx, 640, 340, 345, 21);
  // header first (over the orb's top edge)
  const sel = s.selected;
  drawHeader(ctx, s, estBurnTo(s, sel), WORLDS[sel].name, reg);
  // recorded choices, top-left; First Contact, top-right
  drawChoicesSoFar(ctx, s, 16, 52, 336, 72);
  drawFirstContact(ctx, s, 950, 52, 314, 244);
  // the choice modal, centre, on top of the orb
  drawChoiceModal(ctx, s, 380, 128, 520, 208);
  // the EVA interior: three drawn rooms
  const e = s.eva;
  const d = e ? e.derelict : DERELICTS[2];
  drawRoom(ctx, s, 16, 420, 400, 122, 'AIRLOCK', 0, { color: '#14b8a6', label: 'ANKA · CAPTAIN', injured: false });
  drawRoom(ctx, s, 440, 420, 400, 122, 'THE LONG HALL', 1, null);
  drawRoom(ctx, s, 864, 420, 400, 122, 'THE LAST CHOIR’S HEART', 2, { color: '#f59e0b', label: `${d.person} · INJURED`, injured: true });
  // the Choir's line, floating over the orb between modal and rooms — on a dark
  // band, because cream italic on bright gold does not read
  const line = CHOIR_LINES[s.contacts] || CHOIR_LINES[2];
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'center';
  const lw = ctx.measureText(`THE CHOIR SINGS: “${line}”`).width;
  ctx.fillStyle = 'rgba(28,16,48,0.82)';
  ctx.beginPath();
  ctx.roundRect(640 - lw / 2 - 14, 378, lw + 28, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.fillText(`THE CHOIR SINGS: “${line}”`, 640, 396);
  ctx.textAlign = 'left';
  registerLabel(reg, 200, 380, 880, 20, 'CHOIR LINE');
  // bottom band: log + AURA + glyphs
  drawLog(ctx, s, 16, 556, 420, 122);
  drawAura(ctx, s, 448, 556, 360, 122);
  drawGlyphPanel(ctx, s, 820, 556, 444, 122);
  drawFooter(ctx, 3, 'FIRST CONTACT');
  ui.suppressed = reg.suppressed;
  ui.collisions = reg.collisions;
  ui.collisionLog = reg.collisionLog;
  return reg;
}
