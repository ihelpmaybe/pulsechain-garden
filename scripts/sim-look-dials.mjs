/** Monte-carlo lint for look-dials engine. */
import {
  assemble, lintPrompt, randomState, LAYOUT_IDS, picksFromState, resolveHarmony
} from "./look-dials-engine.mjs";

const N = Number(process.argv[2] || 8000);

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(0xc0ffee);
const failSamples = [];
let fails = 0;
let harmonyHits = 0;

for (let i = 0; i < N; i++) {
  const state = randomState(rng);
  const layoutId = LAYOUT_IDS[state.layout];
  const text = assemble(state, { layoutId });
  const p = picksFromState(state);
  const harm = resolveHarmony(p);
  if (harm) harmonyHits++;
  const issues = lintPrompt(text, { duals: state.duals, hd: state.hd, logos: state.logos });
  if (issues.length) {
    fails++;
    if (failSamples.length < 25) {
      failSamples.push({
        i,
        state: {
          year: state.year,
          style: state.style,
          color: state.color,
          mood: state.mood,
          reimagine: state.reimagine,
          logos: state.logos,
          layoutId
        },
        issues,
        preview: text.slice(0, 500)
      });
    }
  }
}

// Fixed regression cases from operator pastes
const regressions = [
  {
    name: "victorian-glass-sepia-triumphant",
    state: { year: "victorian", style: "glass", color: "sepia", mood: "triumphant", reimagine: true, logos: true, duals: true }
  },
  {
    name: "desk-blueprint-candy-filthy",
    state: { year: "2016", style: "blueprint", color: "candy", mood: "filthy-rich", reimagine: true, logos: true, duals: true }
  },
  {
    name: "disco-baroque-hex-degen",
    state: { year: "disco70s", style: "baroque", color: "hex-pink", mood: "hustle", reimagine: true, logos: true, duals: true }
  },
  {
    name: "hd-editorial",
    state: { year: "2024", style: "editorial", color: "earth", mood: "luxury", reimagine: true, logos: false, duals: true, hd: true }
  }
];

const regFails = [];
for (const r of regressions) {
  const text = assemble(r.state, { layoutId: "blocks" });
  const issues = lintPrompt(text, { duals: true, hd: !!r.state.hd, logos: !!r.state.logos });
  const p = picksFromState(r.state);
  const harm = resolveHarmony(p);
  if (r.name === "desk-blueprint-candy-filthy" && !harm) {
    issues.push("expected harmony for blueprint+candy");
  }
  if (issues.length) regFails.push({ name: r.name, issues, preview: text.slice(0, 600) });
}

const out = {
  n: N,
  fails,
  passRate: (((N - fails) / N) * 100).toFixed(2) + "%",
  harmonyHits,
  failSamples,
  regFails,
  ok: fails === 0 && regFails.length === 0
};

console.log(JSON.stringify(out, null, 2));
process.exit(out.ok ? 0 : 1);
