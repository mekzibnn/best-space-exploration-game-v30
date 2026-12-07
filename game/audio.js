// audio.js — WebAudio synth: scan blips, discovery chimes, the Choir's low drone.
// Created lazily on the first key press; every call is guarded, so a silent
// browser (or a headless test) never throws.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx || muted) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { muted = true; return; }
    ctx = new AC();
  } catch { muted = true; }
}

function tone(freq, dur, type, gain, when = 0) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  } catch { /* silent */ }
}

/** A short blip when a scan answers. */
export function sfxScan() { tone(880, 0.18, 'sine', 0.08); tone(1320, 0.22, 'sine', 0.05, 0.06); }
/** A warm chime when a discovery lands. */
export function sfxDiscovery() { tone(523, 0.3, 'triangle', 0.09); tone(784, 0.4, 'triangle', 0.07, 0.09); tone(1046, 0.5, 'sine', 0.05, 0.18); }
/** A low thud when the ship lands. */
export function sfxLand() { tone(90, 0.35, 'sine', 0.14); tone(60, 0.4, 'triangle', 0.08, 0.05); }
/** The Choir's drone: three low tones, one per song. */
export function sfxChoir() { tone(196, 1.2, 'sine', 0.06); tone(147, 1.4, 'sine', 0.05, 0.1); tone(98, 1.6, 'triangle', 0.04, 0.2); }
/** A soft click for keys and buttons. */
export function sfxClick() { tone(1200, 0.05, 'square', 0.02); }
