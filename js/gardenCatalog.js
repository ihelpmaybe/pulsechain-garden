/** Asset / style catalog labels and small render helpers. */

export const ASSET_TAG_SKIP = new Set([
  'custom', 'cutout', 'drop', 'asset', 'hex', 'meme', 'cosplay', 'sailor-venus',
  'richard-heart', 'retro', 'racing', 'fashion', 'burberry', 'nascar',
]);

const ASSET_CAT_ORDER = [
  'assets', 'memes', 'wallpapers', 'propaganda', 'logos', 'img-ref', 'hex', 'cutouts', 'bulk', 'batch', 'misc',
];

export const ASSET_CAT_LABEL = {
  assets: 'Assets',
  memes: 'Memes',
  wallpapers: 'Wallpapers',
  propaganda: 'Propaganda',
  logos: 'Logos',
  'img-ref': 'Img refs',
  hex: 'HEX',
  cutouts: 'Cutouts',
  bulk: 'Bulk memes',
  batch: 'Batch',
  misc: 'Misc',
};

export const assetUrl = (f) => `data/${f.split('/').map(encodeURIComponent).join('/')}`;
export const assetCatLabel = (c) => ASSET_CAT_LABEL[c] || c;
export const sortAssetCats = (cats) => [...cats].sort((a, b) => {
  const ia = ASSET_CAT_ORDER.indexOf(a);
  const ib = ASSET_CAT_ORDER.indexOf(b);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
});

export const STYLE_TYPE_META = {
  sref: { label: 'Sref', flag: '--sref' },
  profile: { label: 'Profile', flag: '--profile' },
  mood: { label: 'Moodboard', flag: '--profile' },
  style: { label: 'Style', flag: '' },
};

export const styleCode = (s) => {
  if (!s.code) return null;
  const flag = STYLE_TYPE_META[s.type]?.flag;
  return flag ? `${flag} ${s.code}` : s.code;
};

export const codeChip = (s, escapeHtml) => {
  const full = styleCode(s);
  return full
    ? `<button class="code-chip" data-copy-text="${escapeHtml(full)}" title="Copy ${escapeHtml(full)}">${escapeHtml(full)}</button>`
    : '';
};

export const typeBadge = (type, escapeHtml) =>
  `<span class="style-type style-type-${escapeHtml(type)}">${escapeHtml(STYLE_TYPE_META[type]?.label || type)}</span>`;

export function tagPill(tag, active, escapeHtml) {
  return `<button class="tag${active ? ' active' : ''}" data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`;
}

/** Deterministic pick per calendar day. */
export function pickPromptOfDay(prompts) {
  if (!Array.isArray(prompts) || prompts.length === 0) return null;
  const today = new Date();
  const key = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return prompts[hash % prompts.length];
}

const TAG_COLORS = [
  '#96a8ff', '#f43b52', '#3ddc5a', '#ffae00', '#e879f9',
  '#22d3ee', '#fb923c', '#a3e635', '#f472b6', '#34d399',
];

export function tagColorMap(posts) {
  const tags = [...new Set(posts.flatMap((p) => p.tags))].sort();
  const map = {};
  tags.forEach((t, i) => { map[t] = TAG_COLORS[i % TAG_COLORS.length]; });
  return map;
}
