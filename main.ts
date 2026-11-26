// Hearth & Ledger — the Rivera household budget site, handed in as a
// make.fun entry (Node 22, standard library only). The site itself is the
// plain static files under app/ beside this file: index.html plus ES modules,
// CSS and no build step, nothing loaded over the network. This program copies
// app/ and screenshots/ into the output directory and writes dossier.json
// with the vendored make.fun library — the summary the judge reads (the
// screenshots, the first load's files and bytes, and the source). Leave
// vendor/makefun-frontend.ts untouched: the scorer requires dossier.json to
// be byte for byte what its own copy of the library writes.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Guard: never write the entry over its own source tree. The grader hands
// this program a fresh /output (or a MAKEFUN_OUTPUT_DIR outside the repo);
// writing into the entry directory itself would corrupt the hand-in.
if (join(out) === join(here) || join(out).startsWith(join(here, 'app') + '/')) {
  throw new Error('MAKEFUN_OUTPUT_DIR must not be the entry directory or app/');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  const shots = readdirSync(join(here, 'screenshots')).filter((f) => !f.startsWith('.'));
  if (shots.length > 4) throw new Error(`too many screenshots: ${shots.length} (max 4)`);
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files: app/ counts beside /output's own 1000-entry
// cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
console.log(`Hearth & Ledger handed in to ${out} (app/ + screenshots/ + dossier.json)`);
