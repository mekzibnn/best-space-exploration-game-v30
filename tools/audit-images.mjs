// audit-images.mjs — the image audit's entry point: it runs the PIL checks in
// tools/audit-images.py and forwards its result. Usage: node tools/audit-images.mjs

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));
const r = spawnSync('python3', [join(dir, 'audit-images.py')], { stdio: 'inherit' });
process.exit(r.status ?? 1);
