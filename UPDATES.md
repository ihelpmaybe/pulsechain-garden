# Updates (no silent upgrades)

House rule for PulseChain Garden and sibling apps:

1. **Deps** — exact pins in `package.json` (example: `"sharp": "0.35.6"`), committed lockfile, intentional upgrade PRs only.
2. **Product** — optional “update available” remind. User chooses when to take it.
3. **Forbidden** — silent install, force-reload that swaps code under the user, floating `^` / `~` ranges that auto-absorb unknown patches.

Why: auto-update is an attack surface (compromised release hits everyone at once).
