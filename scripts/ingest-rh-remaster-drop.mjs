/**
 * Ingest the GPT remaster drop into Garden content packs.
 *
 * Source (local, gitignored):
 *   _codex/rh-upscale/browser-run/remasters/  → Upscales fins
 *   _codex/rh-upscale/browser-run/originals/  → Originals img-ref plates
 *
 * Writes content/custom-rh-upscale-N (≤7 fins each) + custom-rh-upscale-sources-1.
 * Encodes WebP q95, max edge 2048, plus thumbs. Does not delete the drop.
 *
 * Usage: node scripts/ingest-rh-remaster-drop.mjs
 */

import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile, unlink, rename, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const DROP = path.join(ROOT, '_codex', 'rh-upscale', 'browser-run');
const CONTENT = path.join(ROOT, 'content');
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const MAX_DIM = 2048;
const WEBP_Q = 95;
const FINS_PER_PACK = 7;
const THUMB_SIZE = 320;
const DISPLAY_SIZE = 1400;
const DATE = '2026-12-05';

const isImage = (name) => IMAGE_EXT.has(path.extname(name).toLowerCase());
/** Drop queue residue / source copies that landed in remasters by mistake. */
const isRemasterCandidate = (name) => isImage(name) && !/^rh-\d+/i.test(name);

function titleFromFile(name) {
  const stem = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(stem)) return `Richard remaster ${stem.slice(0, 8)}`;
  return stem || 'Richard remaster';
}

async function encodeWebp(buf, dest) {
  const tmp = `${dest}.tmp`;
  await sharp(buf)
    .rotate()
    .resize(MAX_DIM, MAX_DIM, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: WEBP_Q, effort: 5 })
    .toFile(tmp);
  await rename(tmp, dest);
}

async function writeThumbs(dir, files, { fin } = {}) {
  const tdir = path.join(dir, 'thumbs');
  await mkdir(tdir, { recursive: true });
  for (const f of files) {
    const buf = await readFile(path.join(dir, f));
    if (fin) {
      await sharp(buf)
        .rotate()
        .resize(DISPLAY_SIZE, DISPLAY_SIZE, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 78, effort: 4 })
        .toFile(path.join(tdir, f));
      await sharp(buf)
        .rotate()
        .resize(THUMB_SIZE, THUMB_SIZE, { fit: 'cover' })
        .webp({ quality: 70, effort: 4 })
        .toFile(path.join(tdir, `mini-${f}`));
    } else {
      await sharp(buf)
        .rotate()
        .resize(THUMB_SIZE, THUMB_SIZE, { fit: 'cover' })
        .webp({ quality: 70, effort: 4 })
        .toFile(path.join(tdir, f));
    }
  }
}

async function writeMeta(dir, { title, tags, body }) {
  await writeFile(path.join(dir, 'title.md'), `${title}\n`, 'utf8');
  await writeFile(path.join(dir, 'tags.md'), `${tags.join('\n')}\n`, 'utf8');
  await writeFile(path.join(dir, 'date.md'), `${DATE}\n`, 'utf8');
  await writeFile(path.join(dir, 'hero.md'), 'center\n', 'utf8');
  await writeFile(path.join(dir, 'content.md'), `${body}\n`, 'utf8');
}

async function listImages(dir, pred = isImage) {
  const names = await readdir(dir);
  const files = [];
  for (const name of names) {
    if (!pred(name)) continue;
    const full = path.join(dir, name);
    const s = await stat(full);
    if (!s.isFile()) continue;
    files.push({ name, full, mtime: s.mtimeMs });
  }
  return files.sort((a, b) => a.mtime - b.mtime || a.name.localeCompare(b.name));
}

const remasters = await listImages(path.join(DROP, 'remasters'), isRemasterCandidate);
const originals = await listImages(path.join(DROP, 'originals'), isImage);

if (!remasters.length) {
  console.error('No remaster images found in browser-run/remasters/');
  process.exit(1);
}

console.log(`Remasters: ${remasters.length} · Originals: ${originals.length}`);

// Wipe prior ingest packs from this script (idempotent re-run).
for (const entry of await readdir(CONTENT, { withFileTypes: true })) {
  if (entry.isDirectory() && /^custom-rh-upscale(?:-sources)?-\d+$/i.test(entry.name)) {
    // Only remove empty-ish meta+image trees we own — delete files then dir via recursive rm
    const { rm } = await import('node:fs/promises');
    await rm(path.join(CONTENT, entry.name), { recursive: true, force: true });
    console.log(`removed prior ${entry.name}`);
  }
}

const packs = [];
for (let i = 0; i < remasters.length; i += FINS_PER_PACK) {
  packs.push(remasters.slice(i, i + FINS_PER_PACK));
}

for (let p = 0; p < packs.length; p++) {
  const batch = packs[p];
  const id = `custom-rh-upscale-${p + 1}`;
  const dir = path.join(CONTENT, id);
  await mkdir(dir, { recursive: true });
  const finNames = [];
  for (let i = 0; i < batch.length; i++) {
    const src = batch[i];
    const fin = `fin-${String(i + 1).padStart(2, '0')}.webp`;
    const buf = await readFile(src.full);
    await encodeWebp(buf, path.join(dir, fin));
    finNames.push(fin);
    console.log(`  ${id}/${fin} ← ${src.name}`);
  }
  await writeThumbs(dir, finNames, { fin: true });
  const range = packs.length === 1
    ? `${batch.length} remasters`
    : `remasters ${p * FINS_PER_PACK + 1}–${p * FINS_PER_PACK + batch.length}`;
  await writeMeta(dir, {
    title: `Richard — GPT remasters ${p + 1}`,
    tags: ['custom', 'richard-heart', 'richard', 'upscale', 'remaster'],
    body: [
      '## Result',
      '',
      `GPT remaster finals from the Dec 5 browser-run drop (${range}).`,
      '',
      '## How to use',
      '',
      '1. These are the finished remasters — not source plates.',
      '2. For face/outfit lock, prefer **Originals** (source refs), then attach a remaster only when you want the finished look.',
      '',
      '## Notes',
      '',
      '- Encoded WebP quality 95, long edge capped at 2048.',
      '- Source drop kept under `_codex/rh-upscale/browser-run/` (local).',
    ].join('\n'),
  });
}

if (originals.length) {
  const id = 'custom-rh-upscale-sources-1';
  const dir = path.join(CONTENT, id);
  const refDir = path.join(dir, 'img-ref');
  await mkdir(refDir, { recursive: true });
  const refNames = [];
  for (let i = 0; i < originals.length; i++) {
    const src = originals[i];
    const ref = `ref-${String(i + 1).padStart(2, '0')}.webp`;
    const buf = await readFile(src.full);
    await encodeWebp(buf, path.join(refDir, ref));
    refNames.push(ref);
    console.log(`  ${id}/img-ref/${ref} ← ${src.name}`);
  }
  await writeThumbs(refDir, refNames, { fin: false });
  await writeMeta(dir, {
    title: 'Richard — remaster sources',
    tags: ['custom', 'richard-heart', 'richard', 'upscale-source', 'img-ref'],
    body: [
      '## Result',
      '',
      'Source Richard Heart plates used for the GPT remaster drop.',
      '',
      '## How to use',
      '',
      '1. Attach 1–3 as **img-ref** face/body locks before generating.',
      '2. Do not confuse these with Upscales (finished remasters).',
      '',
      '## Notes',
      '',
      `- ${originals.length} plates from browser-run/originals.`,
    ].join('\n'),
  });
}

const digest = createHash('sha256')
  .update(remasters.map((r) => r.name).join('\n'))
  .digest('hex')
  .slice(0, 12);
console.log(`Done. packs=${packs.length} fins=${remasters.length} sources=${originals.length} digest=${digest}`);
