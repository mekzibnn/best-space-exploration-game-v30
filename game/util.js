// util.js — small shared helpers: seeded randomness, formatting, paper-cut drawing primitives.
// Everything here is deterministic: the same seed draws the same sky, grain and torn edges.

/** Mulberry32: a tiny deterministic PRNG. Seed once per render and the sky never changes. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;

/** CR with one decimal, always signed in ledgers: "+39.0" / "-23.0" / "70.0". */
export function fmtCR(v) {
  const s = Math.abs(v).toFixed(1);
  return v > 0 ? `+${s}` : v < 0 ? `-${s}` : s;
}

/** Elapsed minutes -> "[HH:MM]" log stamp. */
export function fmtStamp(t) {
  const h = Math.floor(t / 60), m = Math.floor(t % 60);
  return `[${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}]`;
}

/** Minutes left (of 900) -> "13:30 LEFT". */
export function fmtClockLeft(t) {
  const left = 900 - t;
  const h = Math.floor(left / 60), m = Math.floor(left % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} LEFT`;
}

/** Minutes elapsed -> "05:10" for the win footer. */
export function fmtToSpare(t) {
  const left = 900 - t;
  const h = Math.floor(left / 60), m = Math.floor(left % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} TO SPARE`;
}

/** A rounded-rectangle path (no fill yet). */
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * A torn paper edge: a rectangle whose border wobbles like ripped card.
 * `rng` is seeded, so the tear is identical on every render.
 */
export function tornPanel(ctx, x, y, w, h, fill, edge, rng, jag = 5) {
  // trace the perimeter in order (top L→R, right T→B, bottom R→L, left B→T):
  // jumping between corners draws diagonals across the panel, which read as a
  // wedge and cut the text — the old version did exactly that.
  const pts = [];
  const step = 26;
  for (let px = x; px <= x + w; px += step) pts.push([px, y + (rng() - 0.5) * jag * 2]);
  for (let py = y + step; py <= y + h; py += step) pts.push([x + w + (rng() - 0.5) * jag * 2, py]);
  for (let px = x + w - step; px >= x; px -= step) pts.push([px, y + h + (rng() - 0.5) * jag * 2]);
  for (let py = y + h - step; py >= y; py -= step) pts.push([x + (rng() - 0.5) * jag * 2, py]);
  // cast shadow first: the layer beneath, offset down-right
  ctx.save();
  ctx.translate(4, 5);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
  ctx.fillStyle = 'rgba(20, 8, 30, 0.35)';
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** Paper grain: a scatter of faint fibres over a rect, seeded so it never shimmers between runs. */
export function paperGrain(ctx, x, y, w, h, seed, n = 260, alpha = 0.05) {
  const rng = mulberry32(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    const px = x + rng() * w, py = y + rng() * h;
    ctx.fillStyle = rng() > 0.5 ? '#fff8e0' : '#3b2f2f';
    ctx.fillRect(px, py, 1.6, 1.6);
  }
  ctx.restore();
}

/** A soft radial glow (screen blend): light that lifts a hero without muddying it. */
export function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Ellipse helper (ctx.ellipse exists, but this keeps call sites short). */
export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Fit text to a width by shrinking the font; returns the font size used. */
export function fitText(ctx, text, maxW, startSize, weight = 'bold') {
  let size = startSize;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  while (size > 8 && ctx.measureText(text).width > maxW) {
    size -= 1;
    ctx.font = `${weight} ${size}px Georgia, serif`;
  }
  return size;
}

/** Wrap text to lines that fit maxW. Never truncates: it wraps. */
export function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur === '' ? w : `${cur} ${w}`;
    if (ctx.measureText(test).width <= maxW || cur === '') cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}
