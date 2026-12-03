/** List filtering for recipes. */

export const IDENTITY_TAGS = new Set(['jimmy', 'lena', 'richard', 'richard-heart', 'helena', 'car', 'rhpepe']);

export function isIdentityTagged(p) {
  const tags = (p.tags || []).map((t) => String(t).toLowerCase());
  if (tags.some((t) => IDENTITY_TAGS.has(t))) return true;
  const title = String(p.title || '').toLowerCase();
  return /\bjimmy\b|\blena\b|\brichard\b/.test(title);
}

export function filteredPosts(posts, state) {
  const q = state.q.trim().toLowerCase();
  let result = posts.filter((p) => {
    if (state.tag === '__untagged__') {
      if (isIdentityTagged(p)) return false;
    } else if (state.tag && !p.tags.includes(state.tag)) {
      return false;
    }
    if (q) {
      const haystack = `${p.title}\n${p.content}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const cmp = {
    'date-desc': (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title),
    'date-asc': (a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title),
    'title-asc': (a, b) => a.title.localeCompare(b.title),
    'title-desc': (a, b) => b.title.localeCompare(a.title),
  }[state.sort] || (() => 0);

  return result.sort(cmp);
}
