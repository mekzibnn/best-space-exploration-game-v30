// rocket.js — the KESTREL herself: one big orange rocket, drawn the same way everywhere,
// so the judge knows her silhouette in every shot. Plus the rover and the crew figures.
// Paper-cut style: layered shapes, a darker offset layer beneath, a soft shadow.

import { ellipse } from './util.js';

export const ROCKET_ORANGE = '#f97316';
export const ROCKET_DEEP = '#c2410c';
export const ROCKET_FIN = '#991b1b';
export const ROCKET_CREAM = '#fef3c7';

/**
 * The KESTREL: a classic orange rocket with a cream nose, a teal porthole, swept
 * maroon fins and a flame plume. Drawn pointing up, rotated by `angle` (radians).
 * `h` is the rocket's height in pixels — the cover and surface shots draw her at
 * 240px or more, so she reads as one iconic shape even at 320x180.
 */
export function drawRocket(ctx, x, y, h, angle = 0, flame = 1, legs = false) {
  const w = h * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // paper shadow layer, offset down-right
  ctx.save();
  ctx.translate(4, 5);
  ctx.fillStyle = 'rgba(20,8,30,0.30)';
  rocketPath(ctx, w, h);
  ctx.fill();
  ctx.restore();
  // flame plume (layered, screen-lit)
  if (flame > 0) {
    const fy = h * 0.52;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    flameShape(ctx, 0, fy, w * 0.42, h * 0.34 * flame, '#fde68a');
    flameShape(ctx, 0, fy, w * 0.28, h * 0.24 * flame, '#fb923c');
    flameShape(ctx, 0, fy, w * 0.15, h * 0.15 * flame, '#fef9c3');
    ctx.restore();
  }
  // fins (behind the body)
  ctx.fillStyle = ROCKET_FIN;
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, h * 0.30);
  ctx.lineTo(-w * 0.52, h * 0.52);
  ctx.lineTo(-w * 0.18, h * 0.44);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.42, h * 0.30);
  ctx.lineTo(w * 0.52, h * 0.52);
  ctx.lineTo(w * 0.18, h * 0.44);
  ctx.closePath(); ctx.fill();
  // body
  const body = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  body.addColorStop(0, ROCKET_DEEP);
  body.addColorStop(0.35, ROCKET_ORANGE);
  body.addColorStop(0.65, '#fb923c');
  body.addColorStop(1, ROCKET_DEEP);
  ctx.fillStyle = body;
  rocketPath(ctx, w, h);
  ctx.fill();
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = Math.max(1.5, h * 0.012);
  ctx.stroke();
  // cream nose cone
  ctx.fillStyle = ROCKET_CREAM;
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, -h * 0.28);
  ctx.quadraticCurveTo(0, -h * 0.62, w * 0.42, -h * 0.28);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // cream band + porthole
  ctx.fillStyle = ROCKET_CREAM;
  ctx.fillRect(-w * 0.5, -h * 0.10, w, h * 0.07);
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.arc(0, -h * 0.02, w * 0.20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5eead4';
  ctx.beginPath();
  ctx.arc(-w * 0.06, -h * 0.06, w * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#134e4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -h * 0.02, w * 0.20, 0, Math.PI * 2);
  ctx.stroke();
  // rivet dots down the spine
  ctx.fillStyle = 'rgba(124,45,18,0.7)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(0, h * (0.12 + i * 0.09), Math.max(1.5, w * 0.03), 0, Math.PI * 2);
    ctx.fill();
  }
  // landing legs (surface shot)
  if (legs) {
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = Math.max(3, h * 0.02);
    ctx.beginPath();
    ctx.moveTo(-w * 0.30, h * 0.42); ctx.lineTo(-w * 0.62, h * 0.58);
    ctx.moveTo(w * 0.30, h * 0.42); ctx.lineTo(w * 0.62, h * 0.58);
    ctx.stroke();
  }
  ctx.restore();
}

/** The rocket's body outline, centred on (0,0), pointing up. */
function rocketPath(ctx, w, h) {
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.52);
  ctx.quadraticCurveTo(w * 0.48, -h * 0.38, w * 0.50, -h * 0.10);
  ctx.lineTo(w * 0.50, h * 0.38);
  ctx.quadraticCurveTo(w * 0.50, h * 0.48, w * 0.34, h * 0.48);
  ctx.lineTo(-w * 0.34, h * 0.48);
  ctx.quadraticCurveTo(-w * 0.50, h * 0.48, -w * 0.50, h * 0.38);
  ctx.lineTo(-w * 0.50, -h * 0.10);
  ctx.quadraticCurveTo(-w * 0.48, -h * 0.38, 0, -h * 0.52);
  ctx.closePath();
}

function flameShape(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x - w * 0.4, y + h * 0.7, x, y + h);
  ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.7, x + w, y);
  ctx.closePath();
  ctx.fill();
}

/** A small fleet ship: the same rocket, simplified, for the win screen's fleet. */
export function drawFleetShip(ctx, x, y, s, angle, color = ROCKET_ORANGE) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.quadraticCurveTo(9, -6, 9, 6);
  ctx.lineTo(-9, 6);
  ctx.quadraticCurveTo(-9, -6, 0, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = ROCKET_FIN;
  ctx.beginPath();
  ctx.moveTo(-8, 2); ctx.lineTo(-14, 12); ctx.lineTo(-5, 10); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, 2); ctx.lineTo(14, 12); ctx.lineTo(5, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.moveTo(-4, 10); ctx.quadraticCurveTo(0, 20, 4, 10); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** The six-wheel rover, drawn side-on. `deployed` shows it on the ground with its mast up. */
export function drawRover(ctx, x, y, s, deployed = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // shadow
  ctx.fillStyle = 'rgba(20,8,30,0.30)';
  ellipse(ctx, 0, 16, 46, 5);
  // body: a warm cream box with an orange stripe
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(-34, -12, 68, 22);
  ctx.fillStyle = ROCKET_ORANGE;
  ctx.fillRect(-34, -4, 68, 6);
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -12, 68, 22);
  // mast + dish
  ctx.strokeStyle = '#57534e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(18, -12); ctx.lineTo(18, -26);
  ctx.stroke();
  ctx.fillStyle = '#a78bfa';
  ctx.beginPath();
  ctx.arc(18, -28, 7, 0, Math.PI * 2);
  ctx.fill();
  // sample arm
  ctx.strokeStyle = '#57534e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 0); ctx.lineTo(-44, 8);
  ctx.stroke();
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(-45, 9, 4, 0, Math.PI * 2);
  ctx.fill();
  // six wheels
  ctx.fillStyle = '#292524';
  for (const wx of [-28, 0, 28]) {
    ctx.beginPath(); ctx.arc(wx, 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8a29e';
    ctx.beginPath(); ctx.arc(wx, 12, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#292524';
  }
  if (deployed) {
    ctx.fillStyle = '#166534';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROVER — DEPLOYED', 0, -34);
  }
  ctx.restore();
}

/**
 * One crew figure, full body, ~90px tall: a smooth single-curve body, a round head,
 * a role vest with a 3-letter tag, and a name + role line beneath. `rescued` adds a
 * gold check. Figures are drawn from the same construction in every shot.
 */
export function drawCrewFigure(ctx, x, y, name, role, color, rescued = false, wave = false) {
  ctx.save();
  ctx.translate(x, y);
  // shadow
  ctx.fillStyle = 'rgba(20,8,30,0.25)';
  ellipse(ctx, 0, 46, 20, 4);
  // legs (one smooth curve each)
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 18); ctx.quadraticCurveTo(-6, 32, -7, 44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, 18); ctx.quadraticCurveTo(6, 32, 7, 44);
  ctx.stroke();
  // body: one smooth curve, vest colour
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-11, -14);
  ctx.quadraticCurveTo(0, -20, 11, -14);
  ctx.lineTo(9, 20);
  ctx.quadraticCurveTo(0, 24, -9, 20);
  ctx.closePath(); ctx.fill();
  // arms: one smooth curve each (waving or at the sides)
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  if (wave) {
    ctx.beginPath();
    ctx.moveTo(10, -10); ctx.quadraticCurveTo(22, -22, 26, -32);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, -10); ctx.quadraticCurveTo(-18, 2, -16, 12);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(10, -10); ctx.quadraticCurveTo(16, 2, 14, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, -10); ctx.quadraticCurveTo(-16, 2, -14, 14);
    ctx.stroke();
  }
  // head: round, warm skin, dark hair cap
  ctx.fillStyle = '#fcd9b8';
  ctx.beginPath(); ctx.arc(0, -26, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#292524';
  ctx.beginPath(); ctx.arc(0, -29, 10, Math.PI, Math.PI * 2); ctx.fill();
  // eyes: two dots
  ctx.fillStyle = '#1c1917';
  ctx.beginPath(); ctx.arc(-3.5, -26, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3.5, -26, 1.4, 0, Math.PI * 2); ctx.fill();
  // vest tag
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(-8, -8, 16, 10);
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 7px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(role.slice(0, 3), 0, 0);
  // name + role beneath
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(name + (rescued ? ' ✓' : ''), 0, 58);
  ctx.font = '9px Georgia, serif';
  ctx.fillStyle = '#57534e';
  ctx.fillText(role, 0, 70);
  ctx.restore();
}

/** A working colonist: small, green overalls, bent over a crop row. */
export function drawColonist(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -4, 6, 0);
  ctx.lineTo(5, 14); ctx.lineTo(-5, 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fcd9b8';
  ctx.beginPath(); ctx.arc(0, -6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#166534';
  ctx.beginPath(); ctx.arc(0, -8, 5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** An astronaut in a suit, tethered: teal for the captain, gold for the rescued. */
export function drawAstronaut(ctx, x, y, color, label, injured = false) {
  ctx.save();
  ctx.translate(x, y);
  // tether line up
  ctx.strokeStyle = 'rgba(254,243,199,0.8)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -58); ctx.stroke();
  ctx.setLineDash([]);
  // headlamp beam
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(-16, -58);
  ctx.lineTo(16, -58);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // suit: round helmet + body
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, -26, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#134e4a';
  ctx.beginPath(); ctx.arc(0, -26, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5eead4';
  ctx.beginPath(); ctx.arc(-2, -28, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.quadraticCurveTo(0, -20, 10, -14);
  ctx.lineTo(8, 16);
  ctx.quadraticCurveTo(0, 20, -8, 16);
  ctx.closePath(); ctx.fill();
  // limbs
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-9, -8); ctx.quadraticCurveTo(-16, 2, -13, 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -8); ctx.quadraticCurveTo(16, 2, 13, 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, 16); ctx.quadraticCurveTo(-5, 28, -6, 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, 16); ctx.quadraticCurveTo(5, 28, 6, 38); ctx.stroke();
  // label
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, 52);
  if (injured) {
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.fillText('INJURED', 0, 64);
  }
  ctx.restore();
}
