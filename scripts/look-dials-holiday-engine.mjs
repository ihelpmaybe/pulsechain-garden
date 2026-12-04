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
 * Holidays — season cues + `match` dial IDs so Style/Color/Mood sync to the pick.
 * `example` = chip caption. `match` lists must exist in the main pools.
 */
export const HOLIDAY_POOL = [
  { id: "christmas", label: "Christmas", dual: ["evergreen glow", "warm hearth"], line: "Christmas celebration, evergreen and warm hearth glow, gift-wrap sparkle without plastic clutter", example: "Tree · hearth · gifts", family: "winter", colorBias: "warm gold and evergreen", lightBias: "warm practicals and soft window snow-light", match: { styles: ["velvet", "oil", "cinema", "theorem", "tinsel"], colors: ["gold", "ember", "alpine-green", "earth", "bordeaux"], moods: ["cozy", "wholesome", "celebratory", "prosperous", "inviting"], locations: ["swiss-alps", "nyc", "library"] } },
  { id: "nye", label: "New Year's Eve", dual: ["countdown glitter", "champagne night"], line: "New Year's Eve celebration, countdown glitter, champagne-night sparkle, midnight city energy", example: "Countdown · champagne · midnight", family: "winter", colorBias: "black, gold, silver glitter", lightBias: "city night sparkle and flash pops", match: { styles: ["cinema", "product", "led-wall", "hologram"], colors: ["chrome", "gold", "holographic", "nightclub", "obsidian"], moods: ["celebratory", "radiant", "campaign", "iconic", "diamond"], locations: ["nyc", "dubai", "tokyo", "vegas"] } },
  { id: "new-year-day", label: "New Year's Day", dual: ["fresh calendar light", "quiet resolve"], line: "New Year's Day, fresh calendar light, quiet resolve and clean morning celebration", example: "Fresh start · morning calm", family: "winter", colorBias: "clean whites and soft gold", lightBias: "clear morning window light", match: { styles: ["editorial", "product", "silver-gelatin"], colors: ["mono", "gold", "mint", "chrome"], moods: ["effortless", "aspirational", "high-key", "premium"], locations: ["sydney", "vancouver", "santorini"] } },
  { id: "valentine", label: "Valentine's Day", dual: ["rose warmth", "romantic sparkle"], line: "Valentine's Day, rose warmth and romantic sparkle, intimate celebration without cheese grin", example: "Roses · date night", family: "spring", colorBias: "rose and soft crimson", lightBias: "candle and soft pink bounce", match: { styles: ["editorial", "oil", "cinema", "velvet"], colors: ["hex-pink", "bordeaux", "lavender", "coral", "pastel"], moods: ["romantic", "luxury", "radiant", "aspirational"], locations: ["paris", "amalfi", "rome-city"] } },
  { id: "st-patrick", label: "St. Patrick's", dual: ["emerald festivity", "parade green"], line: "St. Patrick's Day, emerald festivity and parade green, joyful Celtic celebration", example: "Parade · emerald · pub cheer", family: "spring", colorBias: "emerald and gold", lightBias: "daylight parade and warm pub practicals", match: { styles: ["street", "editorial", "gouache"], colors: ["alpine-green", "gold", "matcha", "earth"], moods: ["celebratory", "community", "wholesome", "inviting"], locations: ["london", "nyc"] } },
  { id: "easter", label: "Easter", dual: ["spring pastel", "dawn bloom"], line: "Easter celebration, spring pastel and dawn bloom, soft garden gathering energy", example: "Pastels · spring garden", family: "spring", colorBias: "pastels and fresh green", lightBias: "soft dawn garden light", match: { styles: ["watercolor", "editorial", "gouache", "theorem"], colors: ["pastel", "sakura", "mint", "lavender", "matcha"], moods: ["wholesome", "high-key", "radiant", "inviting", "sunkissed"], locations: ["paris", "kyoto-loc", "santorini"] } },
  { id: "passover", label: "Passover", dual: ["seder table glow", "family gathering"], line: "Passover seder, candlelit table glow, family gathering warmth and heritage polish", example: "Seder table · family", family: "faith", colorBias: "warm linen and candle gold", lightBias: "candle and soft room practicals", match: { styles: ["editorial", "oil", "cinema"], colors: ["gold", "earth", "sepia", "ember"], moods: ["wholesome", "cozy", "community", "prosperous"], locations: ["jerusalem", "nyc"] } },
  { id: "ramadan", label: "Ramadan nights", dual: ["lantern evenings", "iftar warmth"], line: "Ramadan evenings, lantern glow and iftar table warmth, serene night celebration", example: "Lanterns · iftar table", family: "faith", colorBias: "deep blue night and lantern gold", lightBias: "lantern practicals and soft night", match: { styles: ["cinema", "editorial", "oil"], colors: ["ultramarine", "gold", "nightclub", "obsidian", "ember"], moods: ["cozy", "community", "prosperous", "inviting"], locations: ["cairo", "istanbul", "dubai", "marrakech"] } },
  { id: "eid-fitr", label: "Eid al-Fitr", dual: ["Eid joy dress", "feast daylight"], line: "Eid al-Fitr celebration, festive dress and feast daylight, community joy", example: "Feast · new clothes · joy", family: "faith", colorBias: "bright festivity and gold accents", lightBias: "bright daylight feast", match: { styles: ["editorial", "street", "product"], colors: ["gold", "saffron", "coral", "saturated"], moods: ["celebratory", "community", "radiant", "prosperous"], locations: ["cairo", "istanbul", "dubai", "lagos"] } },
  { id: "eid-adha", label: "Eid al-Adha", dual: ["Eid gathering", "generous feast"], line: "Eid al-Adha celebration, generous feast and family gathering, dignified joy", example: "Family feast · gathering", family: "faith", colorBias: "warm feast tones", lightBias: "daylight gathering", match: { styles: ["editorial", "cinema", "oil"], colors: ["earth", "gold", "terracotta", "saffron"], moods: ["community", "wholesome", "prosperous", "celebratory"], locations: ["cairo", "istanbul", "marrakech"] } },
  { id: "hanukkah", label: "Hanukkah", dual: ["menorah glow", "blue-silver night"], line: "Hanukkah celebration, menorah glow and blue-silver night warmth, family light", example: "Menorah · blue-silver", family: "winter", colorBias: "deep blue and silver-gold flame", lightBias: "menorah flame practicals", match: { styles: ["editorial", "cinema", "product"], colors: ["ultramarine", "chrome", "gold", "ice", "obsidian"], moods: ["cozy", "wholesome", "community", "radiant"], locations: ["nyc", "jerusalem"] } },
  { id: "purim", label: "Purim", dual: ["costume color", "festive scroll"], line: "Purim celebration, costume color and festive scroll energy, joyful masquerade without mean prank", example: "Costumes · feast · color", family: "folk", colorBias: "bright costume chroma", lightBias: "party practicals", match: { styles: ["pop", "gouache", "comic", "street"], colors: ["candy", "saturated", "mexican", "gold"], moods: ["celebratory", "bold", "radiant", "community"], locations: ["nyc", "jerusalem"] } },
  { id: "holi", label: "Holi", dual: ["color powder burst", "spring joy"], line: "Holi festival, color-powder burst and spring joy, radiant outdoor celebration", example: "Color powder · spring", family: "spring", colorBias: "saturated festival powders", lightBias: "bright outdoor sun", match: { styles: ["street", "editorial", "pop", "cinema"], colors: ["saturated", "candy", "saffron", "coral", "holographic"], moods: ["celebratory", "radiant", "sunkissed", "bold", "community"], locations: ["mumbai"] } },
  { id: "diwali", label: "Diwali", dual: ["diya lights", "rangoli color"], line: "Diwali celebration, diya lights and rangoli color, radiant night festival", example: "Diyas · rangoli · night", family: "faith", colorBias: "gold flame and jewel tones", lightBias: "thousands of small flame practicals", match: { styles: ["cinema", "editorial", "oil", "mosaic"], colors: ["gold", "saffron", "ember", "saturated", "bordeaux"], moods: ["celebratory", "radiant", "prosperous", "community", "diamond"], locations: ["mumbai", "singapore"] } },
  { id: "lunar-ny", label: "Lunar New Year", dual: ["red envelope joy", "lantern streets"], line: "Lunar New Year / CNY, red-envelope joy and lantern streets, family prosperity celebration", example: "Red lanterns · reunion", family: "winter", colorBias: "lucky red and gold", lightBias: "lantern streets at night", match: { styles: ["ukiyo", "editorial", "cinema", "inkwash"], colors: ["gold", "ember", "saturated", "sakura", "obsidian"], moods: ["celebratory", "prosperous", "community", "radiant"], locations: ["tokyo", "hongkong", "singapore", "seoul"] } },
  { id: "nowruz", label: "Nowruz", dual: ["haft-sin table", "spring renewal"], line: "Nowruz, haft-sin table and spring renewal, fresh-year celebration light", example: "Haft-sin · spring table", family: "spring", colorBias: "fresh greens and soft spring", lightBias: "clear spring daylight", match: { styles: ["editorial", "watercolor", "oil"], colors: ["matcha", "mint", "saffron", "pastel", "gold"], moods: ["wholesome", "radiant", "inviting", "aspirational"], locations: ["istanbul", "dubai"] } },
  { id: "mid-autumn", label: "Mid-Autumn", dual: ["mooncake night", "lantern moon"], line: "Mid-Autumn Festival, mooncake gathering and lantern-moon night, soft family glow", example: "Mooncakes · lanterns", family: "folk", colorBias: "warm moon gold", lightBias: "lantern and full-moon soft", match: { styles: ["inkwash", "editorial", "cinema", "ukiyo"], colors: ["gold", "ember", "sakura", "lavender"], moods: ["cozy", "wholesome", "community", "romantic"], locations: ["hongkong", "singapore", "tokyo"] } },
  { id: "obon", label: "Obon", dual: ["lantern river", "summer remembrance"], line: "Obon, lantern river and summer remembrance gathering, gentle luminous calm", example: "Lanterns · summer night", family: "folk", colorBias: "soft lantern warm", lightBias: "floating lantern glow", match: { styles: ["ukiyo", "inkwash", "editorial", "cinema"], colors: ["sakura", "ember", "ultramarine", "nightclub"], moods: ["cozy", "wholesome", "community", "romantic"], locations: ["tokyo", "kyoto-loc"] } },
  { id: "songkran", label: "Songkran", dual: ["water festival", "Thai New Year splash"], line: "Songkran water festival, Thai New Year splash joy, bright daylight celebration", example: "Water festival · splash", family: "spring", colorBias: "bright daylight and wet color", lightBias: "hard tropical sun", match: { styles: ["street", "editorial", "cinema"], colors: ["coral", "mint", "saturated", "aegean", "gold"], moods: ["celebratory", "sunkissed", "radiant", "community"], locations: ["singapore", "maldives"] } },
  { id: "carnival", label: "Carnival / Mardi Gras", dual: ["mas band glitter", "parade feathers"], line: "Carnival / Mardi Gras, mas-band glitter and parade feathers, joyful street spectacle", example: "Parade · feathers · beads", family: "folk", colorBias: "purple gold green punch", lightBias: "parade daylight or night neon", match: { styles: ["street", "pop", "cinema", "graffiti"], colors: ["saturated", "gold", "lavender", "candy", "neon"], moods: ["celebratory", "bold", "radiant", "iconic"], locations: ["rio", "miami", "vegas"] } },
  { id: "dia-muertos", label: "Día de Muertos", dual: ["ofrenda glow", "marigold color"], line: "Día de Muertos, ofrenda glow and marigold color, loving remembrance celebration (not horror)", example: "Ofrenda · marigolds", family: "folk", colorBias: "marigold orange and jewel", lightBias: "candle ofrenda glow", match: { styles: ["editorial", "gouache", "mosaic", "street"], colors: ["mexican", "saffron", "ember", "gold", "terracotta"], moods: ["celebratory", "community", "radiant", "wholesome"], locations: ["mexico-city", "miami"] } },
  { id: "halloween", label: "Halloween", dual: ["costume night fun", "pumpkin glow"], line: "Halloween, costume-night fun and pumpkin glow, playful celebration without horror gore", example: "Costumes · pumpkins · fun", family: "autumn", colorBias: "orange black and warm glow", lightBias: "pumpkin practicals and night porch", match: { styles: ["cinema", "street", "pop", "comic"], colors: ["ember", "obsidian", "saffron", "nightclub", "copper"], moods: ["celebratory", "bold", "iconic", "campaign"], locations: ["nyc", "london", "vegas"] } },
  { id: "thanksgiving", label: "Thanksgiving", dual: ["harvest table", "golden feast"], line: "Thanksgiving, harvest table and golden feast, grateful family gathering warmth", example: "Feast table · harvest", family: "autumn", colorBias: "amber harvest and warm wood", lightBias: "golden late-day table light", match: { styles: ["editorial", "oil", "cinema", "theorem"], colors: ["earth", "gold", "ember", "terracotta", "copper"], moods: ["wholesome", "cozy", "community", "prosperous", "inviting"], locations: ["nyc", "vancouver", "grand-canyon"] } },
  { id: "juneteenth", label: "Juneteenth", dual: ["freedom celebration", "red-black-green pride"], line: "Juneteenth celebration, freedom joy and red-black-green pride, community daylight gathering", example: "Freedom · community day", family: "national", colorBias: "red black green celebration", lightBias: "bright summer gathering", match: { styles: ["street", "editorial", "rap-album", "cinema"], colors: ["ankara", "gold", "ember", "obsidian", "matcha"], moods: ["triumphant", "community", "celebratory", "bold", "legend"], locations: ["nyc", "miami", "lagos"] } },
  { id: "july4", label: "Fourth of July", dual: ["fireworks night", "summer picnic"], line: "Fourth of July, fireworks night and summer picnic energy, bright national celebration", example: "Fireworks · picnic", family: "national", colorBias: "red white blue sparkle", lightBias: "dusk picnic then fireworks", match: { styles: ["editorial", "street", "cinema", "polaroid"], colors: ["saturated", "chrome", "ultramarine", "ember", "mono"], moods: ["celebratory", "sunkissed", "triumphant", "community"], locations: ["nyc", "miami", "vegas", "grand-canyon"] } },
  { id: "bastille", label: "Bastille Day", dual: ["Paris fireworks", "tricolor festivity"], line: "Bastille Day, Paris fireworks and tricolor festivity, national celebration polish", example: "Paris · fireworks", family: "national", colorBias: "blue white red", lightBias: "night fireworks over city", match: { styles: ["editorial", "cinema", "street"], colors: ["ultramarine", "ember", "gold", "chrome"], moods: ["celebratory", "iconic", "triumphant", "campaign"], locations: ["paris"] } },
  { id: "mexico-indep", label: "Mexican Independence", dual: ["grito night", "tricolor sparkle"], line: "Mexican Independence celebration, grito-night energy and tricolor sparkle, proud plaza festivity", example: "Plaza · tricolor night", family: "national", colorBias: "green white red", lightBias: "plaza night celebration", match: { styles: ["street", "editorial", "cinema", "pop"], colors: ["mexican", "gold", "ember", "matcha", "saturated"], moods: ["celebratory", "triumphant", "bold", "community"], locations: ["mexico-city", "miami"] } },
  { id: "mothers-day", label: "Mother's Day", dual: ["floral tribute", "family soft light"], line: "Mother's Day, floral tribute and soft family light, warm appreciation celebration", example: "Flowers · family soft", family: "spring", colorBias: "soft florals", lightBias: "gentle window and bouquet light", match: { styles: ["editorial", "watercolor", "product", "oil"], colors: ["pastel", "sakura", "lavender", "coral", "mint"], moods: ["wholesome", "romantic", "radiant", "inviting", "cozy"], locations: ["paris", "london"] } },
  { id: "fathers-day", label: "Father's Day", dual: ["proud gathering", "daylight ease"], line: "Father's Day, proud gathering and daylight ease, warm appreciation without cheese", example: "Gathering · daylight", family: "summer", colorBias: "warm natural tones", lightBias: "easy daylight", match: { styles: ["editorial", "cinema", "street"], colors: ["earth", "chrome", "mono", "copper"], moods: ["effortless", "wholesome", "premium", "inviting"], locations: ["nyc", "vancouver", "sydney"] } },
  { id: "labor-day", label: "Labor Day", dual: ["late-summer picnic", "long weekend"], line: "Labor Day, late-summer picnic and long-weekend ease, outdoor celebration", example: "Picnic · late summer", family: "summer", colorBias: "summer bright", lightBias: "late-summer sun", match: { styles: ["editorial", "polaroid", "street"], colors: ["coral", "earth", "aegean", "mint"], moods: ["sunkissed", "effortless", "wholesome", "inviting"], locations: ["miami", "hawaii-loc", "sydney"] } },
  { id: "memorial-day", label: "Memorial Day", dual: ["honor gathering", "flag daylight"], line: "Memorial Day, honor gathering and flag daylight, respectful celebration dignity", example: "Honor · flags · daylight", family: "national", colorBias: "dignified red white blue", lightBias: "clear daylight ceremony", match: { styles: ["editorial", "cinema", "silver-gelatin"], colors: ["mono", "ultramarine", "ember", "chrome"], moods: ["iconic", "community", "premium", "legend"], locations: ["nyc"] } },
  { id: "veterans-day", label: "Veterans Day", dual: ["honor ceremony", "quiet pride"], line: "Veterans Day, honor ceremony and quiet pride, respectful daylight gathering", example: "Ceremony · quiet pride", family: "national", colorBias: "dignified tones", lightBias: "clear ceremony light", match: { styles: ["editorial", "cinema", "silver-gelatin"], colors: ["mono", "earth", "chrome", "ultramarine"], moods: ["iconic", "legend", "premium", "community"], locations: ["nyc", "london"] } },
  { id: "groundhog", label: "Groundhog Day", dual: ["winter forecast fun", "small-town cheer"], line: "Groundhog Day, playful winter-forecast fun and small-town cheer, light celebration", example: "Winter fun · town square", family: "winter", colorBias: "winter daylight", lightBias: "cold clear morning", match: { styles: ["editorial", "polaroid", "street"], colors: ["ice", "earth", "pastel", "mono"], moods: ["wholesome", "inviting", "high-key", "community"], locations: ["nyc", "vancouver"] } },
  { id: "april-fools", label: "April Fools", dual: ["playful surprise", "bright gag energy"], line: "April Fools, playful surprise and bright gag energy — fun not mean, no cruelty", example: "Playful gag · fun only", family: "spring", colorBias: "bright playful chroma", lightBias: "bright indoor/outdoor", match: { styles: ["pop", "comic", "sticker", "surreal"], colors: ["candy", "neon", "rgb", "holographic", "saturated"], moods: ["bold", "celebratory", "radiant", "campaign"], locations: ["nyc", "tokyo", "vegas"] } },
  { id: "pulse-bday", label: "Pulse birthday", dual: ["Pulse pink party", "bridge glow night"], line: "PulseChain birthday-style celebration, Pulse pink party and bridge-glow night, community festivity", example: "Pulse pink · community", family: "pulse", colorBias: "Pulse pink and night black", lightBias: "pink neon and bridge glow", match: { styles: ["cinema", "led-wall", "editorial", "product", "hologram"], colors: ["hex-pink", "neon", "nightclub", "obsidian", "holographic"], moods: ["celebratory", "community", "campaign", "radiant", "hustle"], locations: ["pulse-bridge", "nyc", "dubai"] } },
  { id: "hex-holiday", label: "HEX pink holiday", dual: ["HEX pink festive", "marble party"], line: "HEX pink holiday overlay, festive pink-and-black marble party energy, wealth celebration", example: "HEX pink · party polish", family: "pulse", colorBias: "HEX pink and black gold", lightBias: "party practicals and pink bounce", match: { styles: ["product", "editorial", "cinema", "velvet"], colors: ["hex-pink", "gold", "obsidian", "chrome", "bordeaux"], moods: ["luxury", "filthy-rich", "diamond", "campaign", "prosperous"], locations: ["hex-palace", "dubai", "yacht-marina"] } }
];

/** Drop bad / hacked ids from match lists (keep only real pool ids). */
function sanitizeMatch(match) {
  if (!match) return { styles: [], colors: [], moods: [], locations: [] };
  const ok = (pool, ids) => (ids || []).filter((id) => byId(pool, id));
  return {
    styles: ok(STYLE_POOL, match.styles),
    colors: ok(COLOR_POOL, match.colors),
    moods: ok(MOOD_POOL, match.moods),
    locations: ok(LOCATION_POOL, match.locations)
  };
}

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

/**
 * Pick style/color/mood/(optional location) that fit the holiday.
 * Returns { style, color, mood, location?, styles, colors, moods, locations }.
 */
export function holidayDialMatch(holidayId, rng = Math.random) {
  const h = byId(HOLIDAY_POOL, holidayId);
  const m = sanitizeMatch(h && h.match);
  const pick = (arr) => (arr.length ? arr[Math.floor(rng() * arr.length)] : null);
  return {
    style: pick(m.styles),
    color: pick(m.colors),
    mood: pick(m.moods),
    location: pick(m.locations),
    styles: m.styles,
    colors: m.colors,
    moods: m.moods,
    locations: m.locations
  };
}

/** Build a hand that leads with preferred ids, then fills from the full pool. */
export function dealMatchedHand(pool, preferIds, handSize = 12, prevIds = []) {
  const prefer = [];
  const seen = new Set();
  for (const id of preferIds || []) {
    const hit = byId(pool, id);
    if (hit && !seen.has(hit.id)) {
      prefer.push(hit);
      seen.add(hit.id);
    }
  }
  const prev = new Set(prevIds || []);
  let rest = pool.filter((x) => !seen.has(x.id) && !prev.has(x.id));
  if (prefer.length + rest.length < handSize) {
    rest = pool.filter((x) => !seen.has(x.id));
  }
  // Fisher-Yates on rest
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = rest[i];
    rest[i] = rest[j];
    rest[j] = t;
  }
  return prefer.concat(rest).slice(0, handSize);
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
  const holiday = pick(HOLIDAY_POOL).id;
  const m = holidayDialMatch(holiday, rng);
  return {
    ...randomStateBase(rng),
    holiday,
    holidayMode: true,
    style: m.style || pick(STYLE_POOL).id,
    color: m.color || pick(COLOR_POOL).id,
    mood: m.mood || pick(MOOD_POOL).id,
    location: m.location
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
