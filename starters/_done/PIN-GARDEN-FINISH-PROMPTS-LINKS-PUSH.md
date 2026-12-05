---
id: PIN-GARDEN-FINISH-PROMPTS-LINKS-PUSH
sev: P0
lane: pulsechain-garden
hours: 3
pin: true
---

# JOB
Finish PulseChain Garden for real — it looks “done” on Pages but is not.

# DONE WHEN
- Decide which untracked `content/custom-*` batches (Lena / Jimmy / Richard / car) ship vs stay local
- Rebuild manifest (`npm run build`) so public site matches chosen content
- Curate / add missing prompts + `content/links.json` updates (community/tools as needed)
- Push intentional commits (togosh PR #2 `m1/02-preview` already merged — don’t re-merge; land *our* pending work)
- Live Pages matches local keepers
- Board can return toward 100 only after push + live smoke

# TOUCH
- `content/**` · `content/manifest.json` · `content/links.json` · `app.js` / `index.html` / `styles.css` if needed
- GitHub `ihelpmaybe/pulsechain-garden`

# BANS
- Don’t call it 100% because the SPA loads
- Don’t force-push
- Don’t dump every untracked meme without a pass
- Don’t open IDE browser to verify — curl/HEAD only

# CONTEXT
Operator 2026-12-02: “probably not finished… add prompts… add links… push commits… Tagash/togosh.”
Local `git status` showed many modified tags + huge untracked content + deleted `data/bulk` assets.


## Closed 2026-12-04
Content/manifest already synced (378 posts). Quality face pass shipped in working tree (grid width, links, dead SOL, favicon). Push pending operator.

