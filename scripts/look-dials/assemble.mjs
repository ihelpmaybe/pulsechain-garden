/** Assemble / lint / pick helpers for look-dials. */
import { uniqCsv } from "./util.mjs";
import { avoidLine } from "./avoid.mjs";
import {
  FINISH_HD,
  LOCK_PLATE,
  LOCK_REIMAGINE
} from "./finish.mjs";
import { YEARS } from "./years.mjs";
import { STYLE_POOL } from "./styles.mjs";
import {
  LOCATION_POOL,
  ASPECT_POOL,
  COLOR_POOL,
  MOOD_POOL,
  LOGO_CUES,
  BRIDGE_SEEDS
} from "./pools.mjs";

const FAMILY_CLASH = {
  mono: ["chroma", "candy"],
  chroma: ["mono"],
  wealth: [],
  desk: [],
  paint: [],
  photo: [],
  graphic: [],
  club: [],
  period: ["future"],
  future: ["period"],
  clean: [],
  "3d": [],
  retro: [],
  lost: [],
  city: [],
  coast: [],
  nature: []
};

const CAMERA_WORDS = /\b(angle|shot|mm\b|lens|framing|orthographic|close-up|wide |low angle|eye-level|depth of field)\b/i;

export function byId(list, id) {
  if (!id) return null;
  return list.find((x) => x.id === id) || null;
}

export function dualOf(item) {
  if (!item || !item.dual || item.dual.length < 2) return null;
  return item.dual[0] + ", " + item.dual[1];
}

export function dialPhrase(item, longKey, duals) {
  if (!item) return null;
  if (duals) return dualOf(item) || item[longKey] || item.line || item.cue;
  return item[longKey] || item.line || item.cue || dualOf(item);
}

function scoreLogo(logo, state, p) {
  let score = 1;
  const colorId = p.c ? p.c.id : "";
  const styleId = p.s ? p.s.id : "";
  const moodId = p.m ? p.m.id : "";
  const tags = new Set(logo.bias || []);
  if (colorId === "hex-pink" && (logo.brand === "HEX" || tags.has("hex") || tags.has("pink"))) score += 8;
  if (colorId === "hex-pink" && (logo.id === "hex-pink" || logo.id === "hex-mark")) score += 4;
  if (colorId === "gold" && (tags.has("gold") || logo.brand === "HEX")) score += 5;
  if ((moodId === "filthy-rich" || moodId === "triumphant") && logo.brand === "HEX") score += 5;
  if ((colorId === "cyberpunk" || colorId === "neon" || colorId === "toxic") && logo.brand === "PulseX") score += 6;
  if ((colorId === "ice" || colorId === "cyberpunk") && logo.brand === "PulseChain") score += 5;
  if (styleId === "vector" || styleId === "bauhaus") {
    if (logo.form === "wordmark" || logo.id === "pulsex") score += 3;
  }
  if ((styleId === "oil" || styleId === "baroque" || styleId === "surreal") && logo.form === "mark") score += 5;
  if ((styleId === "product" || styleId === "vector" || styleId === "bauhaus") && logo.form === "wordmark") score += 5;
  if ((styleId === "sticker" || styleId === "pop") && logo.form === "sticker") score += 6;
  if (state.year === "disco70s" && (tags.has("pink") || logo.brand === "HEX")) score += 2;
  if (state.year === "2026" && (logo.brand === "PulseChain" || logo.brand === "PulseX")) score += 2;
  return score;
}

export function pickBestLogo(state, p) {
  if (state && state.logoId) {
    const forced = byId(LOGO_CUES, state.logoId);
    if (forced) return { logo: forced, score: 999, forced: true };
  }
  let best = LOGO_CUES[0];
  let bestScore = -1;
  for (const logo of LOGO_CUES) {
    const s = scoreLogo(logo, state, p);
    if (s > bestScore) {
      bestScore = s;
      best = logo;
    }
  }
  return { logo: best, score: bestScore, forced: false };
}

/**
 * Attached file(s) win. Cue text is a hint only — never invent a different brand mark.
 */
export function logoPromptLine(pick) {
  if (!pick || !pick.logo) return "";
  const L = pick.logo;
  const how =
    L.form === "wordmark"
      ? "as readable signage / lockup in-scene (screens, posters, or embossed prop)"
      : "as a physical token / embossed prop in the scene (metal or enamel edge speculars)";
  const detail = L.detail ? " Shape hint (only if it matches the attach): " + L.detail + "." : "";
  return (
    "Attached logo image(s) are ground truth — copy the exact mark you see in the attach. " +
    "Do not invent a different brand logo. If the attach is a shield with a bold X, use that shield-X " +
    "(not a nested HEX). If the attach is a nested HEX, use that HEX (not a shield-X). " +
    "Among attaches, prefer the " +
    L.label +
    " when it matches what is attached. Use it " +
    how +
    "." +
    detail +
    " Do not simplify — keep exact geometry, gradients, borders, and proportions from the attached file. " +
    "Match scene light and material so the logo belongs in the set."
  );
}

export function cameraDual(p) {
  const sid = p.s && p.s.id;
  const mid = p.m && p.m.id;
  const yid = p.y && p.y.id;
  if (sid === "product") return "eye-level product frame, shallow depth";
  if (sid === "blueprint") return "full-body three-quarter, blueprint sheet as wall behind subject";
  if (sid === "glass") return "full-body three-quarter, stained-glass behind subject";
  if (sid === "cinema") return "wide establishing shot, motivated practicals in frame";
  if (sid === "fish-lens") return "fisheye lens, extreme wide, subject near center bulge, room curves around the frame";
  if (sid === "rap-album") return "album-cover hero frame, slight low angle, subject fills the myth";
  if (sid === "velvet" || sid === "theorem" || sid === "tole" || sid === "black-velvet") {
    return "centered parlor craft frame, subject as the painted figure on the medium";
  }
  if (sid === "lithophane") return "front view of the porcelain plaque, implied backlight";
  if (sid === "scrimshaw" || sid === "mezzotint" || sid === "cyanotype" || sid === "tintype") {
    return "object-as-artifact frame, medium edge visible in the shot";
  }
  if (mid === "triumphant" || sid === "baroque") return "full-body three-quarter, slight low angle";
  if (mid === "filthy-rich" || mid === "hustle" || mid === "legend" || mid === "diamond") {
    return "full-body in the room, desk readable, slight low angle";
  }
  if (mid === "iconic" || mid === "bold" || mid === "campaign") {
    return "hero centered frame, slight low angle, room opens toward subject";
  }
  if (mid === "effortless" || mid === "old-money" || mid === "aspirational") {
    return "85mm eye-level editorial, rule of thirds, shallow depth";
  }
  if (mid === "community" || mid === "celebratory" || mid === "inviting") {
    return "full-body with open space, wide enough for welcoming crowd heat";
  }
  if (sid === "editorial" || sid === "polaroid") return "eye-level portrait, shallow depth";
  if (sid === "street") return "candid mid-shot, available light";
  if (sid === "noir") return "tight framing, hard key side";
  if (
    yid === "victorian" ||
    yid === "medieval" ||
    yid === "georgian" ||
    yid === "renaissance" ||
    yid === "baroque1600s" ||
    yid === "rococo" ||
    yid === "regency" ||
    yid === "gilded" ||
    yid === "byzantine" ||
    yid === "mughal" ||
    yid === "rome" ||
    yid === "egypt"
  ) {
    return "full-body in room, eye-level to slight low";
  }
  if (yid === "edo" || yid === "heian" || yid === "tang") {
    return "full-body three-quarter, architectural depth behind subject";
  }
  return "full-body three-quarter, clear focal subject";
}

export function lightingDual(p, harmony) {
  const cid = p.c && p.c.id;
  const mid = p.m && p.m.id;
  const sid = p.s && p.s.id;
  const yid = p.y && p.y.id;
  if (harmony && harmony.lighting) return harmony.lighting;
  if (sid === "blueprint") return "flat even sheet light, white line glow on blue wall panel";
  if (yid === "victorian" || yid === "georgian" || yid === "regency") {
    return "single gaslight or candle practical, warm parlor falloff";
  }
  if (yid === "medieval" || yid === "baroque1600s") return "torch or candle blaze, warm deep falloff";
  if (yid === "byzantine" || yid === "mughal" || yid === "rome" || yid === "egypt") {
    return "high sun or lantern gold, hard architectural bounce";
  }
  if (yid === "edo" || yid === "heian") return "paper lantern soft key, cool ink-shadow fill";
  if (yid === "belle-epoque" || yid === "gilded" || yid === "edwardian") {
    return "early electric or crystal chandelier spill, warm festive bounce";
  }
  if (yid === "1955" || yid === "atomic" || yid === "1962") {
    return "bright optimistic practicals, chrome bounce, clean American daylight";
  }
  if (yid === "memphis" || yid === "yacht") return "candy practicals and warm sunset bounce mixed";
  if (yid === "worldsfair" || yid === "2035" || yid === "farfuture") {
    return "soft expo / holo practical glow, clean futurist fill";
  }
  if (yid === "kpop" || yid === "seoul-night") {
    return "idol-stage hard key, LED wall spill, sharp chroma bounce";
  }
  if (yid === "showa" || yid === "tokyo-now" || yid === "jpop90s") {
    return "neon alley or studio soft key, Tokyo night celebration bounce";
  }
  if (yid === "kyoto" || yid === "joseon" || yid === "taisho") {
    return "soft courtyard daylight, silk-friendly gentle fill";
  }
  if (yid === "alpine" || yid === "swiss-chalet" || yid === "appalachia") {
    return "bright mountain or porch daylight, warm wood bounce";
  }
  if (yid === "imperial-russia" || yid === "russian-folk") {
    return "crystal chandelier or lacquer-warm festival practicals";
  }
  if (yid === "bollywood" || yid === "carnival-br" || yid === "carnival-carib" || yid === "samba-school" || yid === "nola") {
    return "parade-stage glitter practicals, saturated celebration bounce";
  }
  if (yid === "afrobeats" || yid === "tejano" || yid === "tango") {
    return "club or milonga amber key, pattern-friendly gel accents";
  }
  if (yid === "greek-island" || yid === "hawaiian" || yid === "azulejo") {
    return "hard coastal noon light, clean white bounce";
  }
  if (yid === "moroccan" || yid === "ottoman" || yid === "persian" || yid === "thai-royal") {
    return "lantern or gold-leaf warm practicals, jewel bounce";
  }
  if (sid === "velvet" || sid === "theorem") return "soft parlor daylight, gentle raking light across velvet pile";
  if (sid === "black-velvet") return "blacklight practical punch, deep pile falloff, kitsch specular only on pigment";
  if (sid === "pyrography" || sid === "marquetry" || sid === "scrimshaw") {
    return "raking side light to reveal carved or burned relief";
  }
  if (sid === "lithophane") return "strong backlight through porcelain, dim front fill";
  if (sid === "cyanotype") return "even overcast copy-light, flat sun-print illumination";
  if (sid === "tintype") return "single hard studio skylight, shallow metal specular";
  if (sid === "mezzotint") return "soft north light, deep plate-tone shadows";
  if (sid === "reverse-glass" || sid === "tinsel" || sid === "cloisonne") {
    return "glancing light across glass or enamel, jewel speculars";
  }
  if (sid === "glass") return "jewel light through stained glass, warm interior fill";
  if (yid === "victorian" || yid === "medieval") return "single gaslight practical, warm falloff";
  if (cid === "candy" && sid !== "blueprint") return "glossy candy key, sugary specular highlights";
  if (cid === "sepia") return "warm brown print light, soft single key";
  if (cid === "hex-pink" || cid === "nightclub") return "magenta key, sharp black falloff";
  if (cid === "gold" || mid === "filthy-rich" || mid === "radiant" || mid === "romantic" || mid === "prosperous") {
    return "gold specular key from camera left, warm marble bounce, soft falloff";
  }
  if (mid === "sunkissed") return "low warm sun from camera left, soft long shadows, golden skin specular";
  if (mid === "high-key") return "high-key soft fill, almost no shadow, bright even cheer";
  if (mid === "old-money" || mid === "effortless" || mid === "campaign") {
    return "north-window soft key from camera left, gentle falloff, flattering Rembrandt triangle optional";
  }
  if (cid === "cyberpunk" || cid === "neon" || yid === "2016") return "RGB peripheral spill, cool desk bounce";
  if (sid === "noir") return "low-key lighting, single hard light from camera side";
  if (sid === "product" || mid === "premium") return "softbox lighting, white seamless, even commercial key";
  if (mid === "wholesome" || mid === "cozy" || mid === "inviting" || sid === "street") {
    return "window light from camera left, soft directional, honest falloff";
  }
  if (cid === "sunset") return "warm rim light from behind, soft backlight";
  if (cid === "ice") return "cool specular, even soft fill";
  if (mid === "triumphant" || mid === "legend" || mid === "iconic" || mid === "bold" || mid === "aspirational") {
    return "bright open key, clean fill, flattering rim from behind";
  }
  if (mid === "celebratory" || mid === "community" || mid === "sports") {
    return "bright celebration practicals, warm friendly bounce, joyful spill";
  }
  if (mid === "hustle" || mid === "diamond") return "monitor glow key, RGB accent rim";
  if (sid === "rap-album") return "hard cover key from camera side, deep falloff, street-practical punch";
  if (sid === "fish-lens") return "wide practical wrap, bright center falloff to curved edges";
  return "single motivated key from camera left, soft fill, consistent direction";
}

export function finishDual(p, state = {}) {
  const sid = p.s && p.s.id;
  const fam = p.s && p.s.family;
  const bits = [];

  if (state.hd) {
    bits.push(FINISH_HD);
    if (fam === "photo" || fam === "retro") {
      bits.push("microcontrast in hair strands, fabric weave readable up close, grounded body weight on the floor");
    }
    if (fam === "paint" || fam === "lost") {
      bits.push("readable craft medium depth, figure edges belong to the material not pasted on, process traces visible");
    }
    if (fam === "graphic" || fam === "chroma") {
      bits.push("stable facial landmarks, intentional flat color planes, crisp silhouette");
    }
  } else {
    // light baseline even without HD toggle
    bits.push("coherent hands and fingers, natural skin texture");
  }

  if (sid === "editorial" || sid === "cinema" || sid === "polaroid" || sid === "street") {
    bits.push("matte skin, visible pores, catchlights in eyes, Kodak Portra-like skin response, subtle film grain");
  }
  if (sid === "noir" || sid === "charcoal" || sid === "inkwash") {
    bits.push("tonal separation in face planes, deep blacks with residual edge detail");
  }
  if (sid === "oil" || sid === "baroque") {
    bits.push("canvas texture, visible brushwork, warm glaze in shadow");
  }
  if (sid === "watercolor") bits.push("paper tooth in washes, controlled bloom edges");
  if (sid === "product") bits.push("crisp material detail, true color, clean specular shape");
  if (sid === "blueprint") bits.push("crisp white linework, readable schematic detail");
  if (sid === "anime" || sid === "manga") {
    bits.push("clean line integrity, stable facial proportions, even cel shading");
  }
  if (sid === "glass") bits.push("jewel glass caustics on nearby surfaces, lead-line thickness consistent");
  if (sid === "sticker" || sid === "pop") bits.push("thick outline integrity, even vinyl sheen");
  if (sid === "rap-album") {
    bits.push(
      "iconic single-subject authority, bold cover-ready contrast, legendary presence, celebration-ready heat"
    );
  }
  if (sid === "fish-lens") {
    bits.push(
      "true fisheye barrel distortion, straight walls curve, horizon bows, immersive wrap, subject readable in the bulge"
    );
  }
  if (sid === "velvet" || sid === "theorem") {
    bits.push("paint drunk into velvet pile, soft stencil edges, no flat digital fabric fake");
  }
  if (sid === "black-velvet") {
    bits.push("deep black pile absorbing midtones, fluorescent pigment punch, carnival velvet sheen");
  }
  if (sid === "pyrography") {
    bits.push("burn depth varies with pressure, wood grain uninterrupted, no ink-printed wood fake");
  }
  if (sid === "reverse-glass" || sid === "tinsel") {
    bits.push("layers read correctly through the glass, foil sparkle only behind translucent paint");
  }
  if (sid === "mezzotint") {
    bits.push("velvety rocked blacks, scraped soft lights, plate-tone atmosphere");
  }
  if (sid === "scrimshaw") {
    bits.push("needle-fine etched line, inked grooves, polished bone ground");
  }
  if (sid === "encaustic") {
    bits.push("fused wax translucency, warm beeswax smell implied by soft edge bloom");
  }
  if (sid === "cyanotype") {
    bits.push("Prussian blue wash only, soft photogram edges, paper fiber visible");
  }
  if (sid === "tintype") {
    bits.push("dark metal plate lacquer, shallow silvered midtones, studio stillness");
  }
  if (sid === "tole") {
    bits.push("japanned tin ground, clean striping, folk scroll discipline");
  }
  if (sid === "cloisonne") {
    bits.push("wire cell walls intact, enamel fill level, kiln gloss without plastic candy");
  }
  if (sid === "micromosaic") {
    bits.push("tesserae readable at arm length, continuous form from tiny tiles");
  }
  if (sid === "marquetry") {
    bits.push("true veneer seams, contrasting grain directions, no painted woodgrain");
  }
  if (sid === "lithophane") {
    bits.push("porcelain thickness modulates light, backlit relief readable as face");
  }
  if (sid === "sgraffito") {
    bits.push("scratched reveal lines, layered slip color, ceramic/plaster tooth");
  }
  if (sid === "verdigris") {
    bits.push("oxidized copper bloom, warm metal under green, aged panel craft");
  }
  if (state.logos) {
    bits.push("logo geometry fully resolved up close, gradient bands clean, metal edge speculars on mark dividers");
  }
  if (state.reimagine) {
    bits.push("figure fully re-lit into the scene, matching bounce on skin and clothes");
  }

  return uniqCsv(...bits);
}

/**
 * When dials fight, pick a primary lane and demote the rest to accents / set dressing.
 */
export function resolveHarmony(p) {
  const items = [
    { role: "style", item: p.s },
    { role: "color", item: p.c },
    { role: "mood", item: p.m },
    { role: "year", item: p.y }
  ].filter((x) => x.item);

  const families = items.map((x) => x.item.family || "clean");
  const clashes = [];
  for (let i = 0; i < families.length; i++) {
    for (let j = i + 1; j < families.length; j++) {
      const a = families[i];
      const b = families[j];
      const bad = (FAMILY_CLASH[a] || []).includes(b) || (FAMILY_CLASH[b] || []).includes(a);
      // hard coded high-conflict pairs
      const idA = items[i].item.id;
      const idB = items[j].item.id;
      const pair = [idA, idB].sort().join("|");
      const HARD = new Set([
        "blueprint|candy",
        "blueprint|saturated",
        "blueprint|mexican",
        "blueprint|toxic",
        "blueprint|nightclub",
        "mono|candy",
        "noir|candy",
        "noir|neon",
        "sepia|neon",
        "sepia|cyberpunk",
        "sepia|candy",
        "sepia|nightclub",
        "inkwash|candy",
        "charcoal|candy",
        "premium|toxic",
        "wholesome|toxic",
        "glass|candy",
        "watercolor|cyberpunk",
        "cyanotype|candy",
        "cyanotype|neon",
        "mezzotint|candy",
        "mezzotint|neon",
        "scrimshaw|candy",
        "tintype|candy",
        "velvet|cyberpunk",
        "theorem|cyberpunk",
        "lithophane|toxic",
      ]);
      if (bad || HARD.has(pair)) {
        clashes.push({ a: items[i], b: items[j], pair });
      }
    }
  }

  if (!clashes.length) return null;

  // Primary priority: style medium wins, then mood, then color, then year
  const priority = { style: 4, mood: 3, color: 2, year: 1 };
  let primary = items[0];
  for (const it of items) {
    if (priority[it.role] > priority[primary.role]) primary = it;
  }
  // Special: blueprint style always primary medium
  if (p.s && p.s.id === "blueprint") primary = items.find((x) => x.role === "style") || primary;

  const accents = items.filter((x) => x !== primary);
  const accentBits = accents.map((x) => {
    const d = dualOf(x.item) || x.item.label;
    if (x.role === "color" && (primary.item.id === "blueprint" || primary.item.family === "mono")) {
      return d + " as tiny ink/prop accents only — keep master tonal";
    }
    if (x.role === "year" || x.role === "mood") {
      if (primary.item.id === "blueprint") {
        return d + " in the figure and room props — figure stays photoreal against blueprint wall";
      }
      return d + " as supporting set dressing";
    }
    if (x.role === "style" && primary.item.family === "chroma") {
      return d + " in materials and props, not full-scene medium";
    }
    if (primary.item.id === "blueprint" && x.role === "style") {
      return d + " as secondary medium accents only";
    }
    return d + " as supporting set dressing";
  });

  let lighting = null;
  if (primary.item.id === "blueprint") {
    lighting = "flat sheet illumination on the blueprint wall; motivated desk/practical fill on the figure";
  } else if (p.c && p.c.id === "candy" && primary.item.id !== "blueprint") {
    lighting = "glossy candy key, sugary specular highlights";
  } else if (p.m && (p.m.id === "filthy-rich" || p.m.id === "hustle" || p.m.id === "legend" || p.m.id === "diamond")) {
    lighting = "monitor glow and gold bounce mixed, readable on skin";
  } else if (p.m && (p.m.id === "celebratory" || p.m.id === "community" || p.m.id === "high-key")) {
    lighting = "bright celebration practicals, warm friendly bounce";
  } else if (p.m && (p.m.id === "old-money" || p.m.id === "effortless" || p.m.id === "campaign")) {
    lighting = "north-window soft key, gentle falloff, campaign-clean";
  }

  return {
    primary: primary.item.id,
    primaryRole: primary.role,
    line: "Primary lane: " + (dualOf(primary.item) || primary.item.label) + ". " + accentBits.join(". ") + ".",
    lighting,
    clashes
  };
}

export function bestBridge(state, p, learnMap) {
  const ids = [state.year, state.style, state.color, state.mood].filter(Boolean);
  if (ids.length < 2) return null;
  let best = null;
  let bestScore = -1;
  const learn = learnMap || {};
  for (const seed of BRIDGE_SEEDS) {
    if (!ids.includes(seed.a) || !ids.includes(seed.b)) continue;
    const k = [seed.a, seed.b].sort().join("|");
    const score = seed.w + (learn[k] || 0) * 2;
    if (score > bestScore) {
      bestScore = score;
      best = seed;
    }
  }
  return best;
}

export function bridgePhrase(bridge) {
  if (!bridge || !bridge.dual) return "";
  return bridge.dual[0] + ", " + bridge.dual[1];
}

export function picksFromState(state) {
  return {
    y: byId(YEARS, state.year),
    s: byId(STYLE_POOL, state.style),
    c: byId(COLOR_POOL, state.color),
    m: byId(MOOD_POOL, state.mood),
    l: byId(LOCATION_POOL, state.location),
    a: byId(ASPECT_POOL, state.aspect)
  };
}

export function assemble(state, opts = {}) {
  const duals = state.duals !== false;
  const layoutId = opts.layoutId || "blocks";
  const p = picksFromState(state);
  const harmony = duals ? resolveHarmony(p) : null;

  let era = dialPhrase(p.y, "cue", duals) || "pick a year";
  let place = dialPhrase(p.l, "line", duals) || "";
  let style = dialPhrase(p.s, "line", duals) || "pick a style";
  let color = dialPhrase(p.c, "line", duals) || "pick a color treatment";
  let mood = dialPhrase(p.m, "line", duals) || "pick a mood";
  // Always keep the numeric ratio in the prompt — gen tools need it more than flavor duals
  let aspect = "";
  if (p.a) {
    const flavor = duals ? (dualOf(p.a) || p.a.line) : (p.a.line || dualOf(p.a));
    aspect = "aspect " + p.a.label + (flavor ? ", " + flavor : "");
  }
  const setting = place ? era + ". Location: " + place : era;

  // If harmony demotes color under mono/blueprint primary, rewrite color line
  if (harmony && p.s && p.s.id === "blueprint" && p.c && ["candy", "saturated", "mexican", "toxic"].includes(p.c.id)) {
    color = dualOf(p.c) + " as tiny prop accents only — master read stays blueprint blue";
  }
  if (harmony && p.s && p.s.family === "mono" && p.c && p.c.family === "chroma") {
    color = dualOf(p.c) + " accents only — keep tonal master";
  }

  const lock = state.reimagine ? LOCK_REIMAGINE : LOCK_PLATE;
  const bridge = duals ? bestBridge(state, p, opts.learnMap) : null;
  const bridgeLine = bridge ? bridgePhrase(bridge) : "";
  const logoPick = state.logos ? pickBestLogo(state, p) : null;
  const logoLine = state.logos ? logoPromptLine(logoPick) : "";
  const cam = cameraDual(p);
  const lit = lightingDual(p, harmony);
  const fin = finishDual(p, state);
  const holidayLine = opts.holidayPhrase || "";
  const avoid = avoidLine(state, p);
  const subjectLine = lock;

  if (layoutId === "paragraph") {
    const positive = [
      subjectLine,
      "Setting: " + setting + ".",
      holidayLine ? "Holiday: " + holidayLine + "." : "",
      aspect ? "Aspect: " + aspect + "." : "",
      cam ? "Camera: " + cam + "." : "",
      lit ? "Lighting: " + lit + "." : "",
      "Style: " + style + ".",
      "Color: " + color + ".",
      "Mood: " + mood + ".",
      harmony ? "Harmony: " + harmony.line : "",
      bridgeLine ? "Dual bridge: " + bridgeLine + "." : "",
      fin ? "Finish: " + fin + "." : "",
      logoLine
    ].filter(Boolean).join(" ");
        return positive + "\n\nAvoid: " + avoid;
      }

      if (layoutId === "short") {
        const positive = [
          state.reimagine
            ? "Reimagine this person in a totally new scene and pose from the attached reference."
            : "Reference plate subject lock.",
          setting + ".",
          holidayLine ? holidayLine + "." : "",
          aspect ? aspect + "." : "",
          cam ? cam + "." : "",
          lit ? lit + "." : "",
          style + ".",
          color + ".",
          mood + ".",
          harmony ? harmony.line : "",
          bridgeLine ? bridgeLine + "." : "",
          fin ? fin + "." : "",
          state.reimagine ? "Keep identity. Clear new stance." : "Keep identity.",
          logoLine
        ].filter(Boolean).join(" ");
        return positive + "\nAvoid: " + avoid;
      }

      if (layoutId === "bullets") {
        const rows = [
          state.reimagine
            ? "- Subject: reimagine this person in a totally new scene and pose from the attached reference"
            : "- Subject: attached reference plate (keep identity)",
          "- Setting: " + setting
        ];
        if (holidayLine) rows.push("- Holiday: " + holidayLine);
        if (aspect) rows.push("- Aspect: " + aspect);
        if (cam) rows.push("- Camera: " + cam);
        if (lit) rows.push("- Lighting: " + lit);
        rows.push("- Style: " + style, "- Color: " + color, "- Mood: " + mood);
        if (harmony) rows.push("- Harmony: " + harmony.line);
        if (bridgeLine) rows.push("- Dual bridge: " + bridgeLine);
        if (fin) rows.push("- Finish: " + fin);
        if (logoLine) rows.push("- Logo: " + logoLine);
        if (state.reimagine) {
          rows.push("- Craft: redraw figure into scene, match light and paint, clear new stance and action");
        }
        rows.push("- Avoid: " + avoid);
        return rows.join("\n");
      }

      const blocks = ["SUBJECT\n" + subjectLine, "SETTING\n" + setting];
      if (holidayLine) blocks.push("HOLIDAY\n" + holidayLine);
      if (aspect) blocks.push("ASPECT\n" + aspect);
      if (cam) blocks.push("CAMERA\n" + cam);
      if (lit) blocks.push("LIGHTING\n" + lit);
      blocks.push("STYLE\n" + style, "COLOR\n" + color, "MOOD\n" + mood);
      if (harmony) blocks.push("HARMONY\n" + harmony.line);
      if (bridgeLine) blocks.push("DUAL BRIDGE\n" + bridgeLine);
      if (fin) blocks.push("FINISH\n" + fin);
      if (logoLine) blocks.push("LOGO\n" + logoLine);
      blocks.push("AVOID\n" + avoid);
      return blocks.join("\n\n");
    }

/** Lint assembled prompt — returns list of issue strings. */
export function lintPrompt(text, meta = {}) {
  const issues = [];
  const lower = text.toLowerCase();
  const BAN = [
    "named light direction",
    "soft-or-hard",
    "intentional framing",
    "fresh pose, camera, and composition",
    "pick a year",
    "pick a style",
    "pick a color",
    "pick a mood"
  ];
  for (const b of BAN) {
    if (lower.includes(b)) issues.push("banned phrase: " + b);
  }
  if (/\.(webp|png|jpe?g|svg)\b/i.test(text) && /LOGO|prefer the/i.test(text)) {
    if (/\b[\w-]+\.(webp|png|jpe?g|svg)\b/i.test(text)) {
      issues.push("logo filename leaked into prompt");
    }
  }
  if (meta.logos && !/do not simplify|don't simplify/i.test(text)) {
    issues.push("logos on but missing do-not-simplify lock");
  }
  if (meta.logos && !/ground truth|attached logo/i.test(text)) {
    issues.push("logos on but missing attached-ground-truth lock");
  }
  // Mood section shouldn't be pure camera language when labeled MOOD
  const moodBlock = text.match(/MOOD\n([^\n]+)/);
  if (moodBlock && CAMERA_WORDS.test(moodBlock[1]) && !/energy|presence|chaos|wealth|clutter/i.test(moodBlock[1])) {
    issues.push("mood reads as camera: " + moodBlock[1]);
  }
  // Dual mashed words: two dual halves without comma in SETTING/STYLE/COLOR/MOOD single lines
  for (const key of ["SETTING", "STYLE", "COLOR", "MOOD"]) {
    const m = text.match(new RegExp(key + "\\n([^\\n]+)"));
    if (!m) continue;
    const line = m[1];
    // detect "word word word word" with no comma when duals expected
    if (meta.duals && !line.includes(",") && !line.includes("—") && !line.includes(" as ") && line.split(/\s+/).length >= 4) {
      // allow cue lines with commas missing only if short dual was joined wrong: "desk clutter RGB spill"
      if (/^[a-z0-9][a-z0-9\- ]+[a-z0-9]$/i.test(line) && !/\b(and|with|on|in|of|the)\b/i.test(line)) {
        issues.push(key + " dual missing comma: " + line);
      }
    }
  }
  // Avoid must exist and positives before avoid shouldn't say "no watermark" as instruction soup in SUBJECT
  if (!/Avoid:/i.test(text) && !/AVOID\n/i.test(text)) issues.push("missing Avoid block");
  const positiveOnly = text.split(/Avoid:|AVOID\n/i)[0] || "";
  if (/No watermark|no cutout|no collage|no extra limbs|extra fingers|plastic skin/i.test(positiveOnly)) {
    issues.push("negatives leaked into positive stack");
  }
  if (/8k|uhd|4k\b|masterpiece|best quality|trending on artstation|ultra detailed|octane render|unreal engine/i.test(positiveOnly)) {
    issues.push("vanity quality spam in positive stack");
  }
  if (meta.hd && !/natural skin texture|visible pores/i.test(text)) {
    issues.push("hd on but missing skin finish cues");
  }
  if (meta.hd && !/coherent hands|five-finger|knuckles/i.test(text)) {
    issues.push("hd on but missing hand finish cues");
  }
  if (meta.hd && !/contact shadows|occlusion|speculars only/i.test(text)) {
    issues.push("hd on but missing light-response finish cues");
  }
  if (!/extra fingers|fused fingers|malformed hands/i.test(text)) {
    issues.push("missing hands avoid pack");
  }
  if (!/plastic skin|waxy skin|oversmooth/i.test(text)) {
    issues.push("missing render avoid pack");
  }
  if (meta.hd && !/low-res mush|soft focus on subject|crushed shadow/i.test(text)) {
    issues.push("hd on but missing HD avoid intensifier");
  }
  // Lighting must not be empty when blocks form
  if (/^LIGHTING\n\s*$/m.test(text)) issues.push("empty LIGHTING");
  if (/^CAMERA\n\s*$/m.test(text)) issues.push("empty CAMERA");
  // Dual halves should be comma-separated (engine dualOf)
  for (const key of ["SETTING", "STYLE", "COLOR", "MOOD"]) {
    const m = text.match(new RegExp(key + "\\n([^\\n]+)"));
    if (!m || !meta.duals) continue;
    const line = m[1];
    if (line.includes(" as ") || line.includes("—") || line.includes(",")) continue;
    const parts = line.trim().split(/\s+/);
    if (parts.length === 2 || parts.length === 3 || parts.length === 4) {
      // "desk clutter RGB spill" style mash without comma
      if (parts.length >= 3) issues.push(key + " dual missing comma: " + line);
    }
  }
  return issues;
}

export function randomState(rng = Math.random) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const lost = STYLE_POOL.filter((s) => s.family === "lost");
  // ~38% lost/outlandish mediums so the corpus escapes default AI styles
  const style = lost.length && rng() < 0.38 ? pick(lost).id : pick(STYLE_POOL).id;
  return {
    year: pick(YEARS).id,
    style,
    color: pick(COLOR_POOL).id,
    mood: pick(MOOD_POOL).id,
    location: rng() > 0.25 ? pick(LOCATION_POOL).id : null,
    aspect: pick(ASPECT_POOL).id,
    reimagine: rng() > 0.3,
    logos: rng() > 0.4,
    duals: true,
    hd: rng() > 0.45,
    layout: Math.floor(rng() * 4)
  };
}

export const LAYOUT_IDS = ["blocks", "paragraph", "short", "bullets"];
