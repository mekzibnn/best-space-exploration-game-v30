// tables.js — the fiction's fixed numbers: worlds, crew, markets, burns, gates, songs.
// Every value the route depends on lives here, so the ledger can be re-added by hand.

export const GOAL_DATA = 160;
export const CLOCK_TOTAL = 900; // minutes
export const START_CR = 120;
export const START_FUEL = 140;
export const TANK_I_CAP = 140;
export const TANK_II_CAP = 180;

/** The ten worlds of the Veyl Reach. scan = DATA the scan finds (fixed, never random). */
export const WORLDS = [
  { id: 0, name: 'MIRELL', site: 'THE RINGED GIANT', color: '#2dd4bf', dark: '#0f766e', scan: 14, land: false, derelict: null },
  { id: 1, name: 'NYXARA', site: 'THE FREE PORT', color: '#f59e0b', dark: '#92400e', scan: 12, land: false, derelict: null, market: true },
  { id: 2, name: 'PYRRHA', site: 'THE DUNE SEA', color: '#fb7185', dark: '#9f1239', scan: 11, land: true, derelict: null, sample: true },
  { id: 3, name: 'TARROW', site: 'THE GARDEN WORLD', color: '#4ade80', dark: '#166534', scan: 9, land: true, derelict: null, sample: true, colony: true },
  { id: 4, name: 'HALCYON', site: 'THE ICE CHOIR', color: '#7dd3fc', dark: '#075985', scan: 13, land: false, derelict: null },
  { id: 5, name: 'KETHRA', site: 'THE ASH WORLD', color: '#a8a29e', dark: '#44403c', scan: 10, land: false, derelict: 'THE CANTOR' },
  { id: 6, name: 'ORREN', site: 'THE STORM WORLD', color: '#a78bfa', dark: '#5b21b6', scan: 12, land: false, derelict: 'THE HOLLOW SINGER' },
  { id: 7, name: 'IVO', site: 'THE DEAD WORLD', color: '#e7e5e4', dark: '#57534e', scan: 11, land: false, derelict: 'THE LAST CHOIR' },
  { id: 8, name: 'VOSS', site: 'THE CRYSTAL WORLD', color: '#22d3ee', dark: '#155e75', scan: 14, land: true, derelict: null, sample: true, harvest: true },
  { id: 9, name: 'BELT', site: 'THE SHATTERED BELT', color: '#fbbf24', dark: '#78350f', scan: 10, land: false, derelict: null, anomaly: 'KET' },
];

/** Chart positions for the star map (x, y in a 200x150 box). */
export const CHART_POS = [
  [30, 110], [95, 55], [150, 105], [60, 30], [120, 20],
  [170, 45], [45, 75], [105, 100], [155, 75], [85, 130],
];

/** Fly legs: base burn; the flown burn is round(base * 0.56) once ENGINE + ROOK are aboard. */
export const LEGS = [
  { from: 'HEARTH', to: 0, base: 16 },
  { from: 0, to: 1, base: 14 },
  { from: 1, to: 2, base: 13 },
  { from: 2, to: 3, base: 11 },
  { from: 3, to: 4, base: 14 },
  { from: 4, to: 5, base: 13 },
  { from: 5, to: 6, base: 11 },
  { from: 6, to: 7, base: 16 },
  { from: 7, to: 8, base: 13 },
  { from: 8, to: 9, base: 14 },
];

/** The five bridge stations: who stands there, what the station gives. */
export const STATIONS = [
  { key: 'COMMAND', crew: 'ANKA', role: 'CAPTAIN', perk: 'SAFE +1 m/s', color: '#14b8a6' },
  { key: 'ENGINEERING', crew: 'ROOK', role: 'ENGINEER', perk: 'BURN −20%', color: '#f59e0b' },
  { key: 'HELM', crew: 'VEX', role: 'PILOT', perk: 'THRUST +30%', color: '#f97316' },
  { key: 'SCIENCE', crew: 'ILYA', role: 'SCIENTIST', perk: 'SCAN +4 DATA', color: '#a78bfa' },
  { key: 'TRADE', crew: 'MARLOWE', role: 'TRADER', perk: 'SALE +15%', color: '#fb7185' },
];

/** Hireable crew, in hire order. ANKA the captain is aboard from the start. */
export const HIRE_ORDER = [
  { name: 'ROOK', role: 'ENGINEER', cost: 10, color: '#f59e0b' },
  { name: 'VEX', role: 'PILOT', cost: 10, color: '#f97316' },
  { name: 'ILYA', role: 'SCIENTIST', cost: 10, color: '#a78bfa' },
  { name: 'MARLOWE', role: 'TRADER', cost: 10, color: '#fb7185' },
];

/** Upgrades, fitted in groups of two. Each group costs 20 CR and 10 minutes. */
export const FIT_GROUPS = [
  { names: ['TANK I', 'ENGINE'], cost: 20, effect: 'FUEL CAP 140 · FLY BURN ×0.7' },
  { names: ['ROVER', 'SCANNER'], cost: 20, effect: 'ROVER DEPLOYED · SAMPLES OPEN' },
  { names: ['TANK II', 'RADIO'], cost: 20, effect: 'FUEL CAP 180 · CHOIR RADIO' },
];

/** Markets: FE and HE prices. Sell prices already include MARLOWE's +15%. */
export const MARKET = {
  name: 'HEARTH EXCHANGE',
  feBuy: 2.3, feSell: 3.9,
  heBuy: 7.0, heSellVoss: 9.2,
};

/** The three derelicts: who is hurt inside, what the choice costs and gives. */
export const DERELICTS = [
  { world: 5, name: 'THE CANTOR', person: 'LIA', role: 'NAVIGATOR', color: '#f59e0b' },
  { world: 6, name: 'THE HOLLOW SINGER', person: 'BREN', role: 'MEDIC', color: '#a78bfa' },
  { world: 7, name: 'THE LAST CHOIR', person: 'ODO', role: 'PILOT', color: '#f97316' },
];

/** The four finale gates: each asks proof of one part of the run. */
export const GATES = [
  { name: 'GATE OF DAWN', proof: 'THE CHART', color: '#f59e0b' },
  { name: 'GATE OF EMBERS', proof: 'THE COLONY', color: '#ef4444' },
  { name: 'GATE OF TIDES', proof: 'THE CHOIR', color: '#14b8a6' },
  { name: 'GATE OF THE CHOIR', proof: 'THE RESCUED', color: '#a78bfa' },
];

/** The three songs the Choir sings, and what the player sings back. */
export const SONGS = ['LOW', 'MID', 'HIGH'];
export const CHOIR_LINES = [
  'We remember the deep dark, and the ships that never came home.',
  'Sing with us, and the Reach will remember your name.',
  'We are the last. We are the first.',
];

/** AURA, the ship-mind: one line per mood. */
export const AURA = {
  CURIOUS: '“Ten worlds, Captain. The chart is hungry.”',
  ALERT: '“Mind the velocity, Captain. The ground does not forgive.”',
  CHOIR: '“The song is not a weapon. It is a door.”',
  RESCUE: '“A life, brought home. The Choir noticed, Captain.”',
  TRIUMPHANT: '“The chart is complete. Every world, every song, every soul.”',
};

/** Time costs in minutes for every action the route takes. */
export const TIME = {
  hire: 5, assign: 5, fit: 10, trade: 5, fly: 15, scan: 10,
  land: 20, sample: 10, found: 10, expand: 10, income: 5,
  contact: 30, harvest: 5, refuel: 5, rescueKet: 15, gate: 5,
};

/** DATA values that never change: glyphs, decodes, exchanges, samples, choices, colony, gates, KET. */
export const DATA_VALUES = {
  glyph: 6, decode: 8, exchange: 12, sample: 15,
  choiceBurn: 20, choiceSave: 0, colony: 8, gate: 10, rescueKet: 15, science: 4,
};

/** Fuel: a BURN choice costs 12; the KET rescue costs 6; the harvest ring gives 8. */
export const FUEL_VALUES = { choiceBurn: 12, rescueKet: 6, harvest: 8 };
