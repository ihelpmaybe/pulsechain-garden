/** Build og.png 1200×630 (dark + garden mark + wordmark). */
import sharp from "sharp";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mark = readFileSync(join(root, "data/logos/garden-mark.svg"));
const out = join(root, "og.png");

const bg = await sharp({
  create: { width: 1200, height: 630, channels: 3, background: { r: 0, g: 0, b: 0 } }
}).png().toBuffer();

const logo = await sharp(mark)
  .resize(280, 280, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();

const label = Buffer.from(
  `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">` +
    `<text x="600" y="520" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" ` +
    `font-size="48" font-weight="900" font-style="italic" fill="#00e5a8">PULSECHAIN GARDEN</text>` +
    `</svg>`
);

await sharp(bg)
  .composite([
    { input: logo, top: 120, left: 460 },
    { input: await sharp(label).png().toBuffer(), top: 0, left: 0 }
  ])
  .png()
  .toFile(out);

console.log("wrote", out);
