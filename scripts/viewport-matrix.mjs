/** Headless viewport matrix via system Chrome/Edge (no IDE browser). */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { mkdir, access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "teach", "_viewport");
const slots = [
  ["phone-narrow", 360, 800],
  ["phone-tall", 390, 844],
  ["phone-wide", 430, 932],
  ["fold-cover", 280, 653],
  ["fold-inner", 717, 512],
  ["tablet", 768, 1024],
  ["tablet-land", 1024, 768]
];

const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe",
  "C:\\\\Program Files (x86)\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe",
  "C:\\\\Program Files\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe"
].filter(Boolean);

let chrome;
for (const c of chromeCandidates) {
  try {
    await access(c, constants.F_OK);
    chrome = c;
    break;
  } catch { /* next */ }
}
if (!chrome) {
  console.error("No Chrome/Edge found — leftover: phone/viewport matrix");
  process.exit(2);
}

await mkdir(outDir, { recursive: true });

const child = spawn(process.execPath, [join(root, "scripts", "serve.mjs")], {
  cwd: root,
  env: { ...process.env, PORT: "0" },
  stdio: ["ignore", "pipe", "inherit"],
  windowsHide: true
});
const exited = once(child, "exit");
const lines = createInterface({ input: child.stdout });
let port;
try {
  const [message] = await Promise.race([once(lines, "line"), exited]);
  const m = /^Serving at http:\/\/127\.0\.0\.1:(\d+)$/.exec(message);
  if (!m) throw new Error("serve did not report port: " + message);
  port = Number(m[1]);
} finally {
  lines.close();
}

const base = `http://127.0.0.1:${port}/`;

function runChrome(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(chrome, args, { windowsHide: true, stdio: "ignore" });
    p.on("error", reject);
    p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error("chrome exit " + code))));
  });
}

function pngSize(buf) {
  if (buf[0] !== 0x89 || buf.toString("ascii", 1, 4) !== "PNG") throw new Error("not png");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

try {
  for (const [name, w, h] of slots) {
    const path = join(outDir, `${name}.png`);
    await runChrome([
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      `--window-size=${w},${h}`,
      `--screenshot=${path}`,
      base
    ]);
    const { width, height } = pngSize(await readFile(path));
    console.log(JSON.stringify({ name, ask: [w, h], shot: [width, height], path }));
  }
} finally {
  child.kill();
  await exited.catch(() => {});
}

console.log("viewport matrix screenshots OK", slots.length);
