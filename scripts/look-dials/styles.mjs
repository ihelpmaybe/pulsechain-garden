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
