// NationLens — a national statistics site for make.fun's best-national-statistics-site-20261126-0539.
// What it shows: 12 countries, 7 indicators each, on 5 pages (overview, country, compare, plus two
// more views in app/). Every number on the site was read by hand from the World Bank WDI official API
// on 2026-11-27 and stored in app/data.js, so the pages show the same verified figures every load.
// How it is built: app/ is plain static files (HTML, ES modules, CSS, no build step, no libraries and
// no network calls at runtime); the charts are hand-written SVG in app/charts.js, not a chart library.
// The program below hands the site in: it copies app/ and screenshots/ to /output and writes
// /output/dossier.json, the summary the judge reads (screenshots, first-load files and bytes, source),
// using the vendored make.fun library. Leave vendor/makefun-frontend.ts as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
// Run it locally with `node serve.ts`, then open http://localhost:8080. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The site is this directory's app/ folder, plain static files a browser opens at app/index.html.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
