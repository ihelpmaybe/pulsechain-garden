import { readdir, stat, copyFile, mkdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SIZE = 24;
const THUMB = 320;
const MAX_MSE = 3500; // pack 7 leftover; allow weaker match than first pass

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
async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}
async function rmWithRetry(target, tries = 10) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      await rm(target, { recursive: true, force: true });
      return;
    } catch (err) {
      last = err;
      await sleep(300 * (i + 1));
    }
  }
  throw last;
}

const remDir = '_codex/rh-upscale/browser-run/remasters';
const rem = [];
for (const f of (await readdir(remDir)).filter((x) => /\.(jpe?g|png|webp)$/i.test(x))) {
  rem.push({
    f,
    full: path.join(remDir, f),
    fp: await fp(path.join(remDir, f)),
    bytes: (await stat(path.join(remDir, f))).size,
  });
}

const used = new Set();
for (let i = 1; i <= 6; i++) {
  const dir = path.join('content', `custom-rh-upscale-${i}`, 'img-ref');
  for (const f of (await readdir(dir)).filter((x) => /\.(jpe?g|png|webp)$/i.test(x))) {
    const wfp = await fp(path.join(dir, f));
    let best = null;
    let bestScore = Infinity;
    for (const m of rem) {
      if (used.has(m.f)) continue;
      const s = mse(wfp, m.fp);
      if (s < bestScore) {
        bestScore = s;
        best = m;
      }
    }
    if (best && bestScore <= 800) used.add(best.f);
  }
}

const imgDir = 'content/custom-rh-upscale-7/img-ref';
const webps = (await readdir(imgDir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
const planned = [];
for (const w of webps) {
  const wfp = await fp(path.join(imgDir, w));
  let best = null;
  let bestScore = Infinity;
  for (const m of rem) {
    if (used.has(m.f)) continue;
    const s = mse(wfp, m.fp);
    if (s < bestScore) {
      bestScore = s;
      best = m;
    }
  }
  console.log(w, '->', best && best.f, 'score', Math.round(bestScore));
  if (!best || bestScore > MAX_MSE) continue;
  used.add(best.f);
  planned.push(best);
}

const neu = 'content/custom-rh-upscale-7/img-ref.__new__';
const old = 'content/custom-rh-upscale-7/img-ref.__old__';
await rmWithRetry(neu).catch(() => {});
await mkdir(neu, { recursive: true });
let n = 1;
for (const m of planned) {
  const ext = path.extname(m.f).toLowerCase();
  const name = `ref-${String(n).padStart(2, '0')}${ext}`;
  await copyFile(m.full, path.join(neu, name));
  const thumbDir = path.join(neu, 'thumbs');
  await mkdir(thumbDir, { recursive: true });
  const pipeline = sharp(m.full).rotate().resize(THUMB, THUMB, { fit: 'cover' });
  if (ext === '.png') await pipeline.png({ compressionLevel: 9 }).toFile(path.join(thumbDir, name));
  else await pipeline.jpeg({ quality: 72, mozjpeg: true }).toFile(path.join(thumbDir, name));
  n++;
}

await rmWithRetry(old).catch(() => {});
await rename(imgDir, old);
await rename(neu, imgDir);
await rmWithRetry(old).catch((err) => console.warn('old delete later', err.code || err.message));
console.log('restored', planned.length);
