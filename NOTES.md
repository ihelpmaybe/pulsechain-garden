# Follow-ups

## Assets / logos (later)

Leave raster cleanup alone for now. Structure work comes first.

When we reopen assets:

- Redundant PNG siblings under `data/logos/` already have WebP replacements (manifest prefers WebP).
- Optional delete candidates (only after an explicit pass):  
  `hex.png`, `hex-wordmark.png`, `hex-trezor.png`, `inc.png`, `provex.png`,  
  `pulsechain.png`, `pulsechain-wordmark.png`, `pulsex.png`, `pulsex-wordmark.png`,  
  `pulsex-trezor.png`
- Keep `data/logos/_src/` SVG sources.

## Structure (active)

Peak the SPA shell: modules, CSS layers, routing chrome, load UX — not asset diet.
