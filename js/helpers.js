/** Shared escaping, dates, icons, and image URL helpers. */

export const escapeHtml = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const formatDate = (iso) => {
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export const imageUrl = (post, file) =>
  `content/${encodeURIComponent(post.id)}/${file.split('/').map(encodeURIComponent).join('/')}`;

export const thumbUrl = (post, file) => {
  const parts = file.split('/');
  const name = parts.pop();
  return imageUrl(post, [...parts, 'thumbs', name].join('/'));
};

export const isFin = (file) => /^fin/i.test(file);
export const isMult = (file) => /^mult/i.test(file);

export const ICONS = {
  download: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v8m0 0l3.2-3.2M8 10L4.8 6.8M3 13.5h10"/></svg>',
  copy: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5"/></svg>',
  fail: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  image: '<svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1.5"/><circle cx="6" cy="6.5" r="0.5" fill="currentColor"/><path d="M14 10.5L11 7.5l-5 5"/></svg>',
  chevronDown: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>',
  chevronUp: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10l4-4 4 4"/></svg>',
};

/** Gallery thumb openable by keyboard (Enter/Space via app.js). */
export const lightboxAttrs = (i) =>
  `data-lightbox="${i}" tabindex="0" role="button" aria-label="Open image ${i + 1}"`;

export const downloadIconBtn = (href, sm) =>
  `<a class="btn${sm ? ' btn-sm' : ''} btn-icon" href="${href}" download aria-label="Download image" title="Download">${ICONS.download}</a>`;

export const copyIconBtn = (src, sm) =>
  `<button class="btn${sm ? ' btn-sm' : ''} btn-icon" data-copy-img="${src}" aria-label="Copy image" title="Copy">${ICONS.copy}</button>`;
