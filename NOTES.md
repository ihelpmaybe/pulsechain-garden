# Follow-ups

## Quality pass 2026-12-04 (this session)

Shipped locally (push when operator says):

- Grid uses `auto-fill` (wide desks fill width; was fixed 2-up)
- Shell max width raised (`--app-mwidth` → ~1760)
- Default list layout → **grid** (visual gallery first)
- Removed dead upstream SOL / pump.fun donate constants
- Favicon → garden mark SVG
- Links page: hub Lives (HSI, TV Guide, PulseTape, chart, Surveys); HEX Watch → Pages URL

Still open / later:

- Content title hygiene (duplicate “Car” etc.) — curation pass, not a dump
- Optional logo PNG delete pass (ask first)
- Teach stack siblings (Class deck / VRoid) — Hive ranks, not this peel

## Assets / logos (later)

Leave raster cleanup alone for now unless reopened.

When we reopen assets:

- Redundant PNG siblings under `data/logos/` already have WebP replacements (manifest prefers WebP).
- Optional delete candidates (only after an explicit pass):  
  `hex.png`, `hex-wordmark.png`, `hex-trezor.png`, `inc.png`, `provex.png`,  
  `pulsechain.png`, `pulsechain-wordmark.png`, `pulsex.png`, `pulsex-wordmark.png`,  
  `pulsex-trezor.png`
- Keep `data/logos/_src/` SVG sources.

## Structure

Done:

- Modular SPA (`js/*`, split CSS, Class `#/class`)
- Hell re-war 2026-12-03: assets tag crash fixed; theme switcher; footer honesty; SEO homepage
