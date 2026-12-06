# Contributing

## Setup

```bash
git clone https://github.com/ihelpmaybe/pulsechain-garden.git
cd pulsechain-garden
npm install
npm run build
npm run serve
```

Open http://127.0.0.1:4173

## Add a recipe

```bash
npm run new
```

Or create `content/<slug>/` with `title.md`, `tags.md`, `content.md` (optional `date.md`, `hero.md`, images), then `npm run build`.

## Checks

```bash
npm test
npm run sim:dials
```

## Style

- Keep the SPA modular under `js/` and `styles/`.
- Public copy stays professional — no operator diary in commits or UI.
- Not financial advice on money-adjacent surfaces.
