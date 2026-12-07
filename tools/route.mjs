// route.mjs — the one scripted playthrough every tool drives: the exact keys,
// the landings (waited on, not timed), and the four screenshot checkpoints.
// Times are in-game minutes; the route is deterministic (same keys, same journal).

const K = (code) => ({ key: code });

export const ROUTE = [
  // hire the crew (4 × 5 min), man the bridge, fit the engine, buy the first FE
  K('KeyH'), K('KeyH'), K('KeyH'), K('KeyH'),
  K('KeyB'), K('KeyV'), K('KeyY'),
  // MIRELL, then NYXARA (scan +4 SCIENCE lands on the first scan)
  K('Digit1'), K('KeyT'), K('KeyE'),
  K('Digit2'), K('KeyT'), K('KeyE'),
  // COVER — t=90: DATA 30, CR 37, FUEL 123, 13:30 left; PYRRHA selected (EST BURN 7)
  { checkpoint: 'cover', select: 'Digit3', expect: { t: 90, data: 30, cr: 37, fuel: 123, mode: 'orbit', here: 1, selected: 2 } },
  // refuel, sell the 10 FE, buy 20 FE (two buys), fit the rover, sell the 20 FE
  K('KeyR'), K('KeyS'), K('KeyY'), K('KeyY'), K('KeyV'), K('KeyS'),
  // PYRRHA: fly, scan, land, sample, orbit
  K('Digit3'), K('KeyT'), K('KeyE'),
  K('KeyL'), { waitLanding: true }, K('KeyR'), K('KeyO'),
  // TARROW: fly, scan, land, sample, found the outpost, expand the colony, take the income
  K('Digit4'), K('KeyT'), K('KeyE'),
  K('KeyL'), { waitLanding: true }, K('KeyR'),
  K('KeyF'), K('KeyX'), K('KeyC'),
  // SURFACE — t=260: DATA 88, CR 88, FUEL 127, 10:40 left; HALCYON selected (EST BURN 8)
  { checkpoint: 'surface', select: 'Digit5', expect: { t: 260, data: 88, cr: 88, fuel: 127, mode: 'surface', here: 3, selected: 4 } },
  // orbit, fit TANK II + RADIO, buy the HE
  K('KeyO'), K('KeyV'), K('KeyJ'),
  // HALCYON, then KETHRA
  K('Digit5'), K('KeyT'), K('KeyE'),
  K('Digit6'), K('KeyT'), K('KeyE'),
  // THE CANTOR: enter (glyph 1/3), walk (2/3, 3/3), decode, sing LOW/MID/HIGH, BURN (LIA)
  K('KeyD'), K('KeyD'), K('KeyD'), K('KeyG'),
  K('Digit1'), K('Digit2'), K('Digit3'),
  K('Digit1'), K('KeyO'),
  // ORREN, then THE HOLLOW SINGER: same walk, SAVE (BREN is left behind)
  K('Digit7'), K('KeyT'), K('KeyE'),
  K('KeyD'), K('KeyD'), K('KeyD'), K('KeyG'),
  K('Digit1'), K('Digit2'), K('Digit3'),
  K('Digit2'), K('KeyO'),
  // IVO, then THE LAST CHOIR: VOSS is selected first, so the contact shot's
  // EST BURN pill reads the next leg (7 — VOSS)
  K('Digit8'), K('KeyT'), K('KeyE'),
  K('Digit9'),
  K('KeyD'), K('KeyD'), K('KeyD'), K('KeyG'),
  K('Digit1'), K('Digit2'), K('Digit3'),
  // CONTACT — t=435: DATA 340, CR 33, FUEL 85, 07:45 left; the ODO choice is open
  { checkpoint: 'contact', expect: { t: 435, data: 340, cr: 33, fuel: 85, mode: 'contact', here: 7, selected: 8 } },
  // BURN (ODO), stance ANSWER, orbit
  K('Digit1'), K('Digit4'), K('KeyO'),
  // VOSS: fly, scan, land, sample, orbit, harvest the ring, sell the HE, refuel
  K('Digit9'), K('KeyT'), K('KeyE'),
  K('KeyL'), { waitLanding: true }, K('KeyR'), K('KeyO'),
  K('KeyU'), K('KeyK'), K('KeyR'),
  // BELT: fly, scan, rescue KET, fly the four gates
  K('Digit0'), K('KeyT'), K('KeyE'),
  K('KeyC'), K('KeyG'),
  // WIN — t=595: DATA 454, CR 79.0, FUEL 166/180, 05:05 left
  { checkpoint: 'win', expect: { t: 595, data: 454, cr: 79, fuel: 166, tankCap: 180, mode: 'win', here: 9, won: true } },
];

/** The numbers the win screen must show (the route's final state). */
export const EXPECTED_FINAL = {
  data: 454, cr: 79, fuel: 166, tankCap: 180, worlds: 10, crew: 8,
  gates: 4, contacts: 3, rescues: ['LIA', 'ODO', 'KET'], leftBehind: ['BREN'],
  choices: ['THE CANTOR — BURN', 'THE HOLLOW SINGER — SAVE', 'THE LAST CHOIR — BURN'],
  stance: 'ANSWER', ending: 'ANSWER THE CHOIR', t: 595,
};

/** Assert a state matches an expectation; returns a list of mismatches (empty = pass). */
export function checkState(state, expect) {
  const bad = [];
  for (const [k, v] of Object.entries(expect)) {
    const got = state[k];
    if (typeof v === 'number' && Math.abs(got - v) > 0.001) bad.push(`${k}: expected ${v}, got ${got}`);
    else if (typeof v !== 'number' && got !== v) bad.push(`${k}: expected ${JSON.stringify(v)}, got ${JSON.stringify(got)}`);
  }
  return bad;
}
