/**
 * True RNG for look-dials (browser + Node).
 * Default entropy = Web Crypto / Node crypto getRandomValues.
 * Sims may inject a seeded () => float in [0,1) instead.
 */

function cryptoApi() {
  const c = globalThis.crypto;
  return c && typeof c.getRandomValues === "function" ? c : null;
}

/** Uniform float in [0, 1). Crypto when available; Math.random only as last resort. */
export function trueRandom() {
  const c = cryptoApi();
  if (!c) return Math.random();
  const buf = new Uint32Array(1);
  c.getRandomValues(buf);
  return buf[0] / 0x100000000;
}

/**
 * Uniform int in [0, maxExclusive).
 * Uses rejection sampling on 32-bit crypto draws (no modulo bias).
 * Injected rng floats keep the simple floor path for deterministic sims.
 */
export function randomInt(maxExclusive, rng = trueRandom) {
  const n = maxExclusive | 0;
  if (n <= 1) return 0;
  if (rng !== trueRandom) {
    return Math.min(n - 1, Math.floor(rng() * n));
  }
  const c = cryptoApi();
  if (!c) return Math.min(n - 1, Math.floor(Math.random() * n));
  const limit = 0x100000000;
  const max = limit - (limit % n);
  const buf = new Uint32Array(1);
  let x;
  do {
    c.getRandomValues(buf);
    x = buf[0];
  } while (x >= max);
  return x % n;
}

/** Uniform float in [0, 1) — crypto default, or injected sim rng. */
export function randomFloat(rng = trueRandom) {
  return rng === trueRandom ? trueRandom() : rng();
}

export function pickOne(arr, rng = trueRandom) {
  if (!arr || !arr.length) return null;
  return arr[randomInt(arr.length, rng)];
}

/** Fisher–Yates with true (or injected) RNG. */
export function shuffle(arr, rng = trueRandom) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, rng);
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

/** True if this environment has crypto getRandomValues. */
export function hasCryptoRng() {
  return !!cryptoApi();
}
