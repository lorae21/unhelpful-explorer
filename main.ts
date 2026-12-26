import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(formatRefusals(out, 'game', caps, err));
  process.exitCode = 1;
}

function formatRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps, err: Error): string {
  const issues = inspectEntry(dir, root, caps);
  if (issues.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written (${issues.length} issue${issues.length === 1 ? '' : 's'}):`,
    ...issues.map((line) => `  ${line}`),
    `(first refusal: ${err.message})`,
  ].join('\n');
}

function inspectEntry(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const fmt = (v: number) => v.toLocaleString('en-US');
  const treeDir = join(dir, root);
  const maxEntries = caps.game_max_files ?? Infinity;
  const maxBytes = caps.game_max_bytes ?? Infinity;
  const maxPath = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  if (!isDir(treeDir)) {
    found.push(`dossier: ${root}/ is missing or not a directory`);
  } else {
    let entries = 0;
    let totalBytes = 0;
    let hasIndex = false;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const entry of safeReadDir(rel ? join(treeDir, rel) : treeDir)) {
        const path = rel ? `${rel}/${entry.name}` : entry.name;
        const pBytes = Buffer.byteLength(path);
        if (pBytes > maxPath) found.push(`dossier cap: ${root}/${path} is ${fmt(pBytes)} bytes (max ${fmt(maxPath)})`);
        entries += 1;
        const st = lstatSync(join(treeDir, path));
        if (st.isDirectory()) {
          stack.push(path);
        } else if (st.isFile()) {
          totalBytes += st.size;
          if (path === 'index.html') {
            hasIndex = true;
            if (st.size > INDEX_HTML_MAX_BYTES) {
              found.push(`dossier cap: ${root}/index.html is ${fmt(st.size)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
            }
          }
        } else {
          found.push(`dossier: ${root}/${path} must be a regular file or directory`);
        }
      }
    }
    if (!hasIndex) found.push(`dossier: ${root}/index.html is missing`);
    if (entries > maxEntries) found.push(`dossier cap: ${root}/ has ${fmt(entries)} entries (max ${fmt(maxEntries)})`);
    if (totalBytes > maxBytes) found.push(`dossier cap: ${root}/ totals ${fmt(totalBytes)} bytes (max ${fmt(maxBytes)})`);
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const names = safeReadDir(shotsDir)
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (names.length === 0) found.push('dossier: screenshots/ contains no image files');
    if (names.length > maxShots) found.push(`dossier cap: screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)})`);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name} has an invalid filename`);
      }
      const p = join(shotsDir, name);
      const size = lstatSync(p).size;
      if (size > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(p, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!head.equals(pngMagic) && !isJpeg) {
        found.push(`dossier: screenshots/${name} is not a valid PNG or JPEG`);
      }
    }
  }
  return found;
}

function isDir(p: string): boolean {
  try {
    return lstatSync(p).isDirectory();
  } catch {
    return false;
  }
}

function safeReadDir(p: string) {
  try {
    return readdirSync(p, { withFileTypes: true });
  } catch {
    return [];
  }
}
