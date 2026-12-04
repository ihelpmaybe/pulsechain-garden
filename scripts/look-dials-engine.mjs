/** Pure Look-dials prompt engine — sim + mockup share this. */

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

function uniqCsv(...chunks) {
  const seen = new Set();
  const out = [];
  for (const chunk of chunks.join(", ").split(",")) {
    const t = chunk.trim();
    if (!t) continue;
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
  }
  return out.join(", ");
}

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

export const YEARS = [
  // Ancient → early modern (lost-craft friendly)
  { id: "egypt", label: "Ancient Egypt", dual: ["sun-blasted stone", "lapis gold"], cue: "Ancient Egyptian court cues, sun-blasted limestone, lapis and gold inlay light", family: "period" },
  { id: "rome", label: "Imperial Rome", dual: ["marble forum", "bronze gleam"], cue: "Imperial Roman marble forum cues, bronze gleam, toga-and-column grandeur", family: "period" },
  { id: "byzantine", label: "Byzantine", dual: ["gold mosaic", "dome glow"], cue: "Byzantine basilica cues, gold mosaic shimmer, dome lantern glow", family: "period" },
  { id: "tang", label: "Tang China", dual: ["silk road color", "lacquer sheen"], cue: "Tang dynasty court cues, silk-road pigment, lacquer and jade sheen", family: "period" },
  { id: "heian", label: "Heian Japan", dual: ["byobu screen", "soft ink mist"], cue: "Heian Japan court cues, byobu screen depth, soft ink-and-silk mist", family: "period" },
  { id: "medieval", label: "High Medieval", dual: ["torchlight", "stone tapestry"], cue: "high medieval hall, torchlight, stone and tapestry", family: "period" },
  { id: "mali", label: "Mali Empire", dual: ["Sahel gold", "mudbrick warm"], cue: "Mali Empire cues, Sahel gold trade gloss, warm mudbrick and indigo", family: "period" },
  { id: "renaissance", label: "Italian Renaissance", dual: ["tempera glow", "palace arcade"], cue: "Italian Renaissance palace cues, tempera glow, arcade perspective", family: "period" },
  { id: "edo", label: "Edo Japan", dual: ["lantern streets", "woodblock ink"], cue: "Edo period street cues, paper lantern glow, woodblock ink atmosphere", family: "period" },
  { id: "mughal", label: "Mughal court", dual: ["pietra dura", "garden pavilion"], cue: "Mughal court cues, pietra dura sparkle, charbagh garden pavilion light", family: "period" },
  { id: "baroque1600s", label: "1600s Baroque", dual: ["candle blaze", "gilt frame"], cue: "17th-century Baroque court, candle blaze, gilt frame and velvet drape", family: "period" },
  { id: "rococo", label: "Rococo 1730s", dual: ["pastel salon", "mirror glitter"], cue: "Rococo salon cues, pastel stucco, mirror glitter and silk excess", family: "period" },
  { id: "georgian", label: "Georgian 1820s", dual: ["parlor velvet", "daylight lace"], cue: "Georgian 1820s parlor, cream velvet theorem craft era, lace and daylight", family: "period" },
  { id: "victorian", label: "Victorian 1870s", dual: ["gaslight warmth", "ornate wood"], cue: "Victorian 1870s parlor, gaslight warmth, ornate wood and brass", family: "period" },
  { id: "belle-epoque", label: "Belle Époque", dual: ["café electric", "poster litho"], cue: "Belle Époque café cues, early electric glow, poster-lithograph color", family: "period" },
  { id: "gilded", label: "Gilded Age", dual: ["ballroom crystal", "rail baron gloss"], cue: "Gilded Age ballroom, crystal chandelier spill, rail-baron gloss", family: "wealth" },
  { id: "edwardian", label: "Edwardian 1905", dual: ["white linen", "garden party"], cue: "Edwardian garden-party cues, white linen, soft afternoon lawn light", family: "clean" },
  { id: "1910s", label: "1910s", dual: ["early cinema", "brass instruments"], cue: "1910s cues, early cinema carbon arc, brass band celebration energy", family: "retro" },
  { id: "1920s", label: "1920s", dual: ["art deco", "brass and silk"], cue: "1920s art deco party, champagne glass sparkle, brass and silk", family: "period" },
  { id: "1930s", label: "1930s", dual: ["streamline moderne", "chrome curve"], cue: "1930s Streamline Moderne, chrome curves, grand hotel lobby gloss", family: "period" },
  { id: "noir40s", label: "1940s", dual: ["wet asphalt", "blind shadows"], cue: "1940s wardrobe cues, wet asphalt sheen, venetian-blind shadow play", family: "mono" },
  { id: "1955", label: "1955", dual: ["diner chrome", "pastel cars"], cue: "mid-1950s diner chrome, pastel cars, jukebox glow, optimistic Americana", family: "retro" },
  { id: "1962", label: "1962", dual: ["space-age plastic", "mod graphic"], cue: "early-60s space-age plastic, mod graphics, World's Fair optimism", family: "retro" },
  { id: "1969", label: "1969", dual: ["warm film", "street celebration"], cue: "late-60s street celebration cues, warm film stock, joyful crowd energy", family: "retro" },
  { id: "disco70s", label: "1977 disco", dual: ["disco floor", "mirror-ball shards"], cue: "1977 disco floor reflections, mirror-ball light shards, satin heat", family: "club" },
  { id: "1979", label: "1979", dual: ["arcade cabinet", "synth carpet"], cue: "late-70s arcade cabinet glow, synth-era carpet patterns, nightlife spill", family: "club" },
  { id: "1984", label: "1984", dual: ["VHS softness", "arcade neon"], cue: "early MTV era, VHS softness, neon arcade spill", family: "retro" },
  { id: "1987", label: "1987", dual: ["tube glow", "soft grain"], cue: "late-80s street fashion, tube TVs glow, soft film grain", family: "retro" },
  { id: "1992", label: "1992", dual: ["early web", "baggy street"], cue: "early-90s streetwear, baggy silhouette, early web dial-up desk clutter", family: "retro" },
  { id: "1999", label: "1999", dual: ["Y2K glow", "CRT haze"], cue: "Y2K optimism, CRT monitors, early web-cafe energy", family: "retro" },
  { id: "2001", label: "2001", dual: ["flip phone", "mall gloss"], cue: "early-2000s flip-phone era, mall gloss, disposable-camera flash", family: "club" },
  { id: "2007", label: "2007", dual: ["digicam flash", "club practicals"], cue: "mid-2000s digicam flash, nightclub practical lights", family: "club" },
  { id: "2010", label: "2010", dual: ["hipster film", "blog-era desk"], cue: "2010 blog-era desk, hipster film emulation, early Instagram warmth", family: "clean" },
  { id: "2013", label: "2013", dual: ["phone candid", "flat LED"], cue: "early smartphone candid, flat LED screens, muted color", family: "clean" },
  { id: "2016", label: "2016", dual: ["desk clutter", "RGB spill"], cue: "late-night desk clutter, RGB peripherals, meme-era internet", family: "desk" },
  { id: "2018", label: "2018", dual: ["story glow", "vertical frame"], cue: "2018 phone-story glow, vertical framing energy, soft selfie key", family: "clean" },
  { id: "2021", label: "2021", dual: ["ring light", "laptop glow"], cue: "home-office setup, ring-light spill, laptop glow", family: "clean" },
  { id: "2024", label: "2024", dual: ["streetwear clean", "OLED glow"], cue: "current streetwear cues, OLED phone glow, clean/messy contrast", family: "clean" },
  { id: "2026", label: "2026", dual: ["Pulse desk", "soft LED"], cue: "near-future Pulse community desk, soft LED accents", family: "desk" },
  { id: "2035", label: "2035", dual: ["soft AR glass", "calm chrome"], cue: "near-future 2035 cues, soft AR glass reflections, calm chrome interiors", family: "future" },
  { id: "farfuture", label: "Far future", dual: ["holo signage", "soft bokeh"], cue: "far-future terrace, soft holographic signage bokeh", family: "future" },
  // Wildcards / alternate timelines (still desirable)
  { id: "worldsfair", label: "World's Fair fever", dual: ["expo pavilion", "invention glow"], cue: "World's Fair pavilion fever, invention-glow architecture, crowd wonder", family: "future" },
  { id: "atomic", label: "Atomic Age", dual: ["boomerang formica", "starburst clock"], cue: "Atomic Age living room, boomerang formica, starburst clock optimism", family: "retro" },
  { id: "yacht", label: "Yacht rock 1978", dual: ["marina sunset", "white deck"], cue: "late-70s yacht-rock marina, white deck, golden sunset bounce", family: "wealth" },
  { id: "memphis", label: "Memphis 1981", dual: ["squiggle laminate", "candy geometry"], cue: "Memphis Group 1981, squiggle laminate, candy geometry furniture joy", family: "chroma" },
  { id: "regency", label: "Regency ball", dual: ["candle mirrors", "empire waist"], cue: "Regency ballroom, candlelit mirrors, empire-waist celebration polish", family: "period" },

  // --- World cultures (concrete visual heat, not costume caricature) ---
  { id: "joseon", label: "Joseon Korea", dual: ["hanbok silk", "palace courtyard"], cue: "Joseon Korea court cues, hanbok silk color blocks, palace courtyard daylight", family: "period" },
  { id: "kpop", label: "K-pop stage", dual: ["idol MV light", "Seoul LED wall"], cue: "K-pop stage cues, idol MV hard key, Seoul LED wall chroma, choreographed freeze", family: "chroma" },
  { id: "seoul-night", label: "Seoul night", dual: ["Han River neon", "glass tower glow"], cue: "Seoul night skyline, Han River neon bounce, glass-tower reflections", family: "chroma" },
  { id: "taisho", label: "Taishō Japan", dual: ["modern cafe", "kimono western mix"], cue: "Taishō Japan cafe cues, kimono-meets-western dress polish, soft electric cafe light", family: "period" },
  { id: "showa", label: "Shōwa neon", dual: ["Shōwa neon alley", "kissaten warm"], cue: "Shōwa-era neon alley, kissaten warm interior, Tokyo night celebration", family: "club" },
  { id: "tokyo-now", label: "Tokyo now", dual: ["Shibuya scramble", "OLED canyon"], cue: "present-day Tokyo, Shibuya scramble energy, OLED canyon bounce, clean streetwear heat", family: "clean" },
  { id: "kyoto", label: "Kyoto temples", dual: ["temple cedar", "garden moss light"], cue: "Kyoto temple cues, cedar and stone, soft garden moss light, quiet radiance", family: "clean" },
  { id: "jpop90s", label: "90s J-pop", dual: ["city-pop gloss", "TV studio soft"], cue: "90s J-pop / city-pop gloss, TV studio soft key, Tokyo Bay optimism", family: "club" },
  { id: "alpine", label: "Alpine yodel", dual: ["mountain meadow", "carved wood warm"], cue: "Alpine yodeling-country cues, bright mountain meadow, carved wood warmth, festival brass joy", family: "clean" },
  { id: "swiss-chalet", label: "Swiss chalet", dual: ["chalet timber", "cowbell sparkle"], cue: "Swiss chalet interior, timber and linen, cowbell sparkle, alpine celebration polish", family: "clean" },
  { id: "appalachia", label: "Appalachian song", dual: ["porch golden hour", "quilt color"], cue: "Appalachian song-culture cues, porch golden hour, quilt color, fiddle-friendly warmth", family: "clean" },
  { id: "imperial-russia", label: "Imperial Russia", dual: ["Winter Palace gilt", "malachite green"], cue: "Imperial Russian court cues, Winter Palace gilt, malachite and crystal, ballroom flex", family: "wealth" },
  { id: "russian-folk", label: "Russian folk", dual: ["khokhloma red-gold", "matryoshka gloss"], cue: "Russian folk craft cues, khokhloma red-gold, lacquered matryoshka gloss, festival cheer", family: "chroma" },
  { id: "soviet-poster", label: "Soviet poster", dual: ["constructivist block", "bold propaganda type"], cue: "Soviet constructivist poster energy, bold geometry, heroic celebration palette (no grim slogans)", family: "graphic" },
  { id: "bollywood", label: "Bollywood", dual: ["filmi color burst", "stage glitter"], cue: "Bollywood filmi cues, saturated costume color, stage glitter, joyful dance freeze", family: "chroma" },
  { id: "rajasthan", label: "Rajasthan", dual: ["desert palace", "bandhani color"], cue: "Rajasthan palace cues, desert light, bandhani color punch, courtyard celebration", family: "chroma" },
  { id: "carnival-br", label: "Rio Carnival", dual: ["samba glitter", "street parade heat"], cue: "Rio Carnival cues, samba glitter, street-parade heat, feather and chrome joy", family: "club" },
  { id: "carnival-carib", label: "Caribbean Carnival", dual: ["mas band color", "steelpan shimmer"], cue: "Caribbean Carnival cues, mas-band color, steelpan shimmer, sun-blasted celebration", family: "club" },
  { id: "afrobeats", label: "Afrobeats night", dual: ["Lagos club gold", "ankara pattern"], cue: "Afrobeats night cues, Lagos club gold, ankara pattern flash, joyful crowd heat", family: "club" },
  { id: "yoruba", label: "Yoruba festival", dual: ["adire indigo", "festival crown"], cue: "Yoruba festival cues, adire indigo, bead and crown gleam, daylight celebration", family: "chroma" },
  { id: "moroccan", label: "Moroccan riad", dual: ["zellige tile", "lantern filigree"], cue: "Moroccan riad cues, zellige tile geometry, lantern filigree glow, courtyard calm luxury", family: "wealth" },
  { id: "persian", label: "Persian garden", dual: ["carpet geometry", "pavilion rose"], cue: "Persian garden cues, carpet geometry color, pavilion rose light, poetic abundance", family: "wealth" },
  { id: "ottoman", label: "Ottoman court", dual: ["Iznik tile", "silk divan"], cue: "Ottoman court cues, Iznik tile blue, silk divan luxury, lamp glow", family: "wealth" },
  { id: "greek-island", label: "Greek island", dual: ["whitewash blue", "Aegean glare"], cue: "Greek island cues, whitewash and Aegean blue, hard noon glare, seaside joy", family: "clean" },
  { id: "flamenco", label: "Andalusian flamenco", dual: ["tablao warm", "polka-dot drama"], cue: "Andalusian flamenco cues, tablao warm practicals, polka-dot drama, proud celebration stance", family: "chroma" },
  { id: "azulejo", label: "Portuguese azulejo", dual: ["blue tile street", "Atlantic light"], cue: "Portuguese azulejo cues, blue-and-white tile streets, Atlantic coastal light", family: "clean" },
  { id: "tango", label: "Buenos Aires tango", dual: ["milonga amber", "marble cafe"], cue: "Buenos Aires tango cues, milonga amber light, marble cafe floors, elegant heat", family: "club" },
  { id: "nordic-midsummer", label: "Nordic midsummer", dual: ["birch evening", "flower crown"], cue: "Nordic midsummer cues, birch-evening light, flower-crown celebration, long soft dusk", family: "clean" },
  { id: "dutch-golden", label: "Dutch Golden Age", dual: ["window north light", "still-life gloss"], cue: "Dutch Golden Age cues, north-window light, lacquered still-life gloss, prosperous calm", family: "period" },
  { id: "thai-royal", label: "Thai royal gold", dual: ["temple gold leaf", "lotus calm"], cue: "Thai royal/temple cues, gold leaf blaze, lotus calm, jeweled fabric light", family: "wealth" },
  { id: "batik", label: "Javanese batik", dual: ["batik wax resist", "indigo brown"], cue: "Javanese batik cues, wax-resist pattern, indigo and brown depth, craft celebration", family: "chroma" },
  { id: "aodai", label: "Saigon áo dài", dual: ["áo dài silk", "café Indochine"], cue: "Saigon áo dài cues, flowing silk, café Indochine light, elegant street polish", family: "clean" },
  { id: "hawaiian", label: "Hawaiian aloha", dual: ["aloha print", "trade-wind light"], cue: "Hawaiian aloha cues, bright print, trade-wind light, ocean bounce joy", family: "chroma" },
  { id: "maori", label: "Māori celebration", dual: ["carved wood", "greenstone gleam"], cue: "Māori celebration cues, carved wood detail, greenstone gleam, proud gathering energy", family: "period" },
  { id: "navajo", label: "Navajo textile", dual: ["woven geometry", "high-desert light"], cue: "Navajo textile cues, woven geometry, high-desert light, craft authority", family: "clean" },
  { id: "ethiopian", label: "Ethiopian feast", dual: ["injera feast color", "church mural"], cue: "Ethiopian feast cues, bright textile and mural color, highland celebration light", family: "chroma" },
  { id: "polish-folk", label: "Polish folk", dual: ["wycinanki paper", "floral vest"], cue: "Polish folk cues, wycinanki paper cutouts, floral vest color, village festival joy", family: "chroma" },
  { id: "irish-session", label: "Irish session", dual: ["pub amber", "tweed green"], cue: "Irish music-session cues, pub amber practicals, tweed green, ceilidh warmth", family: "clean" },
  { id: "scottish", label: "Scottish highland", dual: ["tartan bounce", "misty glen light"], cue: "Scottish highland cues, tartan color bounce, misty glen light, clan celebration polish", family: "chroma" },
  { id: "quebec", label: "Québécois winter feast", dual: ["maple warm", "snow bounce"], cue: "Québécois winter-feast cues, maple warmth, snow bounce light, cabin celebration", family: "clean" },
  { id: "nola", label: "New Orleans second line", dual: ["brass parade", "Creole color"], cue: "New Orleans second-line cues, brass parade glitter, Creole color, street joy", family: "club" },
  { id: "tejano", label: "Tejano night", dual: ["conjunto sparkle", "dancehall neon"], cue: "Tejano night cues, conjunto sparkle, dancehall neon, borderland celebration", family: "club" },
  { id: "samba-school", label: "Samba school", dual: ["escola glitter", "drumline heat"], cue: "Samba school rehearsal cues, escola glitter, drumline heat, collective triumph", family: "club" }
  ,
  { id: "art-deco-nyc", label: "Art Deco NYC", dual: ["Chrysler gleam", "skyline chrome"], cue: "Art Deco New York cues, Chrysler-era gleam, skyline chrome optimism", family: "period" },
  { id: "swing-1945", label: "Swing 1945", dual: ["big-band brass", "dancefloor joy"], cue: "1945 swing-era cues, big-band brass, victory dancefloor joy", family: "club" },
  { id: "mod-london", label: "Mod London 1965", dual: ["Carnaby color", "scooter chrome"], cue: "1965 Mod London, Carnaby color, scooter chrome, sharp optimism", family: "retro" },
  { id: "studio54", label: "Studio 54", dual: ["velvet rope glow", "celebrity flash"], cue: "Studio 54 cues, velvet-rope glow, celebrity flash celebration", family: "club" },
  { id: "dotcom", label: "Dot-com 1998", dual: ["startup loft", "CRT rainbow"], cue: "1998 dot-com loft cues, CRT rainbow, optimistic startup clutter", family: "desk" },
  { id: "iphone-2007", label: "iPhone launch 2007", dual: ["glass slab glow", "keynote black"], cue: "2007 glass-slab phone era, keynote black stage, clean product optimism", family: "clean" },
  { id: "crypto-2017", label: "Crypto 2017", dual: ["bull-run screens", "conference LED"], cue: "2017 crypto-conference cues, bull-run screens, LED stage heat", family: "desk" },
  { id: "pulse-launch", label: "Pulse launch era", dual: ["Pulse pink night", "bridge glow"], cue: "PulseChain launch-era cues, pink-night energy, bridge-glow celebration", family: "chroma" }

];

export const STYLE_POOL = [
  { id: "editorial", label: "Fashion editorial", dual: ["fashion editorial", "shallow focus"], line: "fashion editorial photography, 85mm, shallow depth of field", family: "photo" },
  { id: "street", label: "Street doc", dual: ["candid street", "available light"], line: "candid street photography, 35mm, available light", family: "photo" },
  { id: "cinema", label: "Cinematic still", dual: ["cinematic still", "practical lights"], line: "cinematic still, anamorphic feel, motivated practical lights, subtle film grain", family: "photo" },
  { id: "noir", label: "Film noir", dual: ["hard key", "deep shadows"], line: "black and white film noir, hard key light, deep shadows", family: "mono" },
  { id: "oil", label: "Oil painting", dual: ["thick impasto", "canvas texture"], line: "oil painting, thick impasto, visible brushstrokes, canvas texture", family: "paint" },
  { id: "watercolor", label: "Watercolor", dual: ["soft washes", "bleeding edges"], line: "watercolor soft washes, bleeding edges, paper texture", family: "paint" },
  { id: "anime", label: "Anime still", dual: ["cel shading", "vivid control"], line: "anime still, clean cel shading, controlled vivid palette", family: "graphic" },
  { id: "vector", label: "Flat vector", dual: ["flat vector", "hard edges"], line: "flat vector illustration, hard edges, limited palette, poster-ready", family: "graphic" },
  { id: "nouveau", label: "Art Nouveau", dual: ["ornamental line", "organic curves"], line: "Art Nouveau poster, ornamental linework, organic curves", family: "paint" },
  { id: "ukiyo", label: "Ukiyo-e", dual: ["flat color", "bold outlines"], line: "ukiyo-e woodblock print, flat color, bold outlines", family: "graphic" },
  { id: "riso", label: "Risograph", dual: ["limited ink", "misregistration"], line: "risograph print, limited ink colors, slight misregistration", family: "graphic" },
  { id: "product", label: "Product packshot", dual: ["softbox key", "clean seamless"], line: "commercial product photography, softbox key, clean seamless backdrop", family: "photo" },
  { id: "gouache", label: "Gouache", dual: ["opaque gouache", "graphic shapes"], line: "gouache illustration, opaque matte pigment, clean graphic shapes", family: "paint" },
  { id: "charcoal", label: "Charcoal", dual: ["deep charcoal", "smudged edge"], line: "charcoal drawing, deep blacks, smudged edges, paper tooth", family: "mono" },
  { id: "comic", label: "Comic panel", dual: ["bold ink", "halftone dots"], line: "comic book panel, bold ink outlines, halftone dots", family: "graphic" },
  { id: "manga", label: "Manga page", dual: ["screentone", "speed lines"], line: "manga page framing, screentone texture, dramatic speed lines", family: "graphic" },
  { id: "3d-clay", label: "Clay render", dual: ["clay render", "softbox scatter"], line: "stylized claymation still, soft subsurface scatter, studio softbox", family: "3d" },
  { id: "pixel", label: "Pixel art", dual: ["16-bit pixels", "crisp pixels"], line: "pixel art, 16-bit, limited palette, crisp pixels", family: "graphic" },
  { id: "polaroid", label: "Polaroid", dual: ["instant flash", "soft polaroid"], line: "instant polaroid photo, soft flash, white frame border feel", family: "photo" },
  { id: "vhs", label: "VHS still", dual: ["VHS pause", "chroma bleed"], line: "paused VHS frame, tracking noise, soft chroma bleed", family: "retro" },
  { id: "bauhaus", label: "Bauhaus", dual: ["primary colors", "grid geometry"], line: "Bauhaus poster, primary colors, circles and rectangles, grid", family: "graphic" },
  { id: "pop", label: "Pop art", dual: ["Ben-Day dots", "punch contrast"], line: "pop art print, Ben-Day dots, high contrast color fields", family: "chroma" },
  { id: "surreal", label: "Surrealism", dual: ["dreamlike scale", "impossible forms"], line: "surrealist painting, dreamlike, impossible scale, melting forms", family: "paint" },
  { id: "baroque", label: "Baroque", dual: ["baroque oil", "dramatic chiaroscuro"], line: "baroque oil painting, dramatic chiaroscuro, ornate detail", family: "paint" },
  { id: "inkwash", label: "Ink wash", dual: ["ink wash", "spare line"], line: "ink wash painting, bold blacks, spare controlled line", family: "mono" },
  { id: "sticker", label: "Die-cut sticker", dual: ["die-cut sticker", "vinyl shine"], line: "die-cut sticker art, thick outline, shiny vinyl feel", family: "chroma" },
  { id: "blueprint", label: "Blueprint", dual: ["blueprint line", "blue ground"], line: "technical blueprint sheet, white line on blue ground", family: "mono" },
  { id: "glass", label: "Stained glass", dual: ["lead lines", "jewel panes"], line: "stained glass panel, lead lines, jewel-tone panes", family: "paint" },
  {
    id: "rap-album",
    label: "Hardest rap album",
    dual: ["hardest rap album cover", "street-legendary freeze"],
    line: "hardest rap album cover still, bold typographic attitude, high-contrast street myth energy, iconic single-subject freeze",
    family: "chroma"
  },
  {
    id: "fish-lens",
    label: "Fish lens",
    dual: ["fisheye lens", "bulging wide distortion"],
    line: "fisheye lens photograph, extreme wide circular distortion, bulging center, curved edges, immersive wraparound space",
    family: "photo"
  }
  ,
  // --- Lost / outlandish mediums (velvet-painting class) ---
  {
    id: "velvet",
    label: "Velvet painting",
    dual: ["velvet painting", "theorem pile"],
    line: "Georgian velvet painting on cream plush, theorem-stencil soft shading, Poonah-brush florals and figure, liquid paint drinking into the pile",
    family: "lost"
  },
  {
    id: "theorem",
    label: "Theorem stencil",
    dual: ["theorem stencils", "soft velvet shade"],
    line: "19th-century theorem painting, stacked stencils on velvet or silk, soft finger-blended shade, parlor still-life craft",
    family: "lost"
  },
  {
    id: "pyrography",
    label: "Pyrography",
    dual: ["poker-work burn", "wood grain sear"],
    line: "Arts and Crafts pyrography, poker-work burned into pale basswood, tonal sear shading, wood grain still readable",
    family: "lost"
  },
  {
    id: "reverse-glass",
    label: "Reverse glass",
    dual: ["reverse-glass paint", "back-to-front layers"],
    line: "reverse glass painting, image painted on the back of the pane foreground-first, bright folk pigments, Sandl-rose corner cues",
    family: "lost"
  },
  {
    id: "tinsel",
    label: "Tinsel painting",
    dual: ["tinsel foil glow", "Victorian reverse glass"],
    line: "Victorian tinsel painting, reverse-glass with foil glitter behind translucent paint, carnival sparkle under the pane",
    family: "lost"
  },
  {
    id: "mezzotint",
    label: "Mezzotint",
    dual: ["mezzotint rocker", "velvet black"],
    line: "mezzotint print, rocked copper plate blacks, velvety darks scraped to soft light, 18th-century tonal engraving",
    family: "lost"
  },
  {
    id: "scrimshaw",
    label: "Scrimshaw",
    dual: ["scrimshaw etch", "inked bone"],
    line: "scrimshaw engraving on polished bone or ivory-tone, fine needle etch filled with black ink, sailor-craft detail",
    family: "lost"
  },
  {
    id: "encaustic",
    label: "Encaustic wax",
    dual: ["encaustic wax", "fused pigment"],
    line: "encaustic wax painting, hot beeswax and pigment fused in layers, translucent wax depth, ancient panel craft",
    family: "lost"
  },
  {
    id: "cyanotype",
    label: "Cyanotype",
    dual: ["cyanotype blue", "sun-print edges"],
    line: "cyanotype sun-print, Prussian blue photogram wash, soft paper-edge bleed, botanical-process ghosts",
    family: "lost"
  },
  {
    id: "tintype",
    label: "Tintype",
    dual: ["tintype plate", "lacquered metal"],
    line: "tintype ferrotype portrait, thin dark metal plate, lacquer sheen, Civil War studio stillness",
    family: "lost"
  },
  {
    id: "tole",
    label: "Tole painting",
    dual: ["tole tinware", "folk scroll"],
    line: "American tole painting on tinware, folk scrollwork and striping, japanned ground, decorative craft flourish",
    family: "lost"
  },
  {
    id: "cloisonne",
    label: "Cloisonné",
    dual: ["cloisonné enamel", "wire cell fill"],
    line: "cloisonné enamel, fine metal wire cells filled with jewel enamel, kiln-fired gloss, Byzantine-to-Art-Nouveau craft",
    family: "lost"
  },
  {
    id: "micromosaic",
    label: "Micromosaic",
    dual: ["micromosaic tesserae", "tiny stone tiles"],
    line: "Roman micromosaic, tiny tesserae forming a continuous portrait, glass-stone sparkle at close range",
    family: "lost"
  },
  {
    id: "marquetry",
    label: "Marquetry",
    dual: ["wood marquetry", "inlaid veneer"],
    line: "wood marquetry panel, inlaid veneer puzzle of contrasting grains, furniture-intarsia craft, no painted fake wood",
    family: "lost"
  },
  {
    id: "lithophane",
    label: "Lithophane",
    dual: ["lithophane porcelain", "backlit relief"],
    line: "lithophane porcelain, carved thin relief glowing when backlit, soft porcelain translucency, Victorian night-light craft",
    family: "lost"
  },
  {
    id: "sgraffito",
    label: "Sgraffito",
    dual: ["sgraffito scratch", "layered slip"],
    line: "sgraffito ceramic or plaster, scratched reveal through layered colored slip, folk-incised line, earthy craft",
    family: "lost"
  },
  {
    id: "verdigris",
    label: "Verdigris panel",
    dual: ["verdigris patina", "aged copper paint"],
    line: "aged copper-panel painting with verdigris bloom, oxidized green on warm metal, lost decorative metal craft",
    family: "lost"
  },
  {
    id: "black-velvet",
    label: "Black velvet kitsch",
    dual: ["black velvet paint", "carnival glow"],
    line: "mid-century black velvet painting, fluorescent pigments on deep black pile, roadside-kitsch glow that somehow looks expensive",
    family: "lost"
  }
  ,
  { id: "infrared", label: "Infrared photo", dual: ["infrared false-color", "glowing foliage"], line: "infrared photograph, false-color foliage glow, dreamlike heat register", family: "photo" },
  { id: "tiltshift", label: "Tilt-shift", dual: ["tilt-shift miniature", "shallow plane"], line: "tilt-shift photograph, miniature-world plane of focus, toy-scale city feel", family: "photo" },
  { id: "long-exposure", label: "Long exposure", dual: ["long exposure trails", "silk water"], line: "long-exposure photograph, light trails, silk water, frozen crowds as ghosts", family: "photo" },
  { id: "macro", label: "Macro extreme", dual: ["macro close-up", "texture world"], line: "extreme macro photograph, texture fills the frame, shallow jewel focus", family: "photo" },
  { id: "drone", label: "Drone aerial", dual: ["drone overhead", "geometric ground"], line: "drone aerial photograph, overhead geometry, landscape as pattern", family: "photo" },
  { id: "thermogram", label: "Thermal cam", dual: ["thermal false-heat", "heatmap body"], line: "thermal camera still, false-heat palette, body and city as heat map", family: "chroma" },
  { id: "hologram", label: "Hologram UI", dual: ["hologram foil", "depth flicker"], line: "holographic foil still, rainbow depth flicker, sci-fi UI sheen", family: "chroma" },
  { id: "led-wall", label: "LED wall live", dual: ["LED wall pixels", "stage camera"], line: "live LED-wall stage photograph, visible pixel pitch, concert camera energy", family: "chroma" },
  { id: "airbrush", label: "Airbrush mural", dual: ["airbrush mural", "soft spray blend"], line: "airbrush mural, soft spray blends, van-art and shop-window craft", family: "paint" },
  { id: "fresco", label: "Fresco wall", dual: ["fresco plaster", "matte mineral"], line: "fresco wall painting, matte mineral pigment in plaster, mural scale", family: "paint" },
  { id: "mosaic", label: "Byzantine mosaic", dual: ["glass mosaic", "gold tesserae"], line: "glass mosaic mural, gold tesserae sparkle, Byzantine craft", family: "paint" },
  { id: "tattoo", label: "Tattoo flash", dual: ["tattoo flash sheet", "bold ink"], line: "tattoo flash-sheet illustration, bold ink, classic flash framing", family: "graphic" },
  { id: "graffiti", label: "Graffiti burners", dual: ["graffiti burners", "wall spray"], line: "graffiti burners on city wall, spray can craft, bold letter energy", family: "chroma" },
  { id: "linocut", label: "Linocut print", dual: ["linocut carve", "ink relief"], line: "linocut print, carved relief ink, strong graphic contrast", family: "graphic" },
  { id: "silver-gelatin", label: "Silver gelatin", dual: ["silver gelatin", "darkroom grain"], line: "silver gelatin darkroom print, rich blacks, analog grain", family: "mono" },
  { id: "daguerreotype", label: "Daguerreotype", dual: ["daguerreotype plate", "mirror silver"], line: "daguerreotype plate, mirrored silver surface, 1840s portrait stillness", family: "mono" },
  { id: "isometric", label: "Isometric 3D", dual: ["isometric city", "clean 3D"], line: "isometric 3D illustration, clean geometric city, game-art clarity", family: "3d" },
  { id: "lowpoly", label: "Low-poly", dual: ["low-poly facets", "faceted light"], line: "low-poly 3D still, faceted surfaces, stylized geometric light", family: "3d" },
  { id: "paper-craft", label: "Paper craft", dual: ["paper craft layers", "cut shadow"], line: "layered paper-craft diorama, cut-paper shadows, handmade depth", family: "3d" },
  { id: "knit", label: "Knit / yarn", dual: ["knit yarn texture", "soft craft"], line: "knit yarn sculpture look, soft craft texture, cozy handmade surface", family: "paint" }

];

/** Styles with family "lost" — obscure historical mediums. */
export const LOST_STYLE_IDS = STYLE_POOL.filter((s) => s.family === "lost").map((s) => s.id);


/** Places — concrete geography for SETTING / LOCATION. */
export const LOCATION_POOL = [
  { id: "nyc", label: "New York City", dual: ["NYC skyline", "street canyon"], line: "New York City, skyline and street-canyon depth, yellow-cab era energy optional", family: "city" },
  { id: "tokyo", label: "Tokyo", dual: ["Tokyo neon streets", "rail crowd"], line: "Tokyo, neon streets and rail-crowd density, vertical signage glow", family: "city" },
  { id: "seoul", label: "Seoul", dual: ["Seoul night towers", "Han River"], line: "Seoul, night towers and Han River reflections, LED-city polish", family: "city" },
  { id: "london", label: "London", dual: ["London brick rain", "Thames light"], line: "London, wet brick and Thames light, classic city atmosphere", family: "city" },
  { id: "paris", label: "Paris", dual: ["Paris cafe street", "Haussmann stone"], line: "Paris, cafe street and Haussmann stone, soft evening romance", family: "city" },
  { id: "dubai", label: "Dubai", dual: ["Dubai glass towers", "desert edge"], line: "Dubai, glass towers at desert edge, ultra-modern luxury skyline", family: "city" },
  { id: "singapore", label: "Singapore", dual: ["Marina Bay glow", "tropical modern"], line: "Singapore, Marina Bay glow, tropical-modern skyline", family: "city" },
  { id: "hongkong", label: "Hong Kong", dual: ["HK harbor towers", "neon stacked"], line: "Hong Kong, harbor towers and stacked neon density", family: "city" },
  { id: "rio", label: "Rio de Janeiro", dual: ["Rio hills ocean", "samba city"], line: "Rio de Janeiro, hills-to-ocean drama, carnival-city heat", family: "city" },
  { id: "lagos", label: "Lagos", dual: ["Lagos waterfront", "Afrobeats night"], line: "Lagos, waterfront energy, Afrobeats-night city pulse", family: "city" },
  { id: "mumbai", label: "Mumbai", dual: ["Mumbai monsoon light", "filmi streets"], line: "Mumbai, monsoon light and dense filmi streets", family: "city" },
  { id: "cairo", label: "Cairo", dual: ["Cairo Nile dusk", "minaret skyline"], line: "Cairo, Nile dusk and minaret skyline, warm stone city", family: "city" },
  { id: "rome-city", label: "Rome", dual: ["Rome ruins living", "piazzas"], line: "Rome, living ruins and piazzas, warm stone celebration", family: "city" },
  { id: "barcelona", label: "Barcelona", dual: ["Gaudí curves", "Mediterranean street"], line: "Barcelona, Gaudí curves and Mediterranean street light", family: "city" },
  { id: "berlin", label: "Berlin", dual: ["Berlin club concrete", "gallery cool"], line: "Berlin, club-concrete and gallery cool, modern cultural edge", family: "city" },
  { id: "moscow", label: "Moscow", dual: ["Moscow onion domes", "winter glitter"], line: "Moscow, onion-dome skyline and winter glitter without grimness", family: "city" },
  { id: "sydney", label: "Sydney", dual: ["Opera House sails", "harbor blue"], line: "Sydney, Opera House sails and harbor blue, bright coastal city", family: "city" },
  { id: "vancouver", label: "Vancouver", dual: ["Vancouver mountains", "glass rain"], line: "Vancouver, mountains behind glass rain city, clean Pacific northwest", family: "city" },
  { id: "miami", label: "Miami", dual: ["Miami pastels", "ocean drive"], line: "Miami, pastel art-deco and Ocean Drive heat", family: "city" },
  { id: "vegas", label: "Las Vegas", dual: ["Vegas strip neon", "desert night"], line: "Las Vegas Strip, neon spectacle at desert night", family: "city" },
  { id: "santorini", label: "Santorini", dual: ["whitewash cliffs", "caldera blue"], line: "Santorini, whitewash cliffs and caldera blue, Aegean glare", family: "coast" },
  { id: "amalfi", label: "Amalfi Coast", dual: ["cliff towns", "Tyrrhenian light"], line: "Amalfi Coast, cliff towns and Tyrrhenian light, lemon-grove luxury", family: "coast" },
  { id: "maldives", label: "Maldives", dual: ["overwater villas", "clear lagoon"], line: "Maldives, overwater villas and clear lagoon, luxury calm", family: "coast" },
  { id: "hawaii-loc", label: "Hawaiʻi coast", dual: ["volcanic shore", "trade-wind green"], line: "Hawaiʻi coast, volcanic shore and trade-wind green", family: "coast" },
  { id: "iceland", label: "Iceland", dual: ["black sand", "aurora chance"], line: "Iceland, black sand and glacier light, aurora possible", family: "nature" },
  { id: "swiss-alps", label: "Swiss Alps", dual: ["Alpine peaks", "meadow foreground"], line: "Swiss Alps, sharp peaks and meadow foreground, yodel-country grandeur", family: "nature" },
  { id: "sahara", label: "Sahara", dual: ["dune geometry", "hard sun"], line: "Sahara dunes, geometric sand and hard sun, vast quiet luxury", family: "nature" },
  { id: "amazon", label: "Amazon canopy", dual: ["rainforest canopy", "river mist"], line: "Amazon canopy, dense green and river mist, living cathedral", family: "nature" },
  { id: "grand-canyon", label: "Grand Canyon", dual: ["canyon strata", "golden rim"], line: "Grand Canyon, colorful strata and golden rim light", family: "nature" },
  { id: "serengeti", label: "Serengeti", dual: ["savanna gold", "wide sky"], line: "Serengeti, savanna gold and enormous sky, wildlife-scale space", family: "nature" },
  { id: "kyoto-loc", label: "Kyoto", dual: ["temple gardens", "machiya lanes"], line: "Kyoto, temple gardens and machiya lanes, quiet radiance", family: "city" },
  { id: "istanbul", label: "Istanbul", dual: ["Bosphorus ferry", "mosque silhouette"], line: "Istanbul, Bosphorus ferry light and mosque silhouette, East-West glitter", family: "city" },
  { id: "jerusalem", label: "Jerusalem", dual: ["golden stone", "old-city lanes"], line: "Jerusalem, golden stone and old-city lanes, radiant heritage", family: "city" },
  { id: "marrakech", label: "Marrakech", dual: ["souk color", "riad courtyard"], line: "Marrakech, souk color and riad courtyard calm", family: "city" },
  { id: "cape-town", label: "Cape Town", dual: ["Table Mountain", "Atlantic edge"], line: "Cape Town, Table Mountain and Atlantic edge, bright southern city", family: "city" },
  { id: "buenos-aires", label: "Buenos Aires", dual: ["tango barrio", "cafe marble"], line: "Buenos Aires, tango barrio and cafe marble, elegant night heat", family: "city" },
  { id: "mexico-city", label: "Mexico City", dual: ["CDMX color walls", "plaza energy"], line: "Mexico City, color walls and plaza energy, dense cultural heat", family: "city" },
  { id: "space-station", label: "Orbital station", dual: ["cupola earthview", "module chrome"], line: "orbital space station, cupola Earth-view, module chrome interior", family: "future" },
  { id: "moon-base", label: "Moon base", dual: ["lunar regolith", "Earthrise"], line: "Moon base, lunar regolith and Earthrise, near-future outpost", family: "future" },
  { id: "underwater", label: "Underwater city", dual: ["subsea glass", "blue pressure"], line: "underwater city, subsea glass habitats, blue pressure light", family: "future" },
  { id: "pulse-bridge", label: "Pulse bridge myth", dual: ["Pulse bridge glow", "pink night span"], line: "mythic Pulse bridge span, pink-night glow, community landmark energy", family: "city" },
  { id: "hex-palace", label: "HEX palace lobby", dual: ["HEX pink lobby", "marble flex"], line: "HEX palace lobby, pink-and-black marble flex, wealth landmark interior", family: "wealth" },
  { id: "desk-throne", label: "Throne desk room", dual: ["throne desk", "screens wall"], line: "throne-desk room, screens wall, hustle landmark interior", family: "desk" },
  { id: "stadium", label: "Championship stadium", dual: ["stadium bowl", "floodlight roar"], line: "championship stadium bowl, floodlights and crowd roar space", family: "city" },
  { id: "yacht-marina", label: "Superyacht marina", dual: ["marina white", "gold hour hulls"], line: "superyacht marina, white hulls at gold hour, quiet luxury water", family: "coast" },
  { id: "library", label: "Grand library", dual: ["library stacks", "shaft light"], line: "grand library, towering stacks and shaft light, knowledge cathedral", family: "wealth" },
  { id: "observatory", label: "Mountain observatory", dual: ["dome telescope", "clear night"], line: "mountain observatory, dome telescope and clear night, cosmic calm", family: "nature" }
];

/**
 * Frame aspect — ratio string for gen tools + compose cue.
 * `ratio` is CSS aspect-ratio (w / h). `example` is the chip caption.
 */
export const ASPECT_POOL = [
  { id: "1-1", label: "1:1", ratio: "1 / 1", dual: ["square frame", "centered read"], line: "aspect 1:1 square frame, centered composition read", example: "Avatar · album · feed post", family: "square" },
  { id: "5-4", label: "5:4", ratio: "5 / 4", dual: ["near-square", "large format"], line: "aspect 5:4 near-square, large-format still", example: "Large-format print · gallery", family: "square" },
  { id: "4-5", label: "4:5", ratio: "4 / 5", dual: ["tall feed", "portrait crop"], line: "aspect 4:5 tall portrait feed crop", example: "Instagram portrait", family: "portrait" },
  { id: "3-4", label: "3:4", ratio: "3 / 4", dual: ["classic portrait", "print upright"], line: "aspect 3:4 classic portrait frame", example: "Classic portrait print", family: "portrait" },
  { id: "2-3", label: "2:3", ratio: "2 / 3", dual: ["35mm portrait", "poster tall"], line: "aspect 2:3 thirty-five-millimeter portrait / poster tall", example: "35mm still · poster", family: "portrait" },
  { id: "9-16", label: "9:16", ratio: "9 / 16", dual: ["phone vertical", "story frame"], line: "aspect 9:16 full-phone vertical / story frame", example: "Story · TikTok · Reels", family: "portrait" },
  { id: "1-2", label: "1:2", ratio: "1 / 2", dual: ["tall banner", "skinny vertical"], line: "aspect 1:2 tall skinny banner", example: "Tall phone banner · ad", family: "portrait" },
  { id: "4-3", label: "4:3", ratio: "4 / 3", dual: ["classic screen", "presentation"], line: "aspect 4:3 classic screen / presentation frame", example: "Presentation · classic TV", family: "landscape" },
  { id: "3-2", label: "3:2", ratio: "3 / 2", dual: ["DSLR landscape", "photo print"], line: "aspect 3:2 DSLR landscape / photo print", example: "DSLR landscape · print", family: "landscape" },
  { id: "16-9", label: "16:9", ratio: "16 / 9", dual: ["widescreen", "cinematic TV"], line: "aspect 16:9 widescreen cinematic / YouTube frame", example: "YouTube · cinema TV", family: "landscape" },
  { id: "2-1", label: "2:1", ratio: "2 / 1", dual: ["wide banner", "header crop"], line: "aspect 2:1 wide banner / site header crop", example: "Wide banner · header", family: "wide" },
  { id: "21-9", label: "21:9", ratio: "21 / 9", dual: ["ultrawide cinema", "anamorphic"], line: "aspect 21:9 ultrawide cinema / anamorphic frame", example: "Ultrawide cinema", family: "wide" }
];


export const COLOR_POOL = [
  { id: "saturated", label: "Extra saturated", dual: ["punchy chroma", "bold contrast"], line: "extra-saturated color, punchy chroma, bold contrast", family: "chroma" },
  { id: "three", label: "Three-color rule", dual: ["three-color", "cohesive block"], line: "strict three-color majority palette, limited accents, cohesive color blocking", family: "clean" },
  { id: "neon", label: "Neon", dual: ["neon glow", "electric edge"], line: "neon glow, electric edge lights, high-chroma signage bounce", family: "chroma" },
  { id: "cyberpunk", label: "Cyberpunk", dual: ["teal-magenta", "rainy reflect"], line: "cyberpunk grade, teal-magenta split lighting, rainy reflective surfaces", family: "chroma" },
  { id: "matrix", label: "Matrix", dual: ["phosphor green", "digital rain"], line: "Matrix green phosphor cast, digital rain mood, cool monochrome-green bias", family: "mono" },
  { id: "mexican", label: "Mexican", dual: ["festive pigment", "warm clash"], line: "Mexican folk-color intensity, warm pinks yellows and turquoise, festive pigment", family: "chroma" },
  { id: "pastel", label: "Pastel", dual: ["soft pastel", "gentle wash"], line: "soft pastel palette, low contrast, gentle wash", family: "clean" },
  { id: "mono", label: "Monochrome", dual: ["tonal range", "hue spare"], line: "monochrome palette, tonal range over hue", family: "mono" },
  { id: "hex-pink", label: "HEX pink/black", dual: ["HEX pink", "sharp black"], line: "HEX pink and black dominant palette, sharp contrast", family: "chroma" },
  { id: "earth", label: "Earth", dual: ["ochre olive", "muted earth"], line: "earth tones, ochre and olive, natural muted chroma", family: "clean" },
  { id: "gold", label: "Gold/black", dual: ["gold black", "metal specular"], line: "gold and black luxury palette, metallic speculars", family: "wealth" },
  { id: "ice", label: "Ice blue", dual: ["ice blue", "cold silver"], line: "ice-blue and silver palette, cold specular highlights", family: "clean" },
  { id: "sunset", label: "Sunset", dual: ["sunset violet", "warm rim"], line: "sunset orange-to-violet grade, warm rim light", family: "chroma" },
  { id: "toxic", label: "Toxic", dual: ["toxic chartreuse", "violet clash"], line: "toxic chartreuse and violet clash, unnatural spill", family: "chroma" },
  { id: "sepia", label: "Sepia", dual: ["sepia wash", "aged print"], line: "sepia wash, aged print tone, warm brown bias", family: "mono" },
  { id: "duotone", label: "Duotone", dual: ["two-ink", "duotone print"], line: "strict duotone print, two ink colors only", family: "mono" },
  { id: "rgb", label: "RGB split", dual: ["RGB fringe", "glitch edge"], line: "RGB chromatic aberration, glitch fringe on edges", family: "chroma" },
  { id: "candy", label: "Candy", dual: ["candy chroma", "sugar gloss"], line: "candy-shop hypercolor, glossy sugar chroma", family: "chroma" },
  { id: "desert", label: "Desert", dual: ["bleached sand", "burnt sienna"], line: "desert bleached palette, sand and burnt sienna", family: "clean" },
  { id: "nightclub", label: "Nightclub", dual: ["magenta cyan", "gel pools"], line: "nightclub gel lights, magenta and cyan pools", family: "club" },
  { id: "hanbok", label: "Hanbok blocks", dual: ["hanbok color blocks", "silk sheen"], line: "hanbok color-block palette, crisp silk sheen, clean Korean court chroma", family: "chroma" },
  { id: "kpop-led", label: "K-pop LED", dual: ["MV LED punch", "idol chroma"], line: "K-pop MV LED punch, idol-stage chroma, hard saturated gels", family: "chroma" },
  { id: "khokhloma", label: "Khokhloma", dual: ["khokhloma red-gold", "black lacquer"], line: "khokhloma red-gold on black lacquer, Russian folk festive chroma", family: "chroma" },
  { id: "ankara", label: "Ankara wax", dual: ["ankara wax print", "bold pattern"], line: "ankara wax-print intensity, bold African pattern chroma, joyful clash", family: "chroma" },
  { id: "iznik", label: "Iznik blue", dual: ["Iznik cobalt", "tile white"], line: "Iznik cobalt-and-turquoise on white, Ottoman tile calm luxury", family: "clean" },
  { id: "aegean", label: "Aegean", dual: ["Aegean blue", "whitewash"], line: "Aegean blue and whitewash, hard coastal glare, Greek island clean", family: "clean" },
  { id: "sakura", label: "Sakura soft", dual: ["sakura pink", "ink soft"], line: "sakura soft pink with ink-soft neutrals, Japanese spring restraint", family: "clean" },
  { id: "alpine-green", label: "Alpine meadow", dual: ["meadow green", "wood warm"], line: "alpine meadow greens with warm wood accents, yodel-country daylight", family: "clean" }
  ,
  { id: "biolume", label: "Biolume", dual: ["biolume cyan", "deep ocean black"], line: "bioluminescent cyan on deep ocean black, living glow accents", family: "chroma" },
  { id: "aurora", label: "Aurora", dual: ["aurora green", "violet sky"], line: "aurora borealis greens and violets, night-sky chroma wash", family: "chroma" },
  { id: "copper", label: "Copper patina", dual: ["copper metal", "verdigris kiss"], line: "copper metal palette with soft verdigris kiss, warm industrial luxury", family: "wealth" },
  { id: "obsidian", label: "Obsidian", dual: ["obsidian black", "edge gleam"], line: "obsidian black with sharp edge gleam, volcanic luxury dark", family: "mono" },
  { id: "coral", label: "Coral reef", dual: ["coral pink", "lagoon aqua"], line: "coral pink and lagoon aqua, reef-bright celebration chroma", family: "chroma" },
  { id: "saffron", label: "Saffron spice", dual: ["saffron gold", "deep spice"], line: "saffron gold and deep spice browns, warm feast chroma", family: "wealth" },
  { id: "lavender", label: "Lavender field", dual: ["lavender haze", "soft green"], line: "lavender field haze with soft greens, gentle Provence chroma", family: "clean" },
  { id: "chrome", label: "Chrome steel", dual: ["chrome steel", "cool specular"], line: "chrome steel and cool speculars, industrial mirror palette", family: "clean" },
  { id: "ember", label: "Ember night", dual: ["ember orange", "coal black"], line: "ember orange on coal black, firelight chroma without horror", family: "chroma" },
  { id: "mint", label: "Mint cream", dual: ["mint cream", "soft white"], line: "mint cream and soft white, fresh high-key pastel cool", family: "clean" },
  { id: "bordeaux", label: "Bordeaux wine", dual: ["bordeaux red", "oak warm"], line: "bordeaux wine red with oak warmth, rich celebration palette", family: "wealth" },
  { id: "ultramarine", label: "Ultramarine", dual: ["ultramarine deep", "gold fleck"], line: "deep ultramarine with optional gold fleck, royal paint chroma", family: "chroma" },
  { id: "matcha", label: "Matcha", dual: ["matcha green", "ceramic cream"], line: "matcha green and ceramic cream, calm Japanese tea chroma", family: "clean" },
  { id: "holographic", label: "Holographic foil", dual: ["holo foil shift", "rainbow edge"], line: "holographic foil color shift, rainbow edge speculars, pack-shiny chroma", family: "chroma" },
  { id: "terracotta", label: "Terracotta", dual: ["terracotta warm", "dust blue"], line: "terracotta warm with dusty blue accents, Mediterranean clay chroma", family: "clean" }

];

/**
 * Moods = thesaurus of desirable energy (OpenArt / PromptHero / Flux craft boards).
 * Prefer concrete campaign words over hype cheese (no “buzz / vibes / gravitates”).
 */
export const MOOD_POOL = [
  { id: "luxury", label: "Quiet luxury", dual: ["quiet luxury", "polished restraint"], line: "quiet luxury set dressing, polished materials, elevated calm restraint", family: "wealth" },
  { id: "old-money", label: "Old money", dual: ["old-money ease", "heritage polish"], line: "old-money ease, heritage polish, understated wealth that looks inherited", family: "wealth" },
  { id: "filthy-rich", label: "Filthy rich", dual: ["marble gold", "ostentatious wealth"], line: "ostentatious wealth cues, marble and gold accents, unabashed winning flex", family: "wealth" },
  { id: "triumphant", label: "Triumphant", dual: ["triumphant stance", "earned pride"], line: "triumphant stance, earned pride, bright open expression", family: "wealth" },
  { id: "legend", label: "Legendary", dual: ["legendary calm", "unbothered authority"], line: "legendary calm, unbothered authority, mythic presence without strain", family: "wealth" },
  { id: "iconic", label: "Iconic", dual: ["iconic freeze", "cover-worthy"], line: "iconic freeze, cover-worthy presence, instantly memorable frame", family: "wealth" },
  { id: "effortless", label: "Effortless", dual: ["effortless confidence", "unforced ease"], line: "effortless confidence, unforced ease, natural poise", family: "clean" },
  { id: "aspirational", label: "Aspirational", dual: ["aspirational lifestyle", "campaign polish"], line: "aspirational lifestyle cues, campaign polish, life people want to step into", family: "wealth" },
  { id: "premium", label: "Premium", dual: ["premium finish", "gallery clean"], line: "premium finish, gallery-clean set, high-end product energy", family: "clean" },
  { id: "campaign", label: "Campaign", dual: ["editorial campaign", "storytelling freeze"], line: "editorial campaign energy, storytelling freeze, Vogue-adjacent lifestyle heat", family: "photo" },
  { id: "high-key", label: "High-key bright", dual: ["high-key bright", "airy lift"], line: "high-key bright mood, airy lift, minimal shadow, commercial cheer", family: "clean" },
  { id: "sunkissed", label: "Sun-kissed", dual: ["sun-kissed warmth", "golden skin light"], line: "sun-kissed warmth, golden skin light, outdoor glow without harshness", family: "chroma" },
  { id: "radiant", label: "Radiant", dual: ["radiant volumetric", "uplifting beams"], line: "radiant volumetric light, uplifting beams, blessed open glow", family: "chroma" },
  { id: "wholesome", label: "Wholesome", dual: ["daytime warmth", "clean air"], line: "gentle daytime warmth, clean airy atmosphere, welcoming light", family: "clean" },
  { id: "cozy", label: "Cozy", dual: ["warm lamp", "soft textile"], line: "cozy interior, warm lamp practicals, soft textiles, safe glow", family: "clean" },
  { id: "romantic", label: "Romantic", dual: ["soft focus", "intimate warm"], line: "romantic soft focus, intimate warm practicals, soft affection", family: "clean" },
  { id: "celebratory", label: "Celebratory", dual: ["celebratory heat", "joy in motion"], line: "celebratory heat, joy in motion, bright practicals and confetti accents", family: "club" },
  { id: "sports", label: "Championship", dual: ["championship heat", "crowd roar"], line: "championship heat, crowd roar, stadium-winning lights", family: "chroma" },
  { id: "hustle", label: "Hustle", dual: ["focused ambition", "all-night desk"], line: "focused ambition, all-night desk energy, screens and upside", family: "desk" },
  { id: "diamond", label: "Diamond hands", dual: ["diamond-hand resolve", "long-game calm"], line: "diamond-hand resolve, long-game calm, unshakeable conviction", family: "wealth" },
  { id: "community", label: "Welcoming", dual: ["welcoming crowd", "together warmth"], line: "welcoming crowd warmth, open faces, inclusive together energy", family: "club" },
  { id: "inviting", label: "Inviting", dual: ["inviting openness", "come-closer light"], line: "inviting openness, come-closer light, friendly depth without clutter", family: "clean" },
  { id: "prosperous", label: "Prosperous", dual: ["prosperous calm", "abundance cues"], line: "prosperous calm, abundance cues, settled winning without stress", family: "wealth" },
  { id: "bold", label: "Bold", dual: ["bold presence", "clear authority"], line: "bold presence, clear authority, decisive body language", family: "wealth" }
];

/** Operator logo pack — `src` is the file to show + download for gen-tool attach. */
export const LOGO_CUES = [
  {
    id: "hex-mark",
    label: "HEX nested mark",
    brand: "HEX",
    form: "mark",
    src: "data/logos/hex-mark.webp",
    bias: ["hex", "pink", "gold", "baroque", "oil", "filthy-rich", "neon"],
    detail:
      "rounded hexagon with three nested hex cells, thick black dividers, pink-to-orange-to-gold diagonal gradient"
  },
  {
    id: "hex-pink",
    label: "HEX pink wordmark",
    brand: "HEX",
    form: "wordmark",
    src: "data/logos/hex-pink.webp",
    bias: ["hex", "pink", "product", "vector", "saturated"],
    detail:
      "HEX nested mark beside bold magenta HEX wordmark, same pink-orange-gold nest gradient"
  },
  {
    id: "pulsex",
    label: "PulseX X mark",
    brand: "PulseX",
    form: "mark",
    src: "data/logos/pulsex.webp",
    bias: ["pulsex", "neon", "cyberpunk", "toxic", "rgb"],
    detail:
      "geometric X — mint-green stroke over saturated red stroke on black, one rounded end per bar, exact layering"
  },
  {
    id: "provex",
    label: "ProveX shield",
    brand: "ProveX",
    form: "mark",
    src: "data/logos/provex.webp",
    bias: ["product", "vector", "cyberpunk", "neon", "bold", "iconic", "hex-pink", "saturated"],
    detail:
      "heater shield with thick black outer rim, bold black X filling the field, diagonal gradient fill orange→pink→magenta→violet→cyan/blue on both the inner field and a matching thin rim band"
  },
  {
    id: "pulse-mark",
    label: "Pulse hex pulse-mark",
    brand: "PulseChain",
    form: "mark",
    src: "data/logos/pulse-mark.webp",
    bias: ["pulse", "hex", "neon", "ice", "cyberpunk"],
    detail:
      "rounded hexagon with black EKG-style pulse line across the middle, cyan-violet-magenta diagonal gradient"
  }
];

export const BRIDGE_SEEDS = [
  { a: "baroque", b: "hex-pink", dual: ["ornate magenta", "gilded pink"], w: 9 },
  { a: "baroque", b: "gold", dual: ["gilded baroque", "royal specular"], w: 8 },
  { a: "baroque", b: "hustle", dual: ["ornate grind", "throne desk"], w: 9 },
  { a: "baroque", b: "filthy-rich", dual: ["palace excess", "gilt clutter"], w: 8 },
  { a: "disco70s", b: "hex-pink", dual: ["disco magenta", "shard pink"], w: 10 },
  { a: "disco70s", b: "nightclub", dual: ["mirror-ball gel", "dancefloor pink"], w: 8 },
  { a: "disco70s", b: "celebratory", dual: ["disco desk", "celebration heat"], w: 7 },
  { a: "oil", b: "hex-pink", dual: ["pink impasto", "painted contrast"], w: 7 },
  { a: "noir", b: "mono", dual: ["ink noir", "hard tonal"], w: 8 },
  { a: "cyberpunk", b: "neon", dual: ["teal-magenta", "rainy neon"], w: 8 },
  { a: "neon", b: "hustle", dual: ["neon grind", "glow screens"], w: 7 },
  { a: "gold", b: "filthy-rich", dual: ["gold marble", "flex wealth"], w: 9 },
  { a: "gold", b: "old-money", dual: ["heritage gold", "restrained specular"], w: 8 },
  { a: "sticker", b: "hex-pink", dual: ["pink vinyl", "die-cut HEX"], w: 8 },
  { a: "product", b: "ice", dual: ["softbox packshot", "white seamless"], w: 8 },
  { a: "cinema", b: "hustle", dual: ["anamorphic desk", "motivated practicals"], w: 8 },
  { a: "editorial", b: "campaign", dual: ["campaign editorial", "storytelling freeze"], w: 9 },
  { a: "editorial", b: "effortless", dual: ["effortless editorial", "natural poise"], w: 9 },
  { a: "editorial", b: "old-money", dual: ["old-money editorial", "heritage calm"], w: 9 },
  { a: "surreal", b: "legend", dual: ["dreamlike legend", "impossible flex"], w: 8 },
  { a: "radiant", b: "gold", dual: ["golden hour", "warm rim"], w: 8 },
  { a: "sunkissed", b: "sunset", dual: ["sun-kissed golden hour", "warm skin"], w: 9 },
  { a: "high-key", b: "pastel", dual: ["high-key airy", "soft fill"], w: 8 },
  { a: "romantic", b: "sunset", dual: ["golden hour", "soft backlight"], w: 9 },
  { a: "wholesome", b: "pastel", dual: ["window light", "unposed soft"], w: 7 },
  { a: "inviting", b: "pastel", dual: ["inviting window light", "soft open"], w: 7 },
  { a: "editorial", b: "mono", dual: ["matte skin", "visible pores"], w: 8 },
  { a: "street", b: "earth", dual: ["overcast daylight", "unposed candid"], w: 7 },
  { a: "blueprint", b: "hustle", dual: ["schematic desk", "blueprint wall"], w: 8 },
  { a: "blueprint", b: "filthy-rich", dual: ["blueprint palace", "gilt schematic"], w: 7 },
  { a: "2016", b: "hustle", dual: ["RGB desk", "all-night grind"], w: 9 },
  { a: "2016", b: "filthy-rich", dual: ["RGB wealth", "gold on clutter"], w: 8 },
  { a: "rap-album", b: "hex-pink", dual: ["HEX cover flex", "pink street myth"], w: 9 },
  { a: "rap-album", b: "legend", dual: ["album-cover legend", "myth freeze"], w: 9 },
  { a: "rap-album", b: "filthy-rich", dual: ["platinum cover", "ostentatious freeze"], w: 9 },
  { a: "rap-album", b: "gold", dual: ["gold chain cover", "hard specular"], w: 8 },
  { a: "rap-album", b: "iconic", dual: ["iconic cover freeze", "unforgettable frame"], w: 9 },
  { a: "rap-album", b: "bold", dual: ["bold cover authority", "decisive freeze"], w: 8 },
  { a: "rap-album", b: "disco70s", dual: ["disco cover heat", "mirror-ball flex"], w: 7 },
  { a: "rap-album", b: "triumphant", dual: ["champion cover pose", "unstoppable freeze"], w: 8 },
  { a: "rap-album", b: "diamond", dual: ["diamond-hand cover", "conviction freeze"], w: 8 },
  { a: "fish-lens", b: "hustle", dual: ["fisheye desk wrap", "RGB curve world"], w: 9 },
  { a: "fish-lens", b: "hex-pink", dual: ["pink fisheye flex", "curved HEX space"], w: 8 },
  { a: "fish-lens", b: "rap-album", dual: ["fisheye album myth", "bulging cover hero"], w: 9 },
  { a: "fish-lens", b: "disco70s", dual: ["disco fisheye floor", "mirror-ball curve"], w: 9 },
  { a: "fish-lens", b: "cyberpunk", dual: ["neon fisheye alley", "wet curve city"], w: 8 },
  { a: "fish-lens", b: "filthy-rich", dual: ["fisheye palace bulge", "wealth wraps the frame"], w: 7 },
  { a: "fish-lens", b: "sunkissed", dual: ["sun-kissed fisheye", "warm curve"], w: 7 },
  { a: "fish-lens", b: "legend", dual: ["fisheye legend bulge", "myth curves in"], w: 8 },
  { a: "hex-pink", b: "celebratory", dual: ["pink celebration", "HEX joy"], w: 9 },
  { a: "hex-pink", b: "community", dual: ["HEX welcoming pink", "together warmth"], w: 9 },
  { a: "hex-pink", b: "aspirational", dual: ["aspirational HEX", "campaign pink"], w: 8 },
  { a: "disco70s", b: "celebratory", dual: ["disco celebration", "mirror-ball joy"], w: 8 },
  { a: "effortless", b: "hex-pink", dual: ["effortless HEX", "natural pink poise"], w: 8 },
  { a: "prosperous", b: "gold", dual: ["prosperous gold", "settled abundance"], w: 8 },
  { a: "georgian", b: "velvet", dual: ["1820s velvet parlor", "theorem daylight"], w: 10 },
  { a: "georgian", b: "theorem", dual: ["parlor theorem craft", "cream pile"], w: 9 },
  { a: "victorian", b: "tinsel", dual: ["Victorian tinsel pane", "gaslight foil"], w: 9 },
  { a: "victorian", b: "pyrography", dual: ["poker-work parlor", "gaslight sear"], w: 8 },
  { a: "byzantine", b: "cloisonne", dual: ["mosaic enamel", "dome gold cells"], w: 9 },
  { a: "byzantine", b: "micromosaic", dual: ["tesserae basilica", "gold ground"], w: 9 },
  { a: "mughal", b: "marquetry", dual: ["pietra-dura cousin", "pavilion inlay"], w: 8 },
  { a: "renaissance", b: "encaustic", dual: ["palace wax panel", "tempera cousin"], w: 7 },
  { a: "egypt", b: "gold", dual: ["lapis gold court", "sun stone"], w: 8 },
  { a: "rome", b: "filthy-rich", dual: ["forum flex", "marble wealth"], w: 8 },
  { a: "gilded", b: "filthy-rich", dual: ["ballroom excess", "crystal flex"], w: 9 },
  { a: "belle-epoque", b: "celebratory", dual: ["café celebration", "poster joy"], w: 8 },
  { a: "1955", b: "wholesome", dual: ["diner warmth", "chrome welcome"], w: 8 },
  { a: "atomic", b: "high-key", dual: ["atomic bright", "starburst cheer"], w: 8 },
  { a: "memphis", b: "hex-pink", dual: ["Memphis HEX", "squiggle pink"], w: 9 },
  { a: "yacht", b: "old-money", dual: ["marina old money", "deck calm"], w: 8 },
  { a: "worldsfair", b: "aspirational", dual: ["expo aspiration", "invention wonder"], w: 9 },
  { a: "edo", b: "ukiyo", dual: ["Edo ukiyo street", "lantern ink"], w: 9 },
  { a: "tang", b: "radiant", dual: ["Tang radiance", "lacquer glow"], w: 7 },
  { a: "regency", b: "romantic", dual: ["ballroom romance", "candle mirrors"], w: 8 },
  { a: "kpop", b: "hex-pink", dual: ["HEX idol stage", "pink LED MV"], w: 10 },
  { a: "kpop", b: "kpop-led", dual: ["idol LED wall", "MV freeze"], w: 10 },
  { a: "kpop", b: "celebratory", dual: ["K-pop celebration", "choreo joy"], w: 9 },
  { a: "seoul-night", b: "neon", dual: ["Han River neon", "tower glow"], w: 9 },
  { a: "joseon", b: "hanbok", dual: ["hanbok court color", "palace silk"], w: 9 },
  { a: "tokyo-now", b: "hex-pink", dual: ["Shibuya HEX", "OLED pink"], w: 9 },
  { a: "showa", b: "neon", dual: ["Shōwa neon alley", "kissaten spill"], w: 9 },
  { a: "jpop90s", b: "pastel", dual: ["city-pop pastel", "TV soft"], w: 8 },
  { a: "kyoto", b: "sakura", dual: ["temple sakura", "moss calm"], w: 8 },
  { a: "edo", b: "sakura", dual: ["Edo sakura street", "lantern soft"], w: 8 },
  { a: "alpine", b: "alpine-green", dual: ["meadow yodel", "wood daylight"], w: 10 },
  { a: "alpine", b: "wholesome", dual: ["alpine welcome", "festival brass"], w: 9 },
  { a: "swiss-chalet", b: "cozy", dual: ["chalet cozy", "timber warm"], w: 9 },
  { a: "appalachia", b: "wholesome", dual: ["porch wholesome", "quilt welcome"], w: 8 },
  { a: "imperial-russia", b: "filthy-rich", dual: ["Winter Palace flex", "malachite gilt"], w: 9 },
  { a: "russian-folk", b: "khokhloma", dual: ["folk red-gold", "lacquer feast"], w: 10 },
  { a: "soviet-poster", b: "bold", dual: ["constructivist bold", "heroic geometry"], w: 8 },
  { a: "bollywood", b: "celebratory", dual: ["filmi celebration", "stage glitter"], w: 9 },
  { a: "carnival-br", b: "saturated", dual: ["samba saturate", "parade punch"], w: 9 },
  { a: "afrobeats", b: "ankara", dual: ["Lagos ankara", "club gold"], w: 9 },
  { a: "moroccan", b: "gold", dual: ["riad gold lantern", "zellige luxury"], w: 8 },
  { a: "greek-island", b: "aegean", dual: ["whitewash Aegean", "noon joy"], w: 9 },
  { a: "ottoman", b: "iznik", dual: ["Iznik court", "silk divan"], w: 9 },
  { a: "flamenco", b: "hex-pink", dual: ["flamenco HEX heat", "tablao pink"], w: 8 },
  { a: "nola", b: "celebratory", dual: ["second-line joy", "brass glitter"], w: 9 },
  { a: "velvet", b: "filthy-rich", dual: ["velvet palace", "plush wealth"], w: 9 },
  { a: "velvet", b: "hex-pink", dual: ["pink velvet pile", "HEX on plush"], w: 9 },
  { a: "velvet", b: "old-money", dual: ["parlor velvet", "heritage pile"], w: 8 },
  { a: "black-velvet", b: "hex-pink", dual: ["black velvet HEX", "kitsch glow pink"], w: 9 },
  { a: "black-velvet", b: "filthy-rich", dual: ["velvet flex", "carnival gold"], w: 8 },
  { a: "pyrography", b: "hustle", dual: ["burned desk myth", "poker-work grind"], w: 9 },
  { a: "pyrography", b: "legend", dual: ["burned legend panel", "wood-sear myth"], w: 8 },
  { a: "cyanotype", b: "mono", dual: ["blue sun-print", "tonal ghost"], w: 8 },
  { a: "cyanotype", b: "wholesome", dual: ["botanical cyanotype", "daylight wash"], w: 7 },
  { a: "tintype", b: "legend", dual: ["tintype legend", "metal-plate myth"], w: 8 },
  { a: "mezzotint", b: "iconic", dual: ["mezzotint icon", "velvet-black freeze"], w: 8 },
  { a: "reverse-glass", b: "radiant", dual: ["glass glow reverse", "backlit pane"], w: 8 },
  { a: "tinsel", b: "celebratory", dual: ["tinsel carnival", "foil celebration"], w: 8 },
  { a: "cloisonne", b: "gold", dual: ["enamel gold cells", "jewel wire"], w: 9 },
  { a: "micromosaic", b: "iconic", dual: ["tesserae icon", "stone portrait"], w: 8 },
  { a: "marquetry", b: "premium", dual: ["inlaid premium", "veneer craft"], w: 8 },
  { a: "lithophane", b: "radiant", dual: ["backlit porcelain", "glowing relief"], w: 9 },
  { a: "encaustic", b: "prosperous", dual: ["wax abundance", "fused calm"], w: 7 },
  { a: "scrimshaw", b: "diamond", dual: ["bone conviction", "inked resolve"], w: 7 },
  { a: "tole", b: "wholesome", dual: ["folk tin warmth", "scroll welcome"], w: 7 },
  { a: "sgraffito", b: "earth", dual: ["scratched earth", "slip reveal"], w: 7 },
  { a: "verdigris", b: "gold", dual: ["oxidized gold edge", "copper bloom"], w: 8 },
];

/** Families that fight when both dominate. */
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
