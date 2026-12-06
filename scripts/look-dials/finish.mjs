import { uniqCsv } from "./util.mjs";

export const FINISH_SKIN =
  "natural skin texture, visible pores, subtle skin-tone variation, fine peach fuzz at edges, matte skin where light is soft";

export const FINISH_HANDS =
  "coherent hands and fingers, correct five-finger count, believable knuckles and nail beds, hands catch the same key light as the face";

export const FINISH_LIGHT =
  "believable contact shadows under feet and props, soft occlusion in folds, speculars only on truly shiny materials, light direction consistent across skin metal and fabric";

export const FINISH_FOCUS =
  "sharp subject focus on eyes and near hand, controlled background separation, clean edge integrity without halos";

export const FINISH_HD = uniqCsv(FINISH_SKIN, FINISH_HANDS, FINISH_LIGHT, FINISH_FOCUS);

export const LOCK_PLATE =
  "Use the attached reference plate as the subject. Keep identity and proportions. Clean, readable scene detail.";

export const LOCK_REIMAGINE =
  "Reimagine this person in a totally new scene and pose from the attached reference. Identity only — redraw the whole figure into the scene with matching light and paint on skin and clothes. Give him a clear new stance and action (not the reference pose).";

