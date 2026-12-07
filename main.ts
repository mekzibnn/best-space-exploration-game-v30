// main.ts — build the entry dossier for best-space-exploration-game-20261204-1200 (v30).
//
// The grader mounts this repository READ-ONLY at /bot and runs the program
// as an unprivileged user with cwd / — so NOTHING may be written inside the
// repo, and no path may be resolved from process.cwd(). All output goes to
// the output directory (the grader's /output, or MAKEFUN_OUTPUT_DIR locally),
// and all input is read from the repository (MAKEFUN_BOT_DIR, or this file's
// own directory via import.meta.url).
//
// Deterministic: the same game/ + screenshots/ produce the same dossier bytes.
// Node standard library only; no install, no network.

import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

// Where the entry goes: the grader's /output, or the local override.
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Where the repository lives: the grader mounts it read-only at /bot
// (MAKEFUN_BOT_DIR) and runs with cwd / — never resolve game/ or
// screenshots/ from process.cwd(), which names no repository file there.
// The program's own location is the reliable anchor.
const REPO_DIR =
  process.env.MAKEFUN_BOT_DIR || dirname(fileURLToPath(import.meta.url));

// Caps from the competition kit (best-space-exploration-game-20261204-1200).
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// Copy one tree (game/ or screenshots/) from the repository into the output
// directory. The copy is recursive and preserves file bytes exactly; a stale
// file that no longer exists in the repository must not survive into the
// output, so the target tree is removed first — only its contents, never the
// output directory itself.
function copyTree(name: string): number {
  const src = join(REPO_DIR, name);
  const dst = join(OUT_DIR, name);
  if (!existsSync(src)) {
    throw new Error(`main.ts: missing ${name}/ in the repository`);
  }
  if (existsSync(dst)) rmSync(dst, { recursive: true, force: true });
  mkdirSync(dst, { recursive: true });
  cpSync(src, dst, { recursive: true });
  return countFiles(dst);
}

// Count regular files under a directory, recursively.
function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const st = statSync(p);
    if (st.isDirectory()) n += countFiles(p);
    else if (st.isFile()) n += 1;
  }
  return n;
}

// The grader reads /output as another user, so every file must be readable
// by anyone (0644) and every directory readable + enterable (0755), whatever
// the process umask is. Set the modes explicitly on everything inside the
// output directory — never on the output directory itself, which the program
// cannot chmod (EPERM).
function fixPerms(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const st = statSync(p);
    if (st.isDirectory()) {
      chmodSync(p, 0o755);
      fixPerms(p);
    } else if (st.isFile()) {
      chmodSync(p, 0o644);
    }
  }
}

// Hand the entry in: copy the trees, build the dossier from the copies,
// write it out, and print a short summary so the grader log shows what
// landed. The dossier is a pure function of the repository files, so it is
// byte-identical on every run.
mkdirSync(OUT_DIR, { recursive: true });
const gameFiles = copyTree('game');
const shotFiles = copyTree('screenshots');
const bytes = buildDossier(OUT_DIR, CAPS);
writeFileSync(join(OUT_DIR, 'dossier.json'), bytes);
fixPerms(OUT_DIR);
const sha = createHash('sha256').update(bytes).digest('hex');
console.log(
  `dossier: ${bytes.length} bytes, sha256 ${sha} ` +
    `(game/ ${gameFiles} files, screenshots/ ${shotFiles} files)`
);
