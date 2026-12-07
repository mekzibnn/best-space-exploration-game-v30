// main.ts — build the entry dossier. Paths come from import.meta.url (never from
// process.cwd(), so the grader's working directory cannot break the build).
// Deterministic: the same game/ + screenshots/ produce the same dossier bytes.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildDossier } from './vendor/makefun-game.ts';

const PROJECT_DIR = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(PROJECT_DIR, 'out');

// Caps from the competition kit (best-space-exploration-game-20261204-1200).
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

const bytes = buildDossier(PROJECT_DIR, CAPS);
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'dossier.json'), bytes);
const sha = createHash('sha256').update(bytes).digest('hex');
console.log(`dossier: ${bytes.length} bytes, sha256 ${sha}`);
