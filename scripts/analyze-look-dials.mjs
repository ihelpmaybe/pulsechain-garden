/** Dump prompt corpus stats for look-dials quality pass. */
import {
  assemble,
  randomState,
  LAYOUT_IDS,
  STYLE_POOL,
  COLOR_POOL,
  MOOD_POOL,
  YEARS,
  picksFromState
} from "./look-dials-engine.mjs";

const N = Number(process.argv[2] || 20000);

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(0xdeadbeef);
const styleCount = Object.fromEntries(STYLE_POOL.map((s) => [s.id, 0]));
const moodCount = Object.fromEntries(MOOD_POOL.map((m) => [m.id, 0]));
const colorCount = Object.fromEntries(COLOR_POOL.map((c) => [c.id, 0]));
const yearCount = Object.fromEntries(YEARS.map((y) => [y.id, 0]));
const phraseHits = Object.create(null);
const cheeseHits = Object.create(null);
const samples = [];

const CHEESE = [
  /cinematic lighting(?!,|\s+from)/i,
  /masterpiece|8k|uhd|octane|trending on artstation/i,
  /hyperrealistic|ultra detailed/i,
  /everyone feels|gravitates|vibes only/i,
  /teal-orange grind/i
];

const INTERESTING = [
  /velvet|theorem|poonah|pyrograph|mezzotint|scrimshaw|encaustic|cyanotype|tintype|tole |reverse glass|tinsel paint|micromosaic|pietra dura|sgraffito|marquetry|cloisonn|lithophane|blackjack|poker work/i
];

let interestingHits = 0;
const dualDupes = [];

for (let i = 0; i < N; i++) {
  const state = randomState(rng);
  styleCount[state.style]++;
  moodCount[state.mood]++;
  colorCount[state.color]++;
  yearCount[state.year]++;
  const layoutId = LAYOUT_IDS[state.layout];
  const text = assemble(state, { layoutId });
  const p = picksFromState(state);

  for (const re of CHEESE) {
    if (re.test(text)) cheeseHits[re.source] = (cheeseHits[re.source] || 0) + 1;
  }
  if (INTERESTING.some((re) => re.test(text))) interestingHits++;

  // harvest STYLE line tokens
  const sm = text.match(/STYLE\n([^\n]+)/) || text.match(/Style:\s*([^\n]+)/i);
  if (sm) {
    const key = sm[1].trim().toLowerCase();
    phraseHits[key] = (phraseHits[key] || 0) + 1;
  }

  if (state.duals && p.s && p.s.dual) {
    const [a, b] = p.s.dual;
    if (a && b && a.toLowerCase() === b.toLowerCase()) dualDupes.push(p.s.id);
  }

  if (samples.length < 40 && i % Math.floor(N / 40) === 0) {
    samples.push({
      style: p.s && p.s.label,
      mood: p.m && p.m.label,
      color: p.c && p.c.label,
      year: p.y && p.y.label,
      preview: text.replace(/\s+/g, " ").slice(0, 320)
    });
  }
}

function top(map, n = 12) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}

function bottom(map, n = 8) {
  return Object.entries(map)
    .sort((a, b) => a[1] - b[1])
    .slice(0, n);
}

const report = {
  n: N,
  stylePoolSize: STYLE_POOL.length,
  interestingLostMediumHits: interestingHits,
  interestingRate: ((interestingHits / N) * 100).toFixed(2) + "%",
  cheeseHits,
  topStyles: top(styleCount),
  bottomStyles: bottom(styleCount),
  topMoods: top(moodCount, 8),
  topColors: top(colorCount, 8),
  topStyleLines: top(phraseHits, 15),
  dualDupes: [...new Set(dualDupes)],
  samples
};

console.log(JSON.stringify(report, null, 2));
