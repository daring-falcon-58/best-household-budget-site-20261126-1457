// Rumah Tangga — entrypoint (Node 22, standard library only).
//
// The site is app/: plain static files, no build step. This program hands it
// in: it copies app/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json, the summary the judge reads (screenshots, the
// first load's files and bytes, and the source), with the vendored make.fun
// library. Leave vendor/makefun-frontend.ts as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Before copying, the program enforces the gate's own caps and refuses to
// write a dossier for an entry the scorer would refuse: at most 4
// screenshots, each at most 256 KiB; at most 993 files and directories in
// app/ and 16 MiB of app files; app/index.html at most 1 MiB. The run is
// deterministic: same repository, same bytes out.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const MAX_SCREENSHOTS = 4;
const MAX_SHOT_BYTES = 262144;
const MAX_APP_FILES = 993;
const MAX_APP_BYTES = 16777216;
const MAX_INDEX_BYTES = 1048576;

function fail(message: string): never {
  throw new Error(`main.ts: ${message}`);
}

function walk(dir: string, base: string, acc: { path: string; bytes: number }[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = join(base, entry.name);
    if (entry.isSymbolicLink()) fail(`app/ holds a symbolic link: ${rel}`);
    if (entry.isDirectory()) {
      acc.push({ path: rel, bytes: 0 });
      walk(full, rel, acc);
    } else if (entry.isFile()) {
      acc.push({ path: rel, bytes: statSync(full).size });
    } else {
      fail(`app/ holds a non-file entry: ${rel}`);
    }
  }
}

function checkApp(): void {
  const appDir = join(here, 'app');
  if (!existsSync(join(appDir, 'index.html'))) fail('app/index.html is missing');
  const indexBytes = statSync(join(appDir, 'index.html')).size;
  if (indexBytes > MAX_INDEX_BYTES) fail(`app/index.html is ${indexBytes} bytes (cap ${MAX_INDEX_BYTES})`);
  const entries: { path: string; bytes: number }[] = [];
  walk(appDir, '', entries);
  if (entries.length > MAX_APP_FILES) fail(`app/ holds ${entries.length} files and directories (cap ${MAX_APP_FILES})`);
  const total = entries.reduce((sum, e) => sum + e.bytes, 0);
  if (total > MAX_APP_BYTES) fail(`app/ is ${total} bytes (cap ${MAX_APP_BYTES})`);
}

function checkShots(): void {
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing');
  const names = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  if (names.length < 3 || names.length > MAX_SCREENSHOTS) {
    fail(`screenshots/ holds ${names.length} images (need 3 or 4)`);
  }
  for (const name of names) {
    const full = join(shotsDir, name);
    if (!statSync(full).isFile()) fail(`screenshots/${name} is not a regular file`);
    if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith('-')) fail(`bad screenshot name: ${name}`);
    const bytes = statSync(full).size;
    if (bytes > MAX_SHOT_BYTES) fail(`screenshots/${name} is ${bytes} bytes (cap ${MAX_SHOT_BYTES})`);
  }
}

checkApp();
checkShots();

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (see checkApp/checkShots above).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
