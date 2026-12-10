/**
 * Dial collision rules — shared by assemble harmony + RNG + UI deals.
 * Prefer avoiding hard fights at pick time; resolveHarmony still demotes leftovers.
 */
import { pickOne, shuffle, trueRandom } from "./rng.mjs";

/** Families that fight when both try to dominate. */
export const FAMILY_CLASH = {
  mono: ["chroma", "club", "candy"],
  chroma: ["mono"],
  club: ["mono"],
  candy: ["mono"],
  wealth: [],
  desk: ["nature"],
  paint: [],
  photo: [],
  graphic: [],
  period: ["future"],
  future: ["period"],
  clean: [],
  "3d": [],
  retro: ["future"],
  lost: [],
  city: [],
  coast: [],
  nature: ["desk"],
  square: [],
  portrait: [],
  landscape: [],
  wide: []
};

/**
 * Hard id pairs (sorted join). Keep medium + grade fights here —
 * family clash alone misses same-family fights (e.g. blueprint vs neon).
 */
export const HARD_PAIRS = new Set([
  // Blueprint / schematic vs loud chroma
  "blueprint|candy",
  "blueprint|saturated",
  "blueprint|mexican",
  "blueprint|toxic",
  "blueprint|nightclub",
  "blueprint|neon",
  "blueprint|cyberpunk",
  "blueprint|rgb",
  "blueprint|holographic",
  "blueprint|kpop-led",
  "blueprint|biolume",
  // Mono media vs candy / neon / club grades
  "mono|candy",
  "noir|candy",
  "noir|neon",
  "noir|cyberpunk",
  "noir|nightclub",
  "noir|toxic",
  "noir|holographic",
  "charcoal|candy",
  "charcoal|neon",
  "charcoal|toxic",
  "inkwash|candy",
  "inkwash|neon",
  "inkwash|cyberpunk",
  "silver-gelatin|candy",
  "silver-gelatin|neon",
  "silver-gelatin|toxic",
  "daguerreotype|candy",
  "daguerreotype|neon",
  "daguerreotype|cyberpunk",
  "sepia|neon",
  "sepia|cyberpunk",
  "sepia|candy",
  "sepia|nightclub",
  "sepia|toxic",
  "sepia|rgb",
  "sepia|holographic",
  "duotone|candy",
  "duotone|neon",
  "duotone|toxic",
  "matrix|pastel",
  "matrix|sakura",
  "matrix|mint",
  "matrix|lavender",
  // Soft/clean moods vs toxic / horror-adjacent grades
  "premium|toxic",
  "wholesome|toxic",
  "cozy|toxic",
  "romantic|toxic",
  "inviting|toxic",
  "serene|toxic",
  "ethereal|toxic",
  "glass|candy",
  "watercolor|cyberpunk",
  "watercolor|toxic",
  "watercolor|rgb",
  // Lost craft vs hyper-digital grades
  "cyanotype|candy",
  "cyanotype|neon",
  "cyanotype|cyberpunk",
  "cyanotype|toxic",
  "mezzotint|candy",
  "mezzotint|neon",
  "mezzotint|cyberpunk",
  "scrimshaw|candy",
  "scrimshaw|neon",
  "scrimshaw|toxic",
  "tintype|candy",
  "tintype|neon",
  "tintype|cyberpunk",
  "velvet|cyberpunk",
  "velvet|toxic",
  "velvet|rgb",
  "theorem|cyberpunk",
  "theorem|toxic",
  "lithophane|toxic",
  "lithophane|neon",
  "lithophane|candy",
  "marquetry|neon",
  "marquetry|toxic",
  "tole|cyberpunk",
  "tole|toxic",
  "sgraffito|neon",
  "sgraffito|candy",
  // Period / craft vs far-future grades
  "egypt|holographic",
  "medieval|cyberpunk",
  "georgian|toxic",
  "victorian|rgb",
  "victorian|holographic",
  // Location vs grade / mood fights
  "sahara|ice",
  "sahara|aurora",
  "sahara|biolume",
  "sahara|aegean",
  "iceland|desert",
  "iceland|aegean",
  "iceland|saffron",
  "underwater|desert",
  "underwater|sepia",
  "underwater|ember",
  "underwater|terracotta",
  "moon-base|cozy",
  "moon-base|wholesome",
  "moon-base|sakura",
  "space-station|sepia",
  "space-station|earth",
  "space-station|cozy",
  "maldives|cyberpunk",
  "maldives|matrix",
  "maldives|toxic",
  "santorini|matrix",
  "santorini|toxic",
  "santorini|cyberpunk",
  "amalfi|matrix",
  "amalfi|toxic",
  "library|nightclub",
  "library|toxic",
  "library|cyberpunk",
  "observatory|candy",
  "yacht-marina|toxic",
  "serengeti|neon",
  "serengeti|cyberpunk",
  "amazon|desert",
  "swiss-alps|desert",
  "grand-canyon|biolume",
  "kyoto-loc|nightclub",
  "kyoto-loc|toxic",
  "jerusalem|toxic",
  "jerusalem|nightclub",
  // Mood vs media fights
  "cozy|thermogram",
  "romantic|thermogram",
  "wholesome|graffiti",
  "old-money|pixel",
  "old-money|vhs",
  "serene|rap-album",
  "monastic|nightclub",
  "monastic|toxic",
  "ethereal|blueprint",
  "playful|noir",
  "playful|mezzotint"
]);

function pairKey(a, b) {
  return [a, b].sort().join("|");
}

/** Normalize once so authoring order in HARD_PAIRS cannot miss lookups. */
const HARD_LOOKUP = new Set([...HARD_PAIRS].map((p) => {
  const parts = String(p).split("|");
  if (parts.length !== 2) return p;
  return pairKey(parts[0], parts[1]);
}));

export function familiesClash(fa, fb) {
  if (!fa || !fb || fa === fb) return false;
  return (FAMILY_CLASH[fa] || []).includes(fb) || (FAMILY_CLASH[fb] || []).includes(fa);
}

export function hardPairClash(idA, idB) {
  if (!idA || !idB || idA === idB) return false;
  return HARD_LOOKUP.has(pairKey(idA, idB));
}

/** Two dial items fight (family and/or hard id pair). */
export function itemsClash(a, b) {
  if (!a || !b) return false;
  if (hardPairClash(a.id, b.id)) return true;
  return familiesClash(a.family, b.family);
}

/**
 * Does `candidate` clash with any anchor dial item?
 * @param {object} candidate
 * @param {object[]} anchors
 */
export function clashesWithAnchors(candidate, anchors) {
  if (!candidate) return false;
  for (const a of anchors || []) {
    if (a && itemsClash(candidate, a)) return true;
  }
  return false;
}

/**
 * Filter a pool to items that do not hard/family-clash with anchors.
 * Falls back to full pool if the filter would empty it (UI still needs chips).
 */
export function filterCompatible(pool, anchors, opts = {}) {
  const list = pool || [];
  const soft = opts.softFallback !== false;
  const ok = list.filter((item) => !clashesWithAnchors(item, anchors));
  if (ok.length) return ok;
  return soft ? list.slice() : ok;
}

export function pickCompatible(pool, anchors, rng = trueRandom) {
  const ok = filterCompatible(pool, anchors, { softFallback: true });
  if (!ok.length) return null;
  return pickOne(ok, rng);
}

/**
 * Prefer compatible cards in a deal hand; fill remainder only if needed.
 * Shuffle + picks use true crypto RNG by default (inject rng for sims).
 */
export function dealCompatible(pool, anchors, count, prevIds, rng = trueRandom) {
  const prev = new Set(prevIds || []);
  let fresh = pool.filter((x) => !prev.has(x.id));
  if (fresh.length < count) fresh = pool.slice();
  const preferred = shuffle(filterCompatible(fresh, anchors, { softFallback: false }), rng);
  const out = preferred.slice(0, count);
  if (out.length < count) {
    const have = new Set(out.map((x) => x.id));
    const rest = shuffle(
      fresh.filter((x) => !have.has(x.id)),
      rng
    );
    for (const item of rest) {
      if (out.length >= count) break;
      out.push(item);
    }
  }
  return out;
}
