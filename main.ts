// Rumah Tangga — the entrypoint for best-household-budget-site-20261126-1457 (Node 22, stdlib only).
// It hands the site in: copies app/ and screenshots/ from beside this file into the
// output directory and writes /output/dossier.json with the kit's vendored library
// (vendor/makefun-frontend.ts, the kit's copy, unchanged).
// The site itself is static files (app/index.html + app.js + styles.css, no libraries,
// no network requests), so the grader can open it in a desktop browser with no network.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site locally to look at it: `node serve.ts`, then http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');

function walkBytes(dir) {
  let total = 0;
  let files = 0;
  let entries = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    entries += 1;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = walkBytes(p);
      total += sub.bytes;
      files += sub.files;
      entries += sub.entries;
    } else if (entry.isFile()) {
      files += 1;
      total += statSync(p).size;
    } else {
      throw new Error(`app/ holds a non-file entry: ${p}`);
    }
  }
  return { bytes: total, files, entries };
}

// Refuse a broken hand-in early: the gate caps app/ at 993 files+directories and
// 16 MiB, app/index.html at 1 MiB, and screenshots at 4 files of 256 KiB each with
// long side at most 1280 and short side at least 360 pixels. Failing here is
// cheaper than failing on the site.
const app = walkBytes(appDir);
if (app.entries > 993) throw new Error(`app/ has ${app.entries} entries, over the 993 cap`);
if (app.bytes > 16 * 1024 * 1024) throw new Error('app/ is over 16 MiB');
const indexBytes = statSync(join(appDir, 'index.html')).size;
if (indexBytes > 1024 * 1024) throw new Error('app/index.html is over 1 MiB');
const shotNames = existsSync(shotsDir) ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort() : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`expected 3-4 screenshots, found ${shotNames.length}`);
}
for (const name of shotNames) {
  if (statSync(join(shotsDir, name)).size > 256 * 1024) {
    throw new Error(`screenshot ${name} is over 256 KiB`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (competition.yaml, "The gate"): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// One line of proof on stdout for whoever runs this: what was handed in.
const dossierBytes = statSync(join(out, 'dossier.json')).size;
console.log(
  `Rumah Tangga handed in: ${app.files} app files (${(app.bytes / 1024).toFixed(1)} KiB), ` +
  `${shotNames.length} screenshots (${shotNames.join(', ')}), dossier.json ${dossierBytes} bytes -> ${out}`,
);
