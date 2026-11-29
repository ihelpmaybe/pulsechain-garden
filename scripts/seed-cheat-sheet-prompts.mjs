/**
 * One-shot: seed Midjourney cheat-sheet posts (styles & aesthetics).
 * Safe to re-run — skips folders that already exist.
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const CONTENT = path.resolve(import.meta.dirname, '..', 'content');
const STYLES = path.resolve(import.meta.dirname, '..', 'styles');
const TODAY = '2026-11-29';

const posts = [
  {
    id: 'mj-cinematic-anamorphic-1',
    title: 'Cinematic anamorphic — night window',
    tags: ['midjourney', 'cinematic', 'film', 'anamorphic', 'cheat-sheet'],
    prompt: `35mm anamorphic film still, 2.39:1 frame, deep cobalt night exterior, silhouette at a rain-streaked window looking over a teal-lit city, crushed blacks, heavy fine grain, subtle lens dirt, soft halation on highlights, teal and magenta grade, no text, no logos --ar 21:9 --stylize 180 --v 7 --style raw`,
    notes: [
      'Teach the stack: aspect + grade + lens flaws + raw.',
      'Swap the city for a PulseChain skyline or HEX billboard in the distance.',
      'Attach a face `--cref` / img-ref if you need a specific person in the silhouette.',
    ],
  },
  {
    id: 'mj-editorial-fashion-1',
    title: 'Editorial fashion — teal studio',
    tags: ['midjourney', 'editorial', 'fashion', 'studio', 'cheat-sheet'],
    prompt: `high-fashion editorial studio portrait, sculptural black tailored suit, single hard teal key from camera-left, deep void backdrop, razor catchlights, fashion-magazine crop, 105mm, f/8, clinical sharpness, subtle film grain, luxury campaign energy, no logos, no text --ar 4:5 --stylize 220 --v 7 --style raw`,
    notes: [
      'Hard single-source light + void = instant “campaign” look.',
      'Lock face with references if casting RH / a specific model.',
      'Try swapping teal for gold for a HEX-forward grade.',
    ],
  },
  {
    id: 'mj-oil-baroque-1',
    title: 'Baroque oil — hexagonal halo',
    tags: ['midjourney', 'oil-painting', 'baroque', 'classical', 'cheat-sheet'],
    prompt: `baroque oil painting on cracked canvas, chiaroscuro like Caravaggio, figure lit by a warm candle against black, hexagonal gold-leaf halo motif in the background, thick impasto brushwork, varnish bloom, museum gallery lighting, historical masterpiece energy, no modern text --ar 3:4 --stylize 350 --v 7`,
    notes: [
      'Impasto + cracked varnish sells “real painting,” not a filter.',
      'Hex halo is the Pulse/HEX wink without screaming crypto.',
      'Lower `--stylize` if faces get too painterly-generic.',
    ],
  },
  {
    id: 'mj-anime-cel-1',
    title: 'Anime cel — Pulse night ride',
    tags: ['midjourney', 'anime', 'cel', 'illustration', 'cheat-sheet'],
    prompt: `1990s anime cel look, clean lineart, flat cel shading, night city highway with teal neon Pulse-style signage, character on a motorcycle, wind in coat, screentone sky, film-dust overlay, Studio Ghibli-adjacent restraint mixed with Akira energy, no watermarks, no logos --ar 16:9 --stylize 200 --v 7`,
    notes: [
      'Name eras (“1990s anime cel”) beats vague “anime style.”',
      'Screentone + dust = print authenticity.',
      'Good for community GIFs / short video key art.',
    ],
  },
  {
    id: 'mj-cyber-pulse-city-1',
    title: 'Cyber Pulse city — wet asphalt',
    tags: ['midjourney', 'cyberpunk', 'city', 'neon', 'pulsechain', 'cheat-sheet'],
    prompt: `cyberpunk megacity at night, wet asphalt mirror reflections, towering teal and magenta neon, hexagonal LED billboards reading PULSE in the far distance, dense aerial traffic light trails, anamorphic blue flares, volumetric fog, Blade Runner restraint not cartoon, ultra detailed architecture, no readable small text --ar 16:9 --stylize 250 --v 7 --style raw`,
    notes: [
      '“Restraint not cartoon” fights Midjourney neon soup.',
      'Put brand words far / soft so they don’t become gibberish type.',
      'Pair with mood-pulse-teal for a consistent grade across a set.',
    ],
  },
  {
    id: 'mj-brutalist-monument-1',
    title: 'Brutalist monument — HEX tower',
    tags: ['midjourney', 'brutalism', 'architecture', 'monument', 'cheat-sheet'],
    prompt: `monumental brutalist concrete tower shaped like a honeycomb hexagon rising from fog, overcast sky, cold green-teal rim light on wet concrete, human scale tiny figures at base, Hasselblad medium-format look, high microcontrast, architectural photography, no signage --ar 9:16 --stylize 150 --v 7 --style raw`,
    notes: [
      'Tiny figures = scale for free.',
      'Overcast + wet concrete reads more premium than blue-sky CGI.',
      'Portrait AR works as phone wallpapers / Stories.',
    ],
  },
  {
    id: 'mj-product-hex-chrome-1',
    title: 'Product chrome — liquid HEX',
    tags: ['midjourney', 'product', 'chrome', 'still-life', 'hex', 'cheat-sheet'],
    prompt: `studio product photography, liquid teal chrome hexagonal sculpture on a matte black pedestal, softbox reflections, subtle hex-lattice caustics on the floor, commercial still life, 100mm macro, f/11, razor focus, luxury tech object, no text, no logos --ar 1:1 --stylize 120 --v 7 --style raw`,
    notes: [
      'Low stylize keeps materials believable.',
      'Square crop = perfect avatar / profile / OpenGraph tile.',
      'Iterate with gold chrome for HEX-max energy.',
    ],
  },
  {
    id: 'mj-street-flash-1',
    title: 'Street flash — 2003 point-and-shoot',
    tags: ['midjourney', 'street', 'flash', 'documentary', 'cheat-sheet'],
    prompt: `2003 point-and-shoot flash photograph, harsh direct on-camera flash, night sidewalk, teal storefront neon behind the subject, slight red-eye risk, disposable-camera color cast, imperfect framing, candid documentary energy, ISO noise, no filters look, no text --ar 4:5 --stylize 80 --v 7 --style raw`,
    notes: [
      'Low stylize + era cue = the “real phone dump” aesthetic influencers chase.',
      'Imperfect framing is a feature — say it.',
      'Attach refs if you need a real face under the flash.',
    ],
  },
  {
    id: 'mj-ukiyo-e-pulse-1',
    title: 'Ukiyo-e — teal wave Pulse',
    tags: ['midjourney', 'ukiyo-e', 'woodblock', 'illustration', 'cheat-sheet'],
    prompt: `Japanese ukiyo-e woodblock print, great teal wave cresting around a hexagonal sun seal, Edo-period pigment limited palette, visible woodgrain, handmade washi texture, Hokusai-adjacent composition, traditional flat perspective, no modern logos, no English text --ar 3:2 --stylize 400 --v 7`,
    notes: [
      'Limited palette + washi texture sells the print medium.',
      'Hex sun seal = Pulse/HEX without crypto clichés.',
      'High stylize works better for historical media than for photos.',
    ],
  },
  {
    id: 'mj-swiss-poster-hex-1',
    title: 'Swiss poster — HEX type',
    tags: ['midjourney', 'swiss', 'poster', 'typography', 'hex', 'cheat-sheet'],
    prompt: `International Typographic Style poster, massive geometric sans letters spelling HEX filling the frame edge to edge, black field outside the letterforms, inside the letters a teal circuit lattice and gold filaments, strict grid, generous negative space outside the type only, risograph grain, modern finance sacral aesthetic, no extra text --ar 3:4 --stylize 500 --v 7 --style raw`,
    notes: [
      'Letter-as-window is a Groyper-Garden classic — teach it here for Pulse.',
      'Try PULSE / PLS / STAKE as alternate stacks.',
      'Works as banners, thumbnails, X headers.',
    ],
  },
  {
    id: 'mj-dark-fantasy-1',
    title: 'Dark fantasy — hex cathedral',
    tags: ['midjourney', 'fantasy', 'cathedral', 'epic', 'cheat-sheet'],
    prompt: `dark fantasy cathedral interior, colossal hexagonal rose window glowing pulse-teal, incense haze beams, wet stone, distant hooded pilgrim, epic scale, volumetric god-rays, ARRI Alexa cinematic grade, desaturated except teal accents, no readable scripture --ar 9:16 --stylize 280 --v 7`,
    notes: [
      'Desaturate everything except the brand accent — instant identity.',
      'One tiny figure sells awe.',
      'Great vertical for Reels / TikTok covers.',
    ],
  },
  {
    id: 'mj-watercolor-ink-1',
    title: 'Watercolor ink — Pulse sketch',
    tags: ['midjourney', 'watercolor', 'ink', 'sketch', 'cheat-sheet'],
    prompt: `loose watercolor and ink sketch on cold-press paper, teal washes blooming into soft edges, ink contour of a hexagonal heart motif, visible paper tooth, paint blooms and granulation, travel-journal aesthetic, unfinished elegant, no digital UI --ar 4:5 --stylize 300 --v 7`,
    notes: [
      'Name the paper (“cold-press”) — models respond to medium cues.',
      '“Unfinished elegant” stops over-rendering.',
      'Soft aesthetic for gentler community posts.',
    ],
  },
  {
    id: 'mj-synthwave-pulse-1',
    title: 'Synthwave — Pulse sunset grid',
    tags: ['midjourney', 'synthwave', 'retro', '80s', 'pulsechain', 'cheat-sheet'],
    prompt: `1980s synthwave album cover, chrome hexagonal sun setting over a neon grid ocean, teal and magenta sky bands, VHS tracking lines, soft CRT bloom, Outrun energy, clean centered composition, subtle film grain, no artist name text --ar 1:1 --stylize 320 --v 7`,
    notes: [
      'Album-cover framing = usable profile art.',
      'VHS + CRT cues beat generic “retro.”',
      'Square crop for playlists / community avatars.',
    ],
  },
  {
    id: 'mj-macro-teal-crystal-1',
    title: 'Macro crystal — teal lattice',
    tags: ['midjourney', 'macro', 'abstract', 'crystal', 'cheat-sheet'],
    prompt: `extreme macro photograph of a teal crystal lattice, hexagonal facets catching rim light, shallow depth of field, black void background, scientific beauty, focus stacking look, microscopic jewelry energy, no text --ar 1:1 --stylize 100 --v 7 --style raw`,
    notes: [
      'Abstract macros make great “brand textures” and backgrounds.',
      'Low stylize keeps it photographic.',
      'Use as style-ref plates for other scenes.',
    ],
  },
  {
    id: 'mj-comic-halftone-1',
    title: 'Comic halftone — Pulse panel',
    tags: ['midjourney', 'comic', 'halftone', 'graphic', 'cheat-sheet'],
    prompt: `vintage comic book panel, bold black ink outlines, CMYK halftone dots, teal speed lines, hero silhouette leaping across a hexagonal city skyline, Ben-Day dots, slight misregistration, 1970s newsprint texture, dynamic foreshortening, no speech balloons --ar 3:4 --stylize 260 --v 7`,
    notes: [
      'Misregistration + newsprint = print authenticity.',
      'Skip balloons unless you want gibberish letters.',
      'Great for meme-adjacent posts that still look designed.',
    ],
  },
  {
    id: 'mj-howto-stack-1',
    title: 'How to stack a Midjourney prompt',
    tags: ['midjourney', 'howto', 'cheat-sheet', 'beginner'],
    prompt: `[SUBJECT + action], [SETTING], [LIGHTING], [LENS / CAMERA], [FILM / MEDIUM CUES], [COLOR GRADE], [MOOD], [AVOID: text, logos, watermark] --ar [RATIO] --stylize [80-350] --v 7 --style raw`,
    notes: [
      'This is the cheat sheet order — fill brackets, don’t dump adjectives.',
      'Photo looks: stylize 80–180 + `--style raw`. Illustrated looks: 250–500.',
      'Always say what to avoid (text/logos) — MJ loves inventing trash type.',
      'PulseGarden tip: pick ONE accent color (teal or gold) and desaturate the rest.',
    ],
  },
];

const moods = [
  {
    id: 'mood-gold-hex-1',
    title: 'Gold HEX grade',
    tags: ['mood', 'hex', 'gold', 'grade'],
    code: 'warm gold key light, deep black negative fill, subtle hex-lattice bokeh, fine film grain, desaturated midtones, luxury finance grade, no cyan cast',
    notes: 'Swap teal for HEX-forward gold. Pair with product or portrait prompts.',
  },
  {
    id: 'mood-vhs-night-1',
    title: 'VHS night grade',
    tags: ['mood', 'vhs', 'night', 'retro'],
    code: 'VHS tracking lines, soft CRT bloom, crushed blacks, teal-magenta push, slight chromatic aberration, 1980s night camcorder energy',
    notes: 'Drop into synthwave / street / city prompts for instant era lock.',
  },
  {
    id: 'mood-museum-oil-1',
    title: 'Museum oil grade',
    tags: ['mood', 'oil', 'museum', 'classical'],
    code: 'cracked varnish, warm gallery spot, cool shadow falloff, visible canvas weave, antique glaze, Old Master museum lighting',
    notes: 'Append to any figurative prompt to force painting medium.',
  },
];

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function writePost(post) {
  const dir = path.join(CONTENT, post.id);
  if (await exists(dir)) {
    console.log(`  skip ${post.id} (exists)`);
    return;
  }
  await mkdir(dir, { recursive: true });
  await mkdir(path.join(dir, 'style-ref'), { recursive: true });
  await mkdir(path.join(dir, 'img-ref'), { recursive: true });
  await mkdir(path.join(dir, 'omni-ref'), { recursive: true });
  await writeFile(path.join(dir, 'title.md'), `${post.title}\n`);
  await writeFile(path.join(dir, 'tags.md'), `${post.tags.join('\n')}\n`);
  await writeFile(path.join(dir, 'date.md'), `${TODAY}\n`);
  await writeFile(path.join(dir, 'hero.md'), 'center\n');
  const notes = post.notes.map((n) => `- ${n}`).join('\n');
  await writeFile(
    path.join(dir, 'content.md'),
    `## Prompt\n\n\`\`\`\n${post.prompt}\n\`\`\`\n\n## Notes\n\n${notes}\n`,
  );
  console.log(`  + ${post.id}`);
}

async function writeMood(mood) {
  const dir = path.join(STYLES, mood.id);
  if (await exists(dir)) {
    console.log(`  skip style ${mood.id}`);
    return;
  }
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'title.md'), `${mood.title}\n`);
  await writeFile(path.join(dir, 'tags.md'), `${mood.tags.join('\n')}\n`);
  await writeFile(path.join(dir, 'code.md'), `${mood.code}\n`);
  await writeFile(path.join(dir, 'notes.md'), `${mood.notes}\n`);
  console.log(`  + style ${mood.id}`);
}

console.log('Seeding cheat-sheet prompts…');
for (const p of posts) await writePost(p);
console.log('Seeding mood styles…');
for (const m of moods) await writeMood(m);
console.log('Done. Run: npm run manifest');
