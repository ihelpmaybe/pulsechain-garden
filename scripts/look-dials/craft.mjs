/**
 * Craft boosters mined from Groyper Garden winners (+ Pulse-adapted MJ posts).
 * Concrete lens / film / process / compose / realism — not adjective soup.
 * No MJ flag spam (--ar/--stylize); aspect stays on the Aspect dial.
 * No political / frog-meme residue — brand typography uses Pulse/HEX only.
 */
import { pickOne, randomFloat, trueRandom } from "./rng.mjs";

/** Lens / camera body language that punches above vague "cinematic". */
export const CRAFT_LENS = [
  { id: "anamorphic35", label: "35mm anamorphic", dual: ["35mm anamorphic", "soft halation"], line: "35mm anamorphic film still, soft halation on highlights, subtle lens dirt", family: "photo", weight: 10 },
  { id: "105f8", label: "105mm f/8 campaign", dual: ["105mm portrait", "f/8 clinical"], line: "105mm, f/8, clinical sharpness, fashion-magazine crop", family: "photo", weight: 9 },
  { id: "100macro", label: "100mm macro", dual: ["100mm macro", "f/11 razor"], line: "100mm macro, f/11, razor focus, studio still-life clarity", family: "photo", weight: 8 },
  { id: "hasselblad", label: "Hasselblad MF", dual: ["Hasselblad medium-format", "high microcontrast"], line: "Hasselblad medium-format look, high microcontrast, architectural honesty", family: "photo", weight: 8 },
  { id: "leica-m6", label: "Leica M6", dual: ["Leica M6 still", "quiet rangefinder"], line: "shot with a Leica M6, quiet rangefinder still, period optical character", family: "photo", weight: 7 },
  { id: "iphone4", label: "iPhone 4 candid", dual: ["iPhone 4 candid", "small-sensor real"], line: "should look real, as if shot on iPhone 4, small-sensor honesty, imperfect autofocus", family: "photo", weight: 8 },
  { id: "pointshoot03", label: "2003 point-and-shoot", dual: ["2003 point-and-shoot flash", "harsh on-camera"], line: "2003 point-and-shoot flash photograph, harsh direct on-camera flash, disposable-camera color cast", family: "retro", weight: 10 },
  { id: "wide-dutch", label: "Wide Dutch tilt", dual: ["low wide Dutch", "15–20° tilt"], line: "low-angle Dutch tilt near the floor, lens tilted roughly 15–20 degrees, slight wide-angle vertical stretch", family: "photo", weight: 7 },
  { id: "pov-fisheye", label: "POV fisheye", dual: ["side-of-head POV", "slight fisheye"], line: "shot from the side of the head, hands large in frame, slight fisheye to mimic POV", family: "photo", weight: 6 },
  { id: "afar-car", label: "From-afar street", dual: ["shot from afar", "from a car"], line: "photographed 80–100 feet away from the side of the street, slight angle, subjects unaware of the shot", family: "photo", weight: 7 },
  { id: "zero-front", label: "Dead-on front", dual: ["dead-on front", "zero-degree center"], line: "photographed dead-on from the front, perfectly centered and symmetrical, zero-degree angle", family: "photo", weight: 7 },
  { id: "concert-stage", label: "Concert stage cam", dual: ["concert photography", "stage haze"], line: "concert photography, shallow depth of field, stage haze, high ISO grain", family: "chroma", weight: 7 }
];

/** Film stock / scan / print process cues. */
export const CRAFT_FILM = [
  { id: "portra-grain", label: "Kodak Portra grain", dual: ["Kodak Portra grain", "soft film"], line: "Kodak Portra film grain, soft midtone skin response, gentle analog lift", family: "photo", weight: 10 },
  { id: "iso800", label: "ISO 800 pushed", dual: ["ISO 800 pushed", "heavy grain"], line: "ISO 800 pushed film grain, visible grain heavier in the shadows", family: "photo", weight: 9 },
  { id: "35mm-1984", label: "1984 35mm scan", dual: ["1984 35mm print scan", "halation"], line: "film still scanned from a 1984 35mm print, soft highlight halation, analog scan texture", family: "retro", weight: 10 },
  { id: "anamorphic85", label: "1985 anamorphic regrade", dual: ["1985 anamorphic frame", "gobo blinds"], line: "1985 anamorphic film frame, gobo shadows from window blinds raking diagonally, chromatic aberration at edges", family: "retro", weight: 9 },
  { id: "vhs-crt", label: "VHS + CRT bloom", dual: ["VHS tracking", "CRT bloom"], line: "VHS tracking lines, soft CRT bloom, slight scanline softness", family: "retro", weight: 8 },
  { id: "print-scan", label: "Print-scan dust", dual: ["print-scan texture", "dust grain"], line: "print-scan texture, dust and grain, slight paper tooth in the blacks", family: "mono", weight: 8 },
  { id: "newsprint", label: "1970s newsprint", dual: ["1970s newsprint", "CMYK misregister"], line: "1970s newsprint texture, CMYK halftone, slight misregistration", family: "graphic", weight: 9 },
  { id: "riso-grain", label: "Risograph grain", dual: ["risograph grain", "ink tooth"], line: "risograph grain, limited ink bite, paper fiber visible", family: "graphic", weight: 8 },
  { id: "cracked-varnish", label: "Cracked varnish", dual: ["cracked canvas", "varnish bloom"], line: "cracked canvas, varnish bloom, museum-gallery paint depth", family: "paint", weight: 9 },
  { id: "washi", label: "Washi woodgrain", dual: ["washi texture", "woodblock grain"], line: "handmade washi texture, visible woodgrain, limited-period pigment", family: "graphic", weight: 8 },
  { id: "cobalt-mono", label: "Cobalt mono still", dual: ["deep cobalt mono", "crushed black"], line: "single deep cobalt-blue monochrome, no warm tones, shadows crushed to true black, sparse midtones", family: "mono", weight: 9 },
  { id: "teal-magenta", label: "Teal-magenta split", dual: ["teal magenta grade", "wet asphalt"], line: "teal and magenta grade, wet asphalt reflections, deep crushed blacks", family: "chroma", weight: 9 }
];

/** Medium / process authenticity (what sells the craft as real). */
export const CRAFT_PROCESS = [
  { id: "impasto", label: "Thick impasto", dual: ["thick impasto", "brush ridges"], line: "thick impasto brushwork, paint ridges catch raking light", family: "paint", weight: 9 },
  { id: "letter-window", label: "Letter-as-window", dual: ["letters fill frame", "scene inside glyphs"], line: "huge letters fill the frame edge to edge, black outside the letterforms, the scene lives only inside the glyphs", family: "graphic", weight: 10 },
  { id: "one-accent", label: "One accent color", dual: ["one accent color", "desaturate rest"], line: "one accent color only, desaturate the rest, strict palette discipline", family: "clean", weight: 8 },
  { id: "softbox-chrome", label: "Softbox chrome", dual: ["softbox reflections", "matte pedestal"], line: "softbox reflections on chrome, matte pedestal, commercial still-life control", family: "photo", weight: 8 },
  { id: "wet-concrete", label: "Wet concrete rim", dual: ["wet concrete", "cold rim light"], line: "wet concrete, cold rim light, overcast sky, monumental scale with tiny figures at the base", family: "photo", weight: 8 },
  { id: "focus-stack", label: "Focus-stack macro", dual: ["focus stacking look", "black void"], line: "focus-stacking look, black void background, microscopic jewelry clarity", family: "photo", weight: 7 },
  { id: "studio-reflect", label: "Glass reflections", dual: ["studio lights in glass", "paint specular"], line: "studio lights and background reflect softly and realistically in glass and paint", family: "photo", weight: 8 },
  { id: "hex-seal", label: "Hex seal motif", dual: ["hexagonal seal", "quiet brand wink"], line: "quiet hexagonal seal or lattice motif in the set — Pulse/HEX wink without readable fake logos", family: "chroma", weight: 7 },
  { id: "ben-day", label: "Ben-Day speed", dual: ["Ben-Day dots", "teal speed lines"], line: "Ben-Day dots, bold ink, teal speed lines, dynamic foreshortening", family: "graphic", weight: 8 },
  { id: "woodblock-flat", label: "Woodblock flat", dual: ["flat perspective", "period pigment"], line: "traditional flat perspective, period pigment limited palette, woodblock craft honesty", family: "graphic", weight: 8 }
];

/** Composition specificity (Groyper winners always nail where things sit). */
export const CRAFT_COMPOSE = [
  { id: "off-center", label: "Off-center anamorphic", dual: ["wide anamorphic", "subject off-center"], line: "wide anamorphic framing, subject off-center, dark foreground shapes framing the edges", family: "photo", weight: 9 },
  { id: "imperfect", label: "Imperfect framing", dual: ["imperfect framing", "candid crop"], line: "imperfect framing on purpose, candid documentary crop, not a perfect studio center", family: "photo", weight: 9 },
  { id: "upper-third", label: "Desk / edge cut", dual: ["edge cuts upper third", "breach the line"], line: "a hard edge cuts across the upper third of the frame; the action just breaches that line", family: "photo", weight: 7 },
  { id: "centered-poster", label: "Clean centered poster", dual: ["clean centered", "poster lock"], line: "clean centered composition, poster-lock read, generous control of negative space", family: "graphic", weight: 8 },
  { id: "silhouette-rim", label: "Thin rim silhouette", dual: ["almost silhouette", "thin rim light"], line: "almost entirely silhouetted, only a thin rim of light traces face, hair, and shoulders", family: "mono", weight: 9 },
  { id: "void-backdrop", label: "Deep void backdrop", dual: ["deep void backdrop", "sculptural subject"], line: "deep void backdrop, sculptural subject, razor catchlights", family: "photo", weight: 8 },
  { id: "tiny-scale", label: "Tiny figures scale", dual: ["tiny figures at base", "monument scale"], line: "human-scale tiny figures at the base sell the monument size", family: "photo", weight: 8 },
  { id: "shallow-fg", label: "Shallow FG priority", dual: ["foreground sharp", "background soft"], line: "shallow depth of field — foreground action sharp, background figure slightly softer", family: "photo", weight: 8 },
  { id: "grid-ocean", label: "Neon grid ocean", dual: ["neon grid ocean", "chrome sun"], line: "chrome hexagonal sun over a neon grid ocean, synthwave album-cover lock", family: "chroma", weight: 7 },
  { id: "unaware-thirds", label: "Unaware thirds", dual: ["rule of thirds candid", "neither aware"], line: "rule-of-thirds candid, neither subject looking at camera, documentary distance", family: "photo", weight: 7 }
];

/** Anti-slop realism locks (what Groyper style-transfers insist on). */
export const CRAFT_REALISM = [
  { id: "no-hdr", label: "No HDR lift", dual: ["no HDR", "no lifted shadows"], line: "not a bright digital photo: no HDR, no lifted shadows, no mixed lighting soup", family: "photo", weight: 10 },
  { id: "crushed-blacks", label: "Crushed blacks", dual: ["crushed blacks", "sparse midtones"], line: "crushed blacks, sparse midtones, highlight bloom only where earned", family: "photo", weight: 9 },
  { id: "identity-lock", label: "Identity lock", dual: ["exact facial likeness", "hair locked"], line: "facial identity and hair must remain exactly as shown — photoreal likeness lock", family: "photo", weight: 10 },
  { id: "overexpose-flash", label: "Flash overexpose", dual: ["flash overexposes face", "bg falls black"], line: "flash overexposing the face while everything twenty feet back falls toward black", family: "retro", weight: 8 },
  { id: "high-detail-real", label: "High detail real", dual: ["high attention to detail", "looks real"], line: "high attention to detail, should look real, grounded physical plausibility", family: "photo", weight: 7 },
  { id: "no-readable-logos", label: "No fake logos", dual: ["no readable logos", "no invented text"], line: "no readable brand logos, no invented tickers or gibberish text", family: "clean", weight: 9 },
  { id: "materials-true", label: "True materials", dual: ["true material response", "earned speculars"], line: "true material response — speculars only on shiny surfaces, fabric and skin stay matte where soft", family: "photo", weight: 8 },
  { id: "period-no-modern", label: "No modern text", dual: ["no modern text", "period craft"], line: "no modern text, no contemporary UI chrome unless the era dial asks for it", family: "period", weight: 7 }
];

const BANKS = [
  { key: "lens", pool: CRAFT_LENS },
  { key: "film", pool: CRAFT_FILM },
  { key: "process", pool: CRAFT_PROCESS },
  { key: "compose", pool: CRAFT_COMPOSE },
  { key: "realism", pool: CRAFT_REALISM }
];

function scoreItem(item, p) {
  let score = item.weight || 5;
  const fams = [p.s && p.s.family, p.c && p.c.family, p.m && p.m.family, p.y && p.y.family].filter(Boolean);
  if (item.family && fams.includes(item.family)) score += 6;
  const sid = p.s && p.s.id;
  const mid = p.m && p.m.id;
  const cid = p.c && p.c.id;
  const yid = p.y && p.y.id;
  if (item.id === "anamorphic35" && (sid === "cinema" || sid === "anamorphic-epic" || cid === "teal-orange")) score += 14;
  if (item.id === "105f8" && (sid === "editorial" || mid === "campaign" || mid === "glamorous")) score += 12;
  if (item.id === "pointshoot03" && (sid === "polaroid" || sid === "street" || yid === "2001" || yid === "2007")) score += 14;
  if (item.id === "iphone4" && (sid === "street" || mid === "documentary")) score += 10;
  if (item.id === "letter-window" && (sid === "swiss-poster" || sid === "constructivist" || sid === "sticker")) score += 14;
  if (item.id === "cracked-varnish" && (sid === "oil" || sid === "baroque" || sid === "romanticism" || sid === "impressionist")) score += 14;
  if (item.id === "newsprint" && (sid === "comic" || sid === "pop" || sid === "riso")) score += 12;
  if (item.id === "washi" && (sid === "ukiyo" || sid === "sumi" || yid === "edo")) score += 14;
  if (item.id === "cobalt-mono" && (sid === "noir" || cid === "mono" || cid === "obsidian" || cid === "indigo-night")) score += 12;
  if (item.id === "identity-lock") score += 4; // plates / reimagine
  if (item.id === "no-hdr" && (sid === "cinema" || sid === "editorial" || sid === "noir" || sid === "anamorphic-epic")) score += 10;
  if (item.id === "hex-seal" && (cid === "hex-pink" || cid === "gold")) score += 8;
  if (item.id === "vhs-crt" && (sid === "vhs" || yid === "1984" || yid === "1987" || yid === "memphis")) score += 12;
  if (item.id === "portra-grain" && (cid === "portra" || sid === "editorial" || sid === "polaroid")) score += 10;
  if (item.id === "35mm-1984" && (yid === "1984" || yid === "1987" || sid === "cinema")) score += 12;
  if (item.id === "anamorphic85" && (yid === "1984" || yid === "1987" || cid === "teal-orange")) score += 12;
  if (item.id === "teal-magenta" && (cid === "teal-orange" || cid === "cyberpunk" || cid === "neon")) score += 10;
  if (item.id === "zero-front" && (sid === "product" || mid === "iconic")) score += 8;
  if (item.id === "void-backdrop" && (sid === "product" || sid === "editorial" || mid === "premium")) score += 8;
  if (item.id === "100macro" && (sid === "macro" || sid === "product")) score += 12;
  if (item.id === "impasto" && (sid === "oil" || sid === "baroque" || sid === "acrylic")) score += 10;
  if (item.family === "retro" && (p.y && (p.y.family === "retro" || p.y.family === "club"))) score += 4;
  if (item.family === "lost" && p.s && p.s.family === "lost") score += 4;
  // soft demote mismatches
  if (item.id === "letter-window" && (sid === "editorial" || sid === "street" || sid === "noir" || sid === "cinema")) score -= 12;
  if (item.id === "pointshoot03" && (sid === "oil" || sid === "baroque" || (p.s && p.s.family === "lost"))) score -= 14;
  if (item.id === "grid-ocean" && (sid === "watercolor" || sid === "ukiyo" || mid === "old-money")) score -= 10;
  if (item.id === "overexpose-flash" && (mid === "luxury" || mid === "old-money" || mid === "serene")) score -= 10;
  if (item.id === "100macro" && sid !== "macro" && sid !== "product") score -= 16;
  if (item.id === "cracked-varnish" && p.s && p.s.family !== "paint" && p.s.family !== "lost") score -= 12;
  if (item.id === "impasto" && p.s && p.s.family !== "paint") score -= 10;
  if (item.id === "newsprint" && p.s && p.s.family !== "graphic" && p.s.family !== "chroma") score -= 8;
  if (item.id === "washi" && sid !== "ukiyo" && sid !== "sumi" && yid !== "edo" && yid !== "heian") score -= 8;
  // Cinema / campaign want anamorphic + film grade, not candid phone / flash cheese
  if ((sid === "cinema" || sid === "anamorphic-epic") && ["iphone4", "pointshoot03", "afar-car", "pov-fisheye", "overexpose-flash"].includes(item.id)) {
    score -= 14;
  }
  if ((mid === "campaign" || mid === "luxury" || mid === "glamorous") && ["overexpose-flash", "pointshoot03", "iphone4"].includes(item.id)) {
    score -= 12;
  }
  if ((sid === "cinema" || sid === "anamorphic-epic") && ["anamorphic35", "35mm-1984", "anamorphic85", "no-hdr", "crushed-blacks", "off-center", "teal-magenta"].includes(item.id)) {
    score += 6;
  }
  return score;
}

function weightedPick(pool, p, rng, used) {
  let scored = pool
    .filter((item) => !used.has(item.id))
    .map((item) => ({ item, score: scoreItem(item, p) }))
    .filter((row) => row.score > 0);
  // If demotes wiped the bank, fall back to raw weights (still skip used)
  if (!scored.length) {
    scored = pool
      .filter((item) => !used.has(item.id))
      .map((item) => ({ item, score: item.weight || 5 }));
  }
  if (!scored.length) return null;
  const total = scored.reduce((a, x) => a + x.score, 0);
  let r = randomFloat(rng) * total;
  for (const row of scored) {
    r -= row.score;
    if (r <= 0) return row.item;
  }
  return scored[scored.length - 1].item;
}

/**
 * Pick 2–4 craft lines matched to current dials.
 * Returns { picks, line, dualLine } or null when craft is off / empty.
 */
export function pickCraft(p, rng = trueRandom, opts = {}) {
  const count = Math.max(2, Math.min(4, opts.count || (randomFloat(rng) < 0.45 ? 3 : 2)));
  const used = new Set();
  const picks = [];
  // Always try realism + one matched bank first
  const order = opts.preferKeys || ["realism", "lens", "film", "compose", "process"];
  for (const key of order) {
    if (picks.length >= count) break;
    const bank = BANKS.find((b) => b.key === key);
    if (!bank) continue;
    const hit = weightedPick(bank.pool, p, rng, used);
    if (hit) {
      used.add(hit.id);
      picks.push({ key, ...hit });
    }
  }
  // Fill from any bank if short
  while (picks.length < count) {
    const bank = pickOne(BANKS, rng);
    const hit = weightedPick(bank.pool, p, rng, used);
    if (!hit) break;
    used.add(hit.id);
    picks.push({ key: bank.key, ...hit });
  }
  if (!picks.length) return null;
  const duals = picks.map((x) => (x.dual && x.dual.length >= 2 ? x.dual[0] + ", " + x.dual[1] : x.label));
  const lines = picks.map((x) => x.line);
  return {
    picks,
    line: lines.join(". ") + ".",
    dualLine: duals.join(" · "),
    summary: duals.slice(0, 2).join(", ")
  };
}

export function craftPhrase(craft, duals) {
  if (!craft) return "";
  return duals ? craft.dualLine || craft.summary : craft.line;
}
