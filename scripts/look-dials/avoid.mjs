/** Negative / avoid packs for look-dials. */
import { uniqCsv } from "./util.mjs";

/**
 * NEGATIVE PROMPT THESAURUS
 * Concrete defects only (OpenArt / SDXL / MJ --no practice).
 * Skip SD1.5 junk: ugly, bad, worst quality, low quality — they burn budget.
 * Flux often ignores negatives → positive finish packs carry the fix.
 */

/** Identity / collage / plate fails. */
export const AVOID_BASE =
  "cutout paste, collage silhouette, split-screen collage, copied plate pose, pasted-on figure, flat sticker subject, floating subject with no contact shadow";

/** Text / marks / UI spam in frame. */
export const AVOID_TEXT =
  "watermark, signature, caption, stray letters, unreadable gibberish text, random UI chrome, frame border overlay, subtitles";

/** Brand / logo geometry fails (always on; logos toggle adds more). */
export const AVOID_LOGO_BASE =
  "flat logo overlay, simplified logo, plain hexagon substitute, wrong brand mark, logo as floating sticker, illegible brand lettering, inventing a nested HEX when the attach is a shield-X, inventing a shield-X when the attach is a nested HEX";

/** Hands / limbs — highest-frequency anatomy fails. */
export const AVOID_HANDS =
  "deformed hands, bad hands, extra fingers, six fingers, fused fingers, webbed fingers, missing fingers, stubby fingers, mangled hands, broken wrists, twisted wrists, extra thumbs, duplicate limbs, extra arms, extra legs, floating limbs, disconnected limbs, mutated hands";

/** Face / body anatomy. */
export const AVOID_ANATOMY =
  "bad anatomy, asymmetrical eyes, crossed eyes, melted face, warped jaw, duplicate teeth, brace-like teeth mush, long neck stretch, broken elbows, broken knees, impossible joints, mutated anatomy, melted jewelry, warped silhouette";

/** Eyes / face “AI look” (portrait drift). */
export const AVOID_FACE =
  "doll eyes, glassy eyes, glowing eyes, dead mannequin stare, uncanny valley face, mirror-symmetry face glue, identical twin clone skin";

/** Skin / beauty-filter sludge. */
export const AVOID_SKIN =
  "plastic skin, waxy skin, rubber skin, porcelain skin, oversmooth face, poreless doll skin, doll-like skin, airbrushed, beauty filter, glossy beauty-filter retouching, over-smoothed skin";

/** Render / grade / compression fails. */
export const AVOID_RENDER =
  "muddy midtone detail, smeared fabric weave, jpeg artifacts, compression blocks, oversharpened, oversharpen halos, chromatic fringe on skin, HDR, oversaturated glow, HDR glow clowning, banding in gradients";

/** Cheese / sludge grades that chase people off. */
export const AVOID_CHEESE =
  "stock-photo cheese grin, stock-photo smile, fake lifestyle cliché, teal-and-orange Instagram grade, beauty-filter influencer look";

/** HD intensifier — optics / exposure / focus fails. */
export const AVOID_HD =
  "blurry, soft focus on subject face, missed focus on hands, low-res mush, crushed shadow detail, clipped white skin, overexposed forehead, fake swirl bokeh, gaussian blur on edges, noisy color blotches";

/** Photo-family extras. */
export const AVOID_PHOTO =
  "cartoon, 3d render, illustration drift, fake fisheye with straight edges, mild wide-angle pretending to be fisheye, passport-photo flat front light";

/** Paint-family extras. */
export const AVOID_PAINT =
  "plastic 3D render look, flat digital brush smear, muddy brown soup, overblended edges, photo texture on paint, fake fabric print pretending to be velvet pile, inkjet woodgrain, CGI enamel candy plastic";

/** Graphic / anime extras. */
export const AVOID_GRAPHIC =
  "wonky eye sparkles, uneven line weight collapse, face morph between frames, random screentone noise, realistic skin pores on cel art";

/** Logo pack extras when logos toggle is on. */
export const AVOID_LOGO_HD =
  "simplified nested hex, missing logo gradient, wrong pulse-line shape, swapped brand colors, melted logo edges, wrong logo proportions, mismatched brand geometry vs the attached file";

/** Lean core — short --no / negative field when the gen tool wants less. */
export const AVOID_LEAN = uniqCsv(
  "deformed hands, extra fingers, fused fingers, extra limbs, plastic skin, airbrushed, watermark, text, blurry"
);

/**
 * Full Avoid line for the dials mockup / OpenArt-style negative box.
 * @param {{ hd?: boolean, logos?: boolean, lean?: boolean }} state
 * @param {{ s?: { family?: string, id?: string } } | null} p
 */
export function avoidLine(state = {}, p = null) {
  if (state.lean) return AVOID_LEAN;
  const parts = [
    AVOID_BASE,
    AVOID_TEXT,
    AVOID_LOGO_BASE,
    AVOID_HANDS,
    AVOID_ANATOMY,
    AVOID_FACE,
    AVOID_SKIN,
    AVOID_RENDER,
    AVOID_CHEESE
  ];
  if (state.hd) parts.push(AVOID_HD);
  const fam = p && p.s && p.s.family;
  if (fam === "photo" || fam === "retro") parts.push(AVOID_PHOTO);
  if (fam === "paint" || fam === "period" || fam === "lost") parts.push(AVOID_PAINT);
  if (fam === "graphic" || fam === "chroma" || fam === "3d") parts.push(AVOID_GRAPHIC);
  if (state.logos) parts.push(AVOID_LOGO_HD);
  // Holiday mode — injected by look-dials-holiday-engine (string or prebuilt)
  if (state.holidayMode && state.holidayAvoid) parts.push(state.holidayAvoid);
  return uniqCsv(...parts);
}

/** @deprecated use avoidLine(state, p) */
export const AVOID = avoidLine();

/**
 * Positive finish packs — specific realism cues only.
 * Banned vanity: 8k, uhd, masterpiece, best quality, trending on artstation.
 */
