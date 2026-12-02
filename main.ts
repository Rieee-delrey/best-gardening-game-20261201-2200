// Verdant Vale v2 — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ to /output and writes
// /output/dossier.json with the kit's vendored library, so the dossier the
// judge reads is byte for byte the one the scorer rebuilds. Run it locally
// with MAKEFUN_OUTPUT_DIR=out to see the same bytes the grader sees.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// v2 also prints a one-line summary of what it handed in (dossier bytes,
// screenshot count, source bytes) so a local run shows the shape of the
// entry at a glance.

import {
  closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync,
  readdirSync, readSync, statSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier bytes;
// the rest refuse an entry the scorer would refuse, so failing here is
// failing the same way there, while a local run is still cheap to read.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  // One line on what the entry holds, for a local run's quick check:
  // dossier bytes, screenshot count, and the entry's own size on disk.
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  const textBytes = Buffer.byteLength(dossier, 'utf8');
  console.log(`main.ts: dossier ${textBytes} bytes, ${shots.length} screenshots (${shots.join(', ')}), entry ${entryBytes(here)} bytes on disk`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written:');
  for (const line of listRefusals(out)) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}

// Every refusal buildDossier could make of this entry, one line each:
// game/ over its caps or missing its index, screenshots/ over theirs or
// holding a file that is not a PNG or JPEG. buildDossier itself stops at
// the first, so this walk is what a local run reads before submitting.
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const count = (n: number): string => n.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string, rel: string) => {
    let items;
    try {
      items = readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${rel} cannot be read`);
      return;
    }
    for (const item of items) {
      const p = rel === '' ? item.name : `${rel}/${item.name}`;
      entries += 1;
      if (Buffer.byteLength(p) > GAME_PATH_MAX_BYTES) {
        found.push(`dossier cap: game/${p} is a path of ${count(Buffer.byteLength(p))} bytes (max ${count(GAME_PATH_MAX_BYTES)})`);
      }
      const full = join(path, item.name);
      const st = lstatSync(full);
      if (st.isDirectory()) walk(full, p);
      else if (st.isFile()) bytes += st.size;
      else found.push(`dossier: game/${p} is a link or special file (game/ holds plain files only)`);
    }
  };
  try {
    walk(gameDir, '');
  } catch {
    found.push('dossier: game/ is missing or not a directory');
  }
  if (entries > 993) found.push(`dossier cap: game/ has ${count(entries)} files and directories (max 993)`);
  if (bytes > 50331648) found.push(`dossier cap: game/ files come to ${count(bytes)} bytes (max 50,331,648)`);
  const indexBytes = (() => {
    try {
      return lstatSync(join(gameDir, 'index.html')).size;
    } catch {
      return -1;
    }
  })();
  if (indexBytes === -1) found.push('dossier: game/index.html is missing');
  else if (indexBytes > INDEX_HTML_MAX_BYTES) {
    found.push(`dossier cap: game/index.html is ${count(indexBytes)} bytes (max ${count(INDEX_HTML_MAX_BYTES)})`);
  }
  const shotsDir = join(dir, 'screenshots');
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
  if (shots.length > DOSSIER_MAX_IMAGES) {
    found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${DOSSIER_MAX_IMAGES})`);
  }
  const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const full = join(shotsDir, name);
    const st = lstatSync(full);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters`);
    }
    if (st.size > DOSSIER_MAX_BYTES) {
      found.push(`dossier cap: screenshots/${name} is ${count(st.size)} bytes (max ${count(DOSSIER_MAX_BYTES)})`);
    }
    const head = readHead(full);
    if (head) {
      const isPng = head.equals(pngHead);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return found;
}

// The first 8 bytes of a file, or null when it cannot be opened. Kept apart
// so the walker above stays readable.
function readHead(path: string): Buffer | null {
  const head = Buffer.alloc(8);
  let fd = -1;
  try {
    fd = openSync(path, 'r');
    readSync(fd, head, 0, 8, 0);
    return head;
  } catch {
    return null;
  } finally {
    if (fd >= 0) closeSync(fd);
  }
}

// The entry's own size on disk, for the summary line: game bytes plus
// screenshots bytes, so a bloated asset shows up before the submit does.
export function entryBytes(dir: string): number {
  let total = 0;
  for (const sub of ['game', 'screenshots']) {
    const root = join(dir, sub);
    const walk = (path: string) => {
      for (const item of readdirSync(path, { withFileTypes: true })) {
        const full = join(path, item.name);
        if (item.isDirectory()) walk(full);
        else if (item.isFile()) total += statSync(full).size;
      }
    };
    try {
      walk(root);
    } catch {
      // A missing directory counts as zero here; the refusal list names it.
    }
  }
  return total;
}
