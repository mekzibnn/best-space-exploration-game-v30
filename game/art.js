// art.js — the painterly paper-cut renderer: dawn skies, ringed planets, gates,
// the Choir orb. Normal/screen blends only — heroes stay bright, never muddy.

import { mulberry32, glow, ellipse, paperGrain } from './util.js';

/** A dawn rose-teal sky: warm rose at the horizon, teal at the top, with stars. */
export function dawnSky(ctx, W, H, seed = 7, rose = 0.62) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#134e4a');
  g.addColorStop(0.45, '#5b21b6');
  g.addColorStop(rose, '#e11d48');
  g.addColorStop(0.85, '#fda4af');
  g.addColorStop(1, '#fde68a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // stars in the upper half only
  const rng = mulberry32(seed);
  for (let i = 0; i < 170; i++) {
    const x = rng() * W, y = rng() * H * 0.5;
    const r = rng() * 1.6 + 0.4;
    ctx.fillStyle = rng() > 0.85 ? '#fde68a' : '#fef9c3';
    ctx.globalAlpha = 0.35 + rng() * 0.6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // one bright star per scene (the STARLIGHT regime)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath(); ctx.arc(W * 0.82, H * 0.10, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.5;
  ctx.beginPath(); ctx.arc(W * 0.82, H * 0.10, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  paperGrain(ctx, 0, 0, W, H, seed + 3, 200, 0.04);
}

/** A bright day sky for the win screen: pale dawn, sun, clouds — never dark. */
export function brightSky(ctx, W, H, seed = 11) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#a5f3fc');
  g.addColorStop(0.4, '#fda4af');
  g.addColorStop(0.75, '#fde68a');
  g.addColorStop(1, '#fef3c7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // sun
  glow(ctx, W * 0.5, H * 0.16, 150, '#fef9c3', 0.8);
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath(); ctx.arc(W * 0.5, H * 0.16, 34, 0, Math.PI * 2); ctx.fill();
  // clouds: soft paper puffs
  const rng = mulberry32(seed);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 9; i++) {
    const x = rng() * W, y = H * (0.08 + rng() * 0.3), s = 26 + rng() * 42;
    ellipse(ctx, x, y, s, s * 0.36);
    ellipse(ctx, x + s * 0.5, y + 6, s * 0.7, s * 0.3);
  }
  paperGrain(ctx, 0, 0, W, H, seed + 5, 160, 0.03);
}

/**
 * A ringed planet: layered bands + a gold orbit ring + a soft rim light.
 * `r` is the radius; the planet is drawn centred on (x, y).
 */
export function drawPlanet(ctx, x, y, r, color, dark, ring = true) {
  // glow behind
  glow(ctx, x, y, r * 1.9, color, 0.35);
  // body: vertical bands, light on the left (the dawn side)
  const g = ctx.createLinearGradient(x - r, y, x + r, y);
  g.addColorStop(0, '#fef9c3');
  g.addColorStop(0.25, color);
  g.addColorStop(0.75, dark);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // bands
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#ffffff';
  for (let i = -2; i <= 2; i++) {
    ctx.fillRect(x - r, y + i * r * 0.42 - r * 0.08, r * 2, r * 0.16);
  }
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = '#000000';
  ctx.fillRect(x - r, y + r * 0.55, r * 2, r * 0.3);
  ctx.restore();
  // terminator: the dark side fades in from the right
  const sh = ctx.createLinearGradient(x + r * 0.2, y, x + r, y);
  sh.addColorStop(0, 'rgba(10,5,20,0)');
  sh.addColorStop(1, 'rgba(10,5,20,0.45)');
  ctx.fillStyle = sh;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // rim light on the dawn side
  ctx.strokeStyle = 'rgba(254,249,195,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r - 1.5, Math.PI * 0.6, Math.PI * 1.45); ctx.stroke();
  // gold orbit ring
  if (ring) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.28);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = r * 0.045;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.55, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(251,191,36,0.4)';
    ctx.lineWidth = r * 0.02;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

/** One finale gate: a coloured ring with a name plate. `passed` draws the check. */
export function drawGate(ctx, x, y, r, color, name, passed) {
  glow(ctx, x, y, r * 1.7, color, 0.4);
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.16;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, Math.PI * 2); ctx.stroke();
  // the gate's heart: a soft bright disc
  const g = ctx.createRadialGradient(x, y, 1, x, y, r * 0.7);
  g.addColorStop(0, '#fffbeb');
  g.addColorStop(0.6, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = passed ? color : '#57534e';
  ctx.font = `bold ${Math.max(11, r * 0.22)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(name, x, y + r + Math.max(16, r * 0.3));
  ctx.font = `bold ${Math.max(10, r * 0.18)}px Georgia, serif`;
  ctx.fillStyle = passed ? '#166534' : '#78716c';
  ctx.fillText(passed ? 'PASSED ✓' : 'AWAITING', x, y + r + Math.max(16, r * 0.3) + Math.max(13, r * 0.22));
}

/**
 * The Pale Choir: a giant glowing orb with concentric rings, the second full-bleed
 * spectacle. `r` is large (300+) and the orb bleeds off the frame's edges.
 */
export function drawChoirOrb(ctx, x, y, r, seed = 21) {
  glow(ctx, x, y, r * 1.6, '#f59e0b', 0.7);
  const g = ctx.createRadialGradient(x, y, r * 0.05, x, y, r);
  g.addColorStop(0, '#fffbeb');
  g.addColorStop(0.35, '#fde68a');
  g.addColorStop(0.7, '#f59e0b');
  g.addColorStop(1, '#b45309');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // torn paper edge: a lighter rim, slightly irregular
  const rng = mulberry32(seed);
  ctx.strokeStyle = 'rgba(255,251,235,0.9)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.12) {
    const rr = r + (rng() - 0.5) * 10;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.stroke();
  // concentric song rings
  for (const [rr, alpha, w] of [[r * 0.62, 0.8, 3], [r * 0.82, 0.5, 2], [r * 1.08, 0.35, 2]]) {
    ctx.strokeStyle = `rgba(254,243,199,${alpha})`;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  }
  // the Choir's eye: a bright core
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath(); ctx.arc(x, y, r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.arc(x, y, r * 0.09, 0, Math.PI * 2); ctx.fill();
}

/** A glyph diamond: the Choir's writing, glowing gold. */
export function drawGlyph(ctx, x, y, s, lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = lit ? '#fbbf24' : '#78716c';
  if (lit) glow(ctx, 0, 0, s * 1.8, '#fbbf24', 0.5);
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-s / 2, -s / 2, s, s);
  ctx.restore();
}

/** Radiation hatching: diagonal warning stripes in a small box. */
export function radiationHatch(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3;
  for (let i = -h; i < w; i += 12) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + h, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('RADIATION', x + 3, y + 12);
}
