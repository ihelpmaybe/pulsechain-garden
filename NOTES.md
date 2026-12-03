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

Done recently:
- `js/hash.js`, `js/postCards.js`, `js/filters.js`, `js/navChrome.js`, `js/viewKit.js`, `js/routes.js`
- Class is `#/class` (nav + footer), lesson chrome on that route
- View peel leaks fixed (`PAGE_SIZE`, `REF_SECTIONS`, `isIdentityTagged`, `openLightbox`, dead `save()`)
- Empty states + scrollable mobile nav
- `app.js` is wire + events, not the whole SPA

Still open:
- Further slim mega-destructure in `viewsAssets` / `viewsPages` (posts already slim)
- Theme switcher UI for iris/paper tokens
