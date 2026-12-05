# PULSECHAIN GARDEN

**https://ihelpmaybe.github.io/pulsechain-garden/**

Local fork of [prompt-site](https://github.com/egoprry/prompt-site) (the engine behind groypergarden.com), rebranded for **Richard Heart / HEX / PulseChain** image & video prompts. Not financial advice.

Static SPA. No framework. Drop folders in `content/`, run `npm run build`, serve.

## Quick start

```bash
npm install
npm run build
npm run serve
```

Opens at http://127.0.0.1:4173 (local preview serves the site shell, public JSON and raster images).

## Add a post

```bash
npm run new
```

Or manually create `content/<slug>/` with `title.md`, `tags.md`, `content.md` (plus optional `date.md`, `hero.md`, images). Then `npm run build`.

## Layout

| Path | What |
|---|---|
| `content/` | Prompt posts + `links.json` + `prompt-of-day.json` |
| `styles/` (catalog) | Midjourney sref/profile/mood entries |
| `styles/*.css` | Split site CSS (tokens, chrome, cards, views, overlays) |
| `data/` | Asset gallery images (logos as WebP) |
| `app.js` + `js/` | Modular SPA shell |
| `LICENSE` | MIT |

## Brand

- Name: **PULSECHAIN GARDEN**
- Accent: Pulse teal (`#00e5a8`)
- Upstream groyper content removed — seed only RH/Pulse starters

## Updates

**No silent upgrades.** Exact npm pins + intentional PRs. See [UPDATES.md](./UPDATES.md).

## Follow-ups

Asset/logo cleanup is deferred. See [NOTES.md](./NOTES.md). Active work is site structure.
