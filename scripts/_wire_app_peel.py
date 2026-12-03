"""Replace inlined helpers in app.js with imports from peeled modules."""
from pathlib import Path
import re

path = Path(__file__).resolve().parents[1] / "app.js"
t = path.read_text(encoding="utf-8")

old = """import { createViews } from './js/views.js';
import { syncNav } from './js/navChrome.js';"""
new = """import { createViews } from './js/views.js';
import { syncNav } from './js/navChrome.js';
import { readHash, listHashFromControls } from './js/hash.js';
import { createPostCards } from './js/postCards.js';
import { filteredPosts as filterPosts, isIdentityTagged } from './js/filters.js';"""
if old not in t:
    raise SystemExit("import anchor missing")
t = t.replace(old, new, 1)

anchor = "  const flashButton = (btn, ok) => flashButtonDom(btn, ok, ICONS);\n\n  const views = createViews"
if anchor not in t:
    # already has cards?
    if "createPostCards" in t:
        print("cards already wired")
    else:
        raise SystemExit("flashButton/views anchor missing")
else:
    factory = """  const flashButton = (btn, ok) => flashButtonDom(btn, ok, ICONS);

  const cards = createPostCards({
    getPosts: () => posts,
    isFin, isMult, imageUrl, thumbUrl, escapeHtml, ICONS,
  });
  const {
    imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
    promptText, resourceCount, resourceBadge, cardHero,
    getSourceLabel, authorLink, postOrder,
  } = cards;

  const views = createViews"""
    t = t.replace(anchor, factory, 1)
    print("inserted cards factory")

# Remove old imagePairs through postOrder (before windowed list)
pat = r"\n  /\* A cutout and its source photo\.[\s\S]*?const postOrder = \(\) =>\n    \[\.\.\.posts\]\.sort\(\(a, b\) => b\.date\.localeCompare\(a\.date\) \|\| a\.title\.localeCompare\(b\.title\)\);\n\n  /\* ------------------------------------------- windowed list rendering \*/"
t2, n = re.subn(pat, "\n  /* ------------------------------------------- windowed list rendering */", t, count=1)
print("removed postCards block", n)
if n != 1 and "function imagePairs" in t2:
    raise SystemExit("postCards block pattern failed")
t = t2

# Remove local readHash; rewrite writeListHash
if "function readHash()" in t:
    pat = r"\n  function readHash\(\) \{[\s\S]*?\n  \}\n\n  function writeListHash\(\) \{[\s\S]*?\n  \}\n"
    repl = """
  function writeListHash() {
    const next = listHashFromControls({
      q: els.search.value,
      tag: els.tag.value,
      sort: els.sort.value,
    });
    if (location.hash !== next) history.replaceState(null, '', next);
    renderRoute();
  }

"""
    t2, n = re.subn(pat, repl, t, count=1)
    print("replaced hash", n)
    if n != 1:
        raise SystemExit("hash pattern failed")
    t = t2

# Replace identity + filteredPosts
if "const IDENTITY_TAGS" in t:
    pat = r"\n  /\* Identity labels from the naming pass[^\n]*\n  const IDENTITY_TAGS = new Set\(\[[^\]]+\]\);\n  const isIdentityTagged = \(p\) => \{[\s\S]*?\n  \};\n\n  function filteredPosts\(state\) \{[\s\S]*?return result\.sort\(cmp\);\n  \}\n"
    repl = """
  const filteredPosts = (state) => filterPosts(posts, state);

"""
    t2, n = re.subn(pat, repl, t, count=1)
    print("replaced filters", n)
    if n != 1:
        # looser fallback
        start = t.find("  /* Identity labels from the naming pass")
        end = t.find("  /* ------------------------------------------------------------ rendering */")
        if start < 0 or end < 0:
            raise SystemExit("filters fallback markers missing")
        t = t[:start] + "  const filteredPosts = (state) => filterPosts(posts, state);\n\n" + t[end:]
        print("replaced filters via markers")
    else:
        t = t2

path.write_text(t, encoding="utf-8")
print("app.js lines", len(t.splitlines()))
print("has createPostCards", "createPostCards" in t)
print("has local readHash", "function readHash()" in t)
print("has IDENTITY_TAGS", "IDENTITY_TAGS" in t)
