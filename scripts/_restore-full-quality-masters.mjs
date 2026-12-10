/**
 * Restore crushed WebP refs from local _codex master drops.
 * Builds a sibling img-ref.__new__ folder, then swaps — avoids EBUSY half-wipes.
 *
 * Usage: node scripts/_restore-full-quality-masters.mjs
 */
import { readdir, mkdir, copyFile, rename, rm, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SIZE = 24;
const THUMB = 320;
const MAX_MSE = 800;

async function fp(file) {
  const { data } = await sharp(file)
    .rotate()
    .resize(SIZE, SIZE, { fit: 'cover' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data;
}

function mse(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return s / a.length;
}

async function loadPool(dir) {
  const files = (await readdir(dir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  const out = [];
  for (const f of files) {
    const full = path.join(dir, f);
    out.push({ f, full, fp: await fp(full), bytes: (await stat(full)).size });
  }
  return out;
}

async function makeThumbs(imgDir) {
  const tdir = path.join(imgDir, 'thumbs');
  await mkdir(tdir, { recursive: true });
  const files = (await readdir(imgDir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  for (const f of files) {
    const src = path.join(imgDir, f);
    const dest = path.join(tdir, f);
    const ext = path.extname(f).toLowerCase();
    const pipeline = sharp(src).rotate().resize(THUMB, THUMB, { fit: 'cover' });
    if (ext === '.png') await pipeline.png({ compressionLevel: 9 }).toFile(dest);
    else if (ext === '.webp') await pipeline.webp({ quality: 70 }).toFile(dest);
    else await pipeline.jpeg({ quality: 72, mozjpeg: true }).toFile(dest);
  }
  return files.length;
}

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function rmWithRetry(target, tries = 8) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      await rm(target, { recursive: true, force: true });
      return;
    } catch (err) {
      last = err;
      await sleep(250 * (i + 1));
    }
  }
  throw last;
}

async function restoreDir(label, imgDir, pool, used, { numWidth = 2 } = {}) {
  const crushed = (await readdir(imgDir))
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort();
  const planned = [];
  for (const w of crushed) {
    const wfull = path.join(imgDir, w);
    const wfp = await fp(wfull);
    let best = null;
    let bestScore = Infinity;
    for (const m of pool) {
      if (used.has(m.f)) continue;
      const s = mse(wfp, m.fp);
      if (s < bestScore) {
        bestScore = s;
        best = m;
      }
    }
    if (!best || bestScore > MAX_MSE) {
      console.log('  SKIP', label, w, 'score', Number.isFinite(bestScore) ? Math.round(bestScore) : 'n/a');
      continue;
    }
    used.add(best.f);
    planned.push({ master: best, score: Math.round(bestScore) });
  }

  const parent = path.dirname(imgDir);
  const base = path.basename(imgDir);
  const neu = path.join(parent, `${base}.__new__`);
  const old = path.join(parent, `${base}.__old__`);
  await rmWithRetry(neu).catch(() => {});
  await mkdir(neu, { recursive: true });

  let n = 1;
  for (const row of planned) {
    const ext = path.extname(row.master.f).toLowerCase();
    const name = `ref-${String(n).padStart(numWidth, '0')}${ext}`;
    await copyFile(row.master.full, path.join(neu, name));
    n++;
  }
  const thumbs = await makeThumbs(neu);

  await rmWithRetry(old).catch(() => {});
  await rename(imgDir, old);
  await rename(neu, imgDir);
  await rmWithRetry(old).catch((err) => {
    console.warn('  WARN could not delete old folder yet:', old, err.code || err.message);
  });

  const avgMb = planned.reduce((a, r) => a + r.master.bytes, 0) / Math.max(1, planned.length) / 1e6;
  console.log(
    `  OK ${label}: restored=${planned.length} skipped=${crushed.length - planned.length} thumbs=${thumbs} avgMaster=${avgMb.toFixed(2)}MB`,
  );
  return planned.length;
}

const originalsPool = await loadPool(path.join(ROOT, '_codex/rh-upscale/browser-run/originals'));
const remasterPool = await loadPool(path.join(ROOT, '_codex/rh-upscale/browser-run/remasters'));
console.log(`pools: originals=${originalsPool.length} remasters=${remasterPool.length}`);

const usedOriginals = new Set();
await restoreDir(
  'sources-1',
  path.join(ROOT, 'content/custom-rh-upscale-sources-1/img-ref'),
  originalsPool,
  usedOriginals,
  { numWidth: 2 },
);

const usedRemasters = new Set();
const packs = (await readdir(path.join(ROOT, 'content'), { withFileTypes: true }))
  .filter((e) => e.isDirectory() && /^custom-rh-upscale-\d+$/.test(e.name))
  .map((e) => e.name)
  .sort();

let upTotal = 0;
for (const pack of packs) {
  const dir = path.join(ROOT, 'content', pack, 'img-ref');
  try {
    await readdir(dir);
  } catch {
    continue;
  }
  upTotal += await restoreDir(pack, dir, remasterPool, usedRemasters, { numWidth: 2 });
}

await writeFile(
  path.join(ROOT, 'content/custom-rh-upscale-sources-1/content.md'),
  `## Result

Richard remaster source photos for Garden Originals.

## Notes

- Full-quality masters restored from the local source drop (not WebP-recompressed).
- Gallery thumbs are separate small copies under img-ref/thumbs/.
- Source drop kept under \`_codex/rh-upscale/browser-run/\` (local).
`,
  'utf8',
);

console.log(`done. upscale_imgrefs_restored=${upTotal}`);
