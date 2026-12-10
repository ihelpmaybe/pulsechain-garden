/** Viewport matrix via system Chrome channel (Playwright). */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const stackRoot = join(root, "..", "tools", "agent-stack");
const require = createRequire(join(stackRoot, "package.json"));
const { chromium } = require("playwright");

let stampIhmbSelf = async () => {};
try {
  ({ stampIhmbSelf } = await import(pathToFileURL(join(stackRoot, "scripts", "ihmb-self-init.mjs")).href));
} catch { /* optional */ }
const base = process.argv[2] || "http://127.0.0.1:4173/";
const outDir = join(root, "teach", "_viewport", "probe");
mkdirSync(outDir, { recursive: true });

const slots = [
  { name: "phone-narrow", width: 360, height: 800 },
  { name: "phone-tall", width: 390, height: 844 },
  { name: "phone-wide", width: 430, height: 932 },
  { name: "fold-cover", width: 280, height: 653 },
  { name: "fold-inner", width: 717, height: 512 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "tablet-land", width: 1024, height: 768 },
];

const faces = [
  ["home", ""],
  ["wallpapers", "#/wallpapers"],
  ["wallpapers-phone", "#/wallpapers/phone"],
  ["wallpapers-desktop", "#/wallpapers/desktop"],
];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = [];

for (const [face, hash] of faces) {
  for (const slot of slots) {
    const context = await browser.newContext({
      viewport: { width: slot.width, height: slot.height },
      colorScheme: "dark",
    });
    await stampIhmbSelf(context);
    const page = await context.newPage();
    const url = `${base.replace(/\/?$/, "/")}${hash.replace(/^\//, "")}`;
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForSelector("#app .assets-title, #app .post-card, #app .status-boot", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(800);
    const probe = await page.evaluate(() => {
      const parseRgb = (s) => {
        const m = String(s).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
      };
      const luminance = (rgb) =>
        rgb ? 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] : 255;
      const bg = getComputedStyle(document.documentElement).backgroundColor;
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      const theme = document.querySelector('meta[name="theme-color"]')?.content || "";
      const doc = document.documentElement;
      const overflowX = doc.scrollWidth > doc.clientWidth + 2;
      const app = document.getElementById("app");
      const titleEl = app?.querySelector(".assets-title, .post-title, h1");
      const cards = app?.querySelectorAll(".masonry-item, .wallpaper-card, .post-card")?.length || 0;
      const bodyText = (document.body?.innerText || "").trim();
      const hasApp = !!(app && (app.children?.length || bodyText.length > 12));
      const lum = Math.min(luminance(parseRgb(bg)), luminance(parseRgb(bodyBg)));
      return {
        bg,
        bodyBg,
        theme,
        lum,
        overflowX,
        hasApp,
        title: document.title,
        pageTitle: titleEl?.textContent?.trim() || "",
        cards,
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        view: document.body?.dataset?.view || "",
      };
    });
    const shot = join(outDir, `${face}__${slot.name}.png`);
    await page.screenshot({ path: shot, fullPage: false });
    const dark = probe.lum <= 40 || /^#000/i.test(probe.theme);
    const expectWallpaper = face.startsWith("wallpapers");
    const wallpaperOk = !expectWallpaper || (probe.pageTitle === "Wallpapers" && probe.cards > 0);
    const ok = probe.hasApp && !probe.overflowX && dark && wallpaperOk;
    const row = { face, ...slot, ok, dark, wallpaperOk, shot, ...probe };
    results.push(row);
    console.log(
      `${ok ? "PASS" : "FAIL"} ${face}/${slot.name} ${slot.width}x${slot.height} overflowX=${probe.overflowX} dark=${dark} cards=${probe.cards} title=${JSON.stringify(probe.pageTitle)}`
    );
    await context.close();
  }
}

await browser.close();
writeFileSync(join(outDir, "report.json"), JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`shots: ${outDir}`);
console.log(failed.length ? `FAILED ${failed.length}` : `ALL PASS ${results.length}`);
process.exit(failed.length ? 1 : 0);
