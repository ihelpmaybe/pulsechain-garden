# Look dials — Holiday engine (NEXT)

Status: **shipped 2026-12-04** — Holiday tab on `#/engine` (wraps main dials + `look-dials-holiday-engine.mjs`).

## JOB (when opened)

Ship `scripts/look-dials-holiday-engine.mjs` (+ thin UI toggle) that swaps or layers a **holiday pack** onto the main look-dials engine: Christmas, New Year’s, Easter, and every major holiday we can name — same assemble/avoid/dual/harmony shape as `look-dials-engine.mjs`.

## SHAPE

- **Wrap first:** extend the existing dials engine; do not invent a second prompt OS.
- Holiday = its own dial (or mode) with season/culture cues, colors, set dressing, and Avoid cheese (no plastic Santa spam unless asked).
- Keep aspirational / welcoming community energy (same mood law as main dials).

## Holiday thesaurus (seed — expand on build)

### Fixed-date / global-ish
Christmas · New Year’s Eve / Day · Easter · Halloween · Valentine’s · St. Patrick’s · Thanksgiving (US) · Día de Muertos · Diwali · Lunar New Year / CNY · Eid al-Fitr · Eid al-Adha · Hanukkah · Purim · Passover · Holi · Nowruz · Mid-Autumn · Obon · Songkran · Carnival / Mardi Gras · Juneteenth · Independence days (US / others as visual packs) · Mother’s / Father’s Day · Labor Day · Memorial Day · Veterans Day · Groundhog Day (playful) · April Fools (careful — fun not mean)

### Pulse / community adjacent
PulseChain birthday-style packs · HEX pink holiday overlays · “stake season” party (optional, only if operator wants crypto-calendar)

## Mechanism sketch

1. `HOLIDAY_POOL` — id · label · dual · set/lighting/color bias · family (`winter` / `spring` / `faith` / `national` / `folk`).
2. `assembleHoliday(state)` or `assemble(state, { holidayId })` — layers holiday SETTING + COLOR accents; does not trash style/mood.
3. UI: Holiday dropdown or dial mode next to Year; RNG redeal.
4. Sim: `sim-look-dials-holiday.mjs` once pack exists.
5. Ban list: depressing / horror-forward holiday frames unless operator unlocks; keep cheese out of positives (Avoid handles plastic decor fails).

## TOUCH (when building)

- `scripts/look-dials-engine.mjs` (import/share avoid + finish) **or** sibling `look-dials-holiday-engine.mjs` that imports shared packs
- `scripts/look-dials-ui.mjs` + `look-dials-mockup.html`
- `scripts/sim-look-dials.mjs` (or holiday twin)

## DONE WHEN

- [ ] Holiday pool covers the seed list above (expand further in same pass)
- [ ] Mockup can pick a holiday and the prompt shows concrete seasonal cues
- [ ] Sim green; no second wallet/TTS/stack invent

## NOT DOING tonight

Coding the engine, UI, or sim. This file is the queue ticket.
