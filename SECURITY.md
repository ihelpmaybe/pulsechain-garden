# Security

PulseChain Garden is a **static** site (HTML/CSS/JS + content). There is no app server, wallet connect, or tip relay in this product.

## Report

Email or open a private GitHub security advisory on [ihelpmaybe/pulsechain-garden](https://github.com/ihelpmaybe/pulsechain-garden) for vulnerability reports.

## Scope

In scope: XSS in the SPA shell, path traversal in the local preview server (`npm run serve`), supply-chain issues in pinned npm deps.

Out of scope: third-party image hosts, generator tools you paste prompts into, social links on the Links page.

## Practice

- Exact dependency pins; Dependabot PRs are reviewed — never automerged.
- Local preview refuses private paths and non-GET write methods (see `tests/preview-security.test.mjs`).
- Do not commit secrets, seeds, or `.env` files.
