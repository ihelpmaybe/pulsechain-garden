/**
 * Match each GPT remaster fin to the best source plate (img-ref) by small grayscale MSE.
 * Writes content/upscale-pairs.json for the Upscales corner-peek UI.
 *
 * Usage: node scripts/pair-upscale-sources.mjs
 */

import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONTENT = path.join(ROOT, 'content');
const SIZE = 32;
const MAX_MSE = 4500; // reject weak matches (0 = identical on 0–255 grid)

async function fingerprint(file) {
  const { data } = await sharp(file)
    .rotate()
    .resize(SIZE, SIZE, { fit: 'cover' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data;
}

function mse(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return sum / a.length;
}

const entries = await readdir(CONTENT, { withFileTypes: true });
const upDirs = entries.filter((e) => e.isDirectory() && /^custom-rh-upscale-\d+$/i.test(e.name)).map((e) => e.name).sort();
const sourceDir = path.join(CONTENT, 'custom-rh-upscale-sources-1', 'img-ref');

const sources = [];
for (const name of (await readdir(sourceDir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !f.startsWith('.'))) {
  const full = path.join(sourceDir, name);
  if (!(await stat(full)).isFile()) continue;
  sources.push({
    key: `custom-rh-upscale-sources-1/img-ref/${name}`,
    file: name,
    fp: await fingerprint(full),
  });
}

const pairs = {};
const used = new Set();
let matched = 0;
let skipped = 0;

for (const dir of upDirs) {
  const fins = (await readdir(path.join(CONTENT, dir)))
    .filter((f) => /^fin-\d+\.webp$/i.test(f))
    .sort();
  for (const fin of fins) {
    const finKey = `${dir}/${fin}`;
    const fp = await fingerprint(path.join(CONTENT, dir, fin));
    let best = null;
    let bestScore = Infinity;
    for (const src of sources) {
      if (used.has(src.key)) continue;
      const score = mse(fp, src.fp);
      if (score < bestScore) {
        bestScore = score;
        best = src;
      }
    }
    if (!best || bestScore > MAX_MSE) {
      console.log(`  SKIP ${finKey} (best=${best ? bestScore.toFixed(0) : 'n/a'})`);
      skipped++;
      continue;
    }
    used.add(best.key);
    pairs[finKey] = {
      sourcePost: 'custom-rh-upscale-sources-1',
      sourceFile: `img-ref/${best.file}`,
      score: Math.round(bestScore),
    };
    matched++;
    console.log(`  ${finKey} ← ${best.file} (mse=${bestScore.toFixed(0)})`);
  }
}

const out = {
  generated: new Date().toISOString(),
  matched,
  skipped,
  pairs,
};
await writeFile(path.join(CONTENT, 'upscale-pairs.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote content/upscale-pairs.json · matched=${matched} skipped=${skipped}`);
