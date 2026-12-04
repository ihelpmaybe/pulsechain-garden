/** Holiday pack for look-dials — wraps main assemble; no second prompt OS. */
import {
  assemble as assembleBase,
  byId,
  dualOf,
  ASPECT_POOL,
  STYLE_POOL,
  COLOR_POOL,
  MOOD_POOL,
  LOCATION_POOL,
  YEARS,
  LOGO_CUES,
  randomState as randomStateBase
} from "./look-dials-engine.mjs";

/** Plastic / horror / mean holiday fails — keep positives aspirational. */
export const AVOID_HOLIDAY_CHEESE =
  "plastic Santa spam, cheap party-store decor, horror-forward holiday gore, scary clown costume, mean prank cruelty, depressing empty holiday table, funeral-holiday framing, cursed ornament closeups";

/**
 * Holidays — season/culture cues for SETTING + accents.
 * `example` = chip caption (real-world read).
 */
export const HOLIDAY_POOL = [
  { id: "christmas", label: "Christmas", dual: ["evergreen glow", "warm hearth"], line: "Christmas celebration, evergreen and warm hearth glow, gift-wrap sparkle without plastic clutter", example: "Tree · hearth · gifts", family: "winter", colorBias: "warm gold and evergreen", lightBias: "warm practicals and soft window snow-light" },
  { id: "nye", label: "New Year's Eve", dual: ["countdown glitter", "champagne night"], line: "New Year's Eve celebration, countdown glitter, champagne-night sparkle, midnight city energy", example: "Countdown · champagne · midnight", family: "winter", colorBias: "black, gold, silver glitter", lightBias: "city night sparkle and flash pops" },
  { id: "new-year-day", label: "New Year's Day", dual: ["fresh calendar light", "quiet resolve"], line: "New Year's Day, fresh calendar light, quiet resolve and clean morning celebration", example: "Fresh start · morning calm", family: "winter", colorBias: "clean whites and soft gold", lightBias: "clear morning window light" },
  { id: "valentine", label: "Valentine's Day", dual: ["rose warmth", "romantic sparkle"], line: "Valentine's Day, rose warmth and romantic sparkle, intimate celebration without cheese grin", example: "Roses · date night", family: "spring", colorBias: "rose and soft crimson", lightBias: "candle and soft pink bounce" },
  { id: "st-patrick", label: "St. Patrick's", dual: ["emerald festivity", "parade green"], line: "St. Patrick's Day, emerald festivity and parade green, joyful Celtic celebration", example: "Parade · emerald · pub cheer", family: "spring", colorBias: "emerald and gold", lightBias: "daylight parade and warm pub practicals" },
  { id: "easter", label: "Easter", dual: ["spring pastel", "dawn bloom"], line: "Easter celebration, spring pastel and dawn bloom, soft garden gathering energy", example: "Pastels · spring garden", family: "spring", colorBias: "pastels and fresh green", lightBias: "soft dawn garden light" },
  { id: "passover", label: "Passover", dual: ["seder table glow", "family gathering"], line: "Passover seder, candlelit table glow, family gathering warmth and heritage polish", example: "Seder table · family", family: "faith", colorBias: "warm linen and candle gold", lightBias: "candle and soft room practicals" },
  { id: "ramadan", label: "Ramadan nights", dual: ["lantern evenings", "iftar warmth"], line: "Ramadan evenings, lantern glow and iftar table warmth, serene night celebration", example: "Lanterns · iftar table", family: "faith", colorBias: "deep blue night and lantern gold", lightBias: "lantern practicals and soft night" },
  { id: "eid-fitr", label: "Eid al-Fitr", dual: ["Eid joy dress", "feast daylight"], line: "Eid al-Fitr celebration, festive dress and feast daylight, community joy", example: "Feast · new clothes · joy", family: "faith", colorBias: "bright festivity and gold accents", lightBias: "bright daylight feast" },
  { id: "eid-adha", label: "Eid al-Adha", dual: ["Eid gathering", "generous feast"], line: "Eid al-Adha celebration, generous feast and family gathering, dignified joy", example: "Family feast · gathering", family: "faith", colorBias: "warm feast tones", lightBias: "daylight gathering" },
  { id: "hanukkah", label: "Hanukkah", dual: ["menorah glow", "blue-silver night"], line: "Hanukkah celebration, menorah glow and blue-silver night warmth, family light", example: "Menorah · blue-silver", family: "winter", colorBias: "deep blue and silver-gold flame", lightBias: "menorah flame practicals" },
  { id: "purim", label: "Purim", dual: ["costume color", "festive scroll"], line: "Purim celebration, costume color and festive scroll energy, joyful masquerade without mean prank", example: "Costumes · feast · color", family: "folk", colorBias: "bright costume chroma", lightBias: "party practicals" },
  { id: "holi", label: "Holi", dual: ["color powder burst", "spring joy"], line: "Holi festival, color-powder burst and spring joy, radiant outdoor celebration", example: "Color powder · spring", family: "spring", colorBias: "saturated festival powders", lightBias: "bright outdoor sun" },
  { id: "diwali", label: "Diwali", dual: ["diya lights", "rangoli color"], line: "Diwali celebration, diya lights and rangoli color, radiant night festival", example: "Diyas · rangoli · night", family: "faith", colorBias: "gold flame and jewel tones", lightBias: "thousands of small flame practicals" },
  { id: "lunar-ny", label: "Lunar New Year", dual: ["red envelope joy", "lantern streets"], line: "Lunar New Year / CNY, red-envelope joy and lantern streets, family prosperity celebration", example: "Red lanterns · reunion", family: "winter", colorBias: "lucky red and gold", lightBias: "lantern streets at night" },
  { id: "nowruz", label: "Nowruz", dual: ["haft-sin table", "spring renewal"], line: "Nowruz, haft-sin table and spring renewal, fresh-year celebration light", example: "Haft-sin · spring table", family: "spring", colorBias: "fresh greens and soft spring", lightBias: "clear spring daylight" },
  { id: "mid-autumn", label: "Mid-Autumn", dual: ["mooncake night", "lantern moon"], line: "Mid-Autumn Festival, mooncake gathering and lantern-moon night, soft family glow", example: "Mooncakes · lanterns", family: "folk", colorBias: "warm moon gold", lightBias: "lantern and full-moon soft" },
  { id: "obon", label: "Obon", dual: ["lantern river", "summer remembrance"], line: "Obon, lantern river and summer remembrance gathering, gentle luminous calm", example: "Lanterns · summer night", family: "folk", colorBias: "soft lantern warm", lightBias: "floating lantern glow" },
  { id: "songkran", label: "Songkran", dual: ["water festival", "Thai New Year splash"], line: "Songkran water festival, Thai New Year splash joy, bright daylight celebration", example: "Water festival · splash", family: "spring", colorBias: "bright daylight and wet color", lightBias: "hard tropical sun" },
  { id: "carnival", label: "Carnival / Mardi Gras", dual: ["mas band glitter", "parade feathers"], line: "Carnival / Mardi Gras, mas-band glitter and parade feathers, joyful street spectacle", example: "Parade · feathers · beads", family: "folk", colorBias: "purple gold green punch", lightBias: "parade daylight or night neon" },
  { id: "dia-muertos", label: "Día de Muertos", dual: ["ofrenda glow", "marigold color"], line: "Día de Muertos, ofrenda glow and marigold color, loving remembrance celebration (not horror)", example: "Ofrenda · marigolds", family: "folk", colorBias: "marigold orange and jewel", lightBias: "candle ofrenda glow" },
  { id: "halloween", label: "Halloween", dual: ["costume night fun", "pumpkin glow"], line: "Halloween, costume-night fun and pumpkin glow, playful celebration without horror gore", example: "Costumes · pumpkins · fun", family: "autumn", colorBias: "orange black and warm glow", lightBias: "pumpkin practicals and night porch" },
  { id: "thanksgiving", label: "Thanksgiving", dual: ["harvest table", "golden feast"], line: "Thanksgiving, harvest table and golden feast, grateful family gathering warmth", example: "Feast table · harvest", family: "autumn", colorBias: "amber harvest and warm wood", lightBias: "golden late-day table light" },
  { id: "juneteenth", label: "Juneteenth", dual: ["freedom celebration", "red-black-green pride"], line: "Juneteenth celebration, freedom joy and red-black-green pride, community daylight gathering", example: "Freedom · community day", family: "national", colorBias: "red black green celebration", lightBias: "bright summer gathering" },
  { id: "july4", label: "Fourth of July", dual: ["fireworks night", "summer picnic"], line: "Fourth of July, fireworks night and summer picnic energy, bright national celebration", example: "Fireworks · picnic", family: "national", colorBias: "red white blue sparkle", lightBias: "dusk picnic then fireworks" },
  { id: "bastille", label: "Bastille Day", dual: ["Paris fireworks", "tricolor festivity"], line: "Bastille Day, Paris fireworks and tricolor festivity, national celebration polish", example: "Paris · fireworks", family: "national", colorBias: "blue white red", lightBias: "night fireworks over city" },
  { id: "mexico-indep", label: "Mexican Independence", dual: ["grito night", "tricolor sparkle"], line: "Mexican Independence celebration, grito-night energy and tricolor sparkle, proud plaza festivity", example: "Plaza · tricolor night", family: "national", colorBias: "green white red", lightBias: "plaza night celebration" },
  { id: "mothers-day", label: "Mother's Day", dual: ["floral tribute", "family soft light"], line: "Mother's Day, floral tribute and soft family light, warm appreciation celebration", example: "Flowers · family soft", family: "spring", colorBias: "soft florals", lightBias: "gentle window and bouquet light" },
  { id: "fathers-day", label: "Father's Day", dual: ["proud gathering", "daylight ease"], line: "Father's Day, proud gathering and daylight ease, warm appreciation without cheese", example: "Gathering · daylight", family: "summer", colorBias: "warm natural tones", lightBias: "easy daylight" },
  { id: "labor-day", label: "Labor Day", dual: ["late-summer picnic", "long weekend"], line: "Labor Day, late-summer picnic and long-weekend ease, outdoor celebration", example: "Picnic · late summer", family: "summer", colorBias: "summer bright", lightBias: "late-summer sun" },
  { id: "memorial-day", label: "Memorial Day", dual: ["honor gathering", "flag daylight"], line: "Memorial Day, honor gathering and flag daylight, respectful celebration dignity", example: "Honor · flags · daylight", family: "national", colorBias: "dignified red white blue", lightBias: "clear daylight ceremony" },
  { id: "veterans-day", label: "Veterans Day", dual: ["honor ceremony", "quiet pride"], line: "Veterans Day, honor ceremony and quiet pride, respectful daylight gathering", example: "Ceremony · quiet pride", family: "national", colorBias: "dignified tones", lightBias: "clear ceremony light" },
  { id: "groundhog", label: "Groundhog Day", dual: ["winter forecast fun", "small-town cheer"], line: "Groundhog Day, playful winter-forecast fun and small-town cheer, light celebration", example: "Winter fun · town square", family: "winter", colorBias: "winter daylight", lightBias: "cold clear morning" },
  { id: "april-fools", label: "April Fools", dual: ["playful surprise", "bright gag energy"], line: "April Fools, playful surprise and bright gag energy — fun not mean, no cruelty", example: "Playful gag · fun only", family: "spring", colorBias: "bright playful chroma", lightBias: "bright indoor/outdoor" },
  { id: "pulse-bday", label: "Pulse birthday", dual: ["Pulse pink party", "bridge glow night"], line: "PulseChain birthday-style celebration, Pulse pink party and bridge-glow night, community festivity", example: "Pulse pink · community", family: "pulse", colorBias: "Pulse pink and night black", lightBias: "pink neon and bridge glow" },
  { id: "hex-holiday", label: "HEX pink holiday", dual: ["HEX pink festive", "marble party"], line: "HEX pink holiday overlay, festive pink-and-black marble party energy, wealth celebration", example: "HEX pink · party polish", family: "pulse", colorBias: "HEX pink and black gold", lightBias: "party practicals and pink bounce" }
];

export function holidayPhrase(item, duals) {
  if (!item) return "";
  const flavor = duals ? (dualOf(item) || item.line) : (item.line || dualOf(item));
  const accents = [item.colorBias, item.lightBias].filter(Boolean).join("; ");
  return (
    item.label +
    (flavor ? " — " + flavor : "") +
    (accents ? ". Accents: " + accents : "")
  );
}

/** Same dials assemble + HOLIDAY block + holiday avoid pack. */
export function assembleHoliday(state, opts = {}) {
  const duals = state.duals !== false;
  const holiday = byId(HOLIDAY_POOL, state.holiday);
  const text = assembleBase(
    { ...state, holidayMode: true, holidayAvoid: AVOID_HOLIDAY_CHEESE },
    { ...opts, holiday, holidayPhrase: holidayPhrase(holiday, duals) }
  );
  return text;
}

export function randomHolidayState(rng = Math.random) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  return {
    ...randomStateBase(rng),
    holiday: pick(HOLIDAY_POOL).id,
    holidayMode: true
  };
}

export {
  byId,
  ASPECT_POOL,
  STYLE_POOL,
  COLOR_POOL,
  MOOD_POOL,
  LOCATION_POOL,
  YEARS,
  LOGO_CUES
};
