# PulseChain Garden

**https://ihelpmaybe.github.io/pulsechain-garden/**

Static gallery of image and video **prompt recipes** for Richard Heart / HEX / PulseChain. Fork of [prompt-site](https://github.com/egoprry/prompt-site). Not financial advice.

No app server. No wallet connect. Look dials (`#/engine`) run in the browser only.

## Quick start

```bash
git clone https://github.com/ihelpmaybe/pulsechain-garden.git
cd pulsechain-garden
npm install
npm run build
npm run serve
```

Opens at http://127.0.0.1:4173

## Add a recipe

```bash
npm run new
```

Or create `content/<slug>/` with `title.md`, `tags.md`, `content.md` (optional `date.md`, `hero.md`, images), then `npm run build`.

## Layout

| Path | What |
|---|---|
| `content/` | Prompt posts + `links.json` + `prompt-of-day.json` |
| `styles/` (catalog) | Midjourney sref/profile/mood entries |
| `styles/*.css` | Site CSS |
| `data/` | Asset gallery images |
| `app.js` + `js/` | Modular SPA shell |
| `teach/` | Course, speech, slides path |
| `LICENSE` | MIT |

## Image quality (hard)

Garden is an image product. **Originals** and remaster **img-ref** frames stay full-quality masters.

- Do **not** run `npm run images` / `optimize-images.mjs` in a way that re-encodes those masters to lossy WebP.
- Tags `upscale-source`, `preserve-quality`, and `upscale` (`img-ref/` only) are a quality lock: optimize builds thumbs only and leaves masters alone.
- Gallery walls may use small thumbs; **download / lightbox = the real file**.

## Brand

- Public name: **PulseChain Garden** (wordmark may render as `PULSECHAIN GARDEN`)
- Visit / analytics slug: `garden`
- Accent: Pulse teal (`#00e5a8`)

## Teach

See [teach/COURSE.md](./teach/COURSE.md). Rebuild slides from the vault `presentations/` deck builder when maintainers update the class.

## Updates

**No silent upgrades.** Exact npm pins + intentional PRs. See [UPDATES.md](./UPDATES.md).

## Security

See [SECURITY.md](./SECURITY.md). Contributions: [CONTRIBUTING.md](./CONTRIBUTING.md).
