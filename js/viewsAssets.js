/** Garden SPA views — Assets. */

import { makeUse } from './viewKit.js';
import { IDENTITY_TAGS } from './filters.js';

const MEME_CATS = new Set(['memes', 'bulk', 'batch']);
const hasTag = (p, tag) => (p.tags || []).includes(tag);

export function createAssetsViews(getEnv) {
  const use = makeUse(getEnv);

  function renderAssets(mode) {
    const e = use();
    const {
      app, posts, assets, setHTML, escapeHtml, imageUrl, thumbUrl, isFin,
      downloadIconBtn, copyIconBtn, lightboxAttrs, MARK_NAMES, brandOf, dimAttrs,
      imagePairs, assetUrl, assetCatLabel, sortAssetCats, picked,
    } = e;
  const memePage = mode === 'memes';
  const cutoutPage = mode === 'cutouts';
  const promoPage = mode === 'propaganda';
  const logoPage = mode === 'logos';
  const originalPage = mode === 'originals';
  const upscalePage = mode === 'upscales';
  const wallpaperPage = mode === 'wallpapers';
  const platesPage = mode === 'assets';
  const wallpaperKind = (file) => {
    const f = String(file || '');
    if (f.includes('/phone/')) return 'phone';
    if (f.includes('/desktop/')) return 'desktop';
    return '';
  };
  const wallpaperRank = (a) => {
    const k = wallpaperKind(a.file);
    return k === 'phone' ? 0 : k === 'desktop' ? 1 : 2;
  };
  // Upscales page = remaster frames (img-ref). Plates get the transparent fins from those packs.
  // Originals = remaster source photos (tag upscale-source).
  const upscalePacks = posts.filter((p) => hasTag(p, 'upscale'));
  const sourcePacks = posts.filter((p) => hasTag(p, 'upscale-source'));
  const publicAsset = (a) => a && a.category && !String(a.category).startsWith('_');
  // Plates = content cutout stacks only. data/cutouts is a second warehouse with
  // zero hash overlap, so including it doubles the wall (~+64) — leave it off the public face.
  const pool = cutoutPage || platesPage
    ? []
    : wallpaperPage
      ? assets.filter((a) => publicAsset(a) && a.category === 'wallpapers')
      : promoPage
        ? assets.filter((a) => publicAsset(a) && (a.category === 'propaganda' || a.category === 'logos'))
        : logoPage
          ? assets.filter((a) => publicAsset(a) && a.category === 'logos')
          : originalPage || upscalePage
            ? []
            : assets.filter((a) => publicAsset(a) && MEME_CATS.has(a.category) === memePage && a.category !== 'propaganda' && a.category !== 'logos' && a.category !== 'wallpapers');
  const categories = wallpaperPage
    ? ['phone', 'desktop'].filter((k) => pool.some((a) => wallpaperKind(a.file) === k))
    : sortAssetCats([...new Set(pool.map((a) => a.category))]);
  if (memePage || mode === 'assets' || promoPage || originalPage || upscalePage) e.assetCategoryFilter = '';
  if (e.assetCategoryFilter && !categories.includes(e.assetCategoryFilter)) e.assetCategoryFilter = '';
  // Phone → desktop order so data-lightbox indices match the on-screen sections
  // (manifest walks desktop/ before phone/ alphabetically).
  const list = (wallpaperPage
    ? (e.assetCategoryFilter
      ? pool.filter((a) => wallpaperKind(a.file) === e.assetCategoryFilter)
      : pool)
    : (e.assetCategoryFilter ? pool.filter((a) => a.category === e.assetCategoryFilter) : pool)
  ).slice().sort((a, b) => (
    wallpaperPage
      ? (wallpaperRank(a) - wallpaperRank(b) || a.file.localeCompare(b.file))
      : 0
  ));

  const showPairs = (cutoutPage || mode === 'assets') && !e.assetCategoryFilter;
  const pairEnds = [];
  const pairHashes = new Set();
  const pairRecords = showPairs ? imagePairs().map((pair) => {
    const sourcePost = posts.find((x) => x.id === pair.asset.post);
    const cutoutPost = posts.find((x) => x.id === pair.cutout.post);
    if (!sourcePost || !cutoutPost) return null;
    return { pair, sourcePost, cutoutPost };
  }).filter(Boolean) : [];
  const personTags = (post) => (post.tags || []).filter((t) => IDENTITY_TAGS.has(t) && t !== 'richard-heart');
  const pairedIds = new Set(pairRecords.flatMap((r) => [r.cutoutPost.id, r.sourcePost.id]));
  // Unpaired cutout fins (no matching original) still belong on Plates — no corner peek.
  // Identity-only solos without cutout stay off Plates.
  const soloRecords = [];
  if (showPairs) {
    const pairedFinKeys = new Set(
      pairRecords.map((r) => `${r.cutoutPost.id}/${r.pair.cutout.file}`),
    );
    for (const p of posts) {
      if ((p.tags || []).includes('meme') || (p.tags || []).includes('odd')) continue;
      if ((p.tags || []).includes('upscale') || (p.tags || []).includes('upscale-source')) continue;
      const isCutout = (p.tags || []).includes('cutout') || /cutout/i.test(p.id || '');
      if (!isCutout) continue;
      for (const file of (p.images || []).filter((f) => isFin(f) && !f.includes('/'))) {
        if (pairedFinKeys.has(`${p.id}/${file}`)) continue;
        soloRecords.push({ post: p, file });
      }
    }
  }
  const assetTags = [...new Set([
    ...pairRecords.flatMap((r) => personTags(r.cutoutPost)),
    ...soloRecords.flatMap((r) => personTags(r.post)),
  ])].filter((t) => t !== 'richard-heart').sort();
  const memePosts = memePage ? posts.filter((p) => (p.tags || []).includes('meme') && (p.images || []).some((f) => !f.includes('/'))) : [];
  const upscaleFrames = upscalePage
    ? upscalePacks.flatMap((p) => {
      const refs = ((p.refs && p.refs['img-ref']) || []);
      if (refs.length) {
        return refs.map((name) => ({ post: p, file: `img-ref/${name}` }));
      }
      return (p.images || [])
        .filter((f) => !isFin(f) && !String(f).includes('/'))
        .map((f) => ({ post: p, file: f }));
    })
    : [];
  const originalPlates = originalPage
    ? sourcePacks.flatMap((p) => {
      const refs = ((p.refs && p.refs['img-ref']) || []).map((f) => ({ post: p, file: `img-ref/${f}` }));
      const roots = (p.images || [])
        .filter((f) => !isFin(f) && !String(f).includes('/'))
        .map((f) => ({ post: p, file: f }));
      return [...refs, ...roots];
    })
    : [];
  const memeTags = [...new Set(memePosts.flatMap((p) => personTags(p)))].sort();
  if (memePage && e.assetTagFilter && e.assetTagFilter !== 'untagged' && !memeTags.includes(e.assetTagFilter)) e.assetTagFilter = '';
  if (!memePage && e.assetTagFilter && e.assetTagFilter !== 'untagged' && !assetTags.includes(e.assetTagFilter)) e.assetTagFilter = '';
  const personOn = mode === 'assets' && e.assetTagFilter && e.assetTagFilter !== 'untagged';
  const untaggedOn = mode === 'assets' && e.assetTagFilter === 'untagged';
  const shownPairs = personOn
    ? pairRecords.filter((r) => (r.cutoutPost.tags || []).includes(e.assetTagFilter))
    : untaggedOn
      ? pairRecords.filter((r) => !personTags(r.cutoutPost).length)
      : pairRecords;
  const shownSolos = personOn
    ? soloRecords.filter((r) => (r.post.tags || []).includes(e.assetTagFilter))
    : untaggedOn
      ? []
      : soloRecords;
  const pairCards = shownPairs.map((r) => {
    const { pair, sourcePost, cutoutPost } = r;
    const sourceSrc = imageUrl(sourcePost, pair.asset.file);
    const cutoutSrc = imageUrl(cutoutPost, pair.cutout.file);
    const sourceHash = sourcePost.hashes?.[pair.asset.file];
    const cutoutHash = cutoutPost.hashes?.[pair.cutout.file];
    if (sourceHash) pairHashes.add(sourceHash);
    if (cutoutHash) pairHashes.add(cutoutHash);
    const cutoutI = pairEnds.length;
    pairEnds.push(cutoutSrc, sourceSrc);
    return `
    <figure class="masonry-item pair-stack" data-pick="post:${escapeHtml(cutoutPost.id)}">
      <img loading="lazy" src="${cutoutSrc}" alt="${escapeHtml(pair.cutout.title)}" ${lightboxAttrs(cutoutI)}${dimAttrs(cutoutPost.dims, pair.cutout.file)}>
      <img class="orig-peek" loading="lazy" src="${sourceSrc}" alt="${escapeHtml(pair.asset.title)} original" ${lightboxAttrs(cutoutI + 1)}>
      <figcaption class="asset-cap">${escapeHtml(pair.asset.title)}</figcaption>
    </figure>`;
  }).join('');
  const soloCards = shownSolos.map((r) => {
    const src = imageUrl(r.post, r.file);
    const hash = r.post.hashes?.[r.file];
    if (hash) pairHashes.add(hash);
    const i = pairEnds.length;
    pairEnds.push(src);
    return `
    <figure class="masonry-item pair-stack" data-pick="post:${escapeHtml(r.post.id)}">
      <img loading="lazy" src="${src}" alt="${escapeHtml(r.post.title)}" ${lightboxAttrs(i)}${dimAttrs(r.post.dims, r.file)}>
      <figcaption class="asset-cap">${escapeHtml(r.post.title)}</figcaption>
    </figure>`;
  }).join('');

  const visible = list.filter((a) => !a.hash || !pairHashes.has(a.hash));
  const stemKey = (file) => {
    const name = file.split('/').pop();
    const m = name.match(/^(?:fin|img)-(\d+)\.webp$/i);
    return m ? file.slice(0, file.length - name.length) + m[1] : null;
  };
  const consumed = new Set();
  const stackedLoose = [];
  if (mode === 'assets' && !personOn) {
    const byStem = new Map();
    for (const a of visible) {
      const key = stemKey(a.file);
      if (!key) continue;
      if (!byStem.has(key)) byStem.set(key, {});
      const slot = byStem.get(key);
      if (isFin(a.file.split('/').pop())) slot.fin = a;
      else slot.img = a;
    }
    for (const slot of byStem.values()) {
      if (!slot.fin || !slot.img) continue;
      consumed.add(slot.fin.file);
      consumed.add(slot.img.file);
      const i = pairEnds.length;
      pairEnds.push(assetUrl(slot.fin.file), assetUrl(slot.img.file));
      stackedLoose.push(`
    <figure class="masonry-item pair-stack" data-pick="file:${escapeHtml(slot.fin.file)}" data-mate="${escapeHtml(slot.img.file)}">
      <img loading="lazy" src="${assetUrl(slot.fin.file)}" alt="${escapeHtml(assetCatLabel(slot.fin.category))} cutout" ${lightboxAttrs(i)}${dimAttrs(e.assetDims, slot.fin.file)}>
      <img class="orig-peek" loading="lazy" src="${assetUrl(slot.img.file)}" alt="${escapeHtml(assetCatLabel(slot.img.category))} original" ${lightboxAttrs(i + 1)}>
      <figcaption class="asset-cap">${escapeHtml(assetCatLabel(slot.fin.category))}</figcaption>
    </figure>`);
    }
  }
  const loose = (personOn || (memePage && e.assetTagFilter && e.assetTagFilter !== 'untagged')) ? [] : visible.filter((a) => !consumed.has(a.file));
  const memeList = !memePage ? []
    : e.assetTagFilter === 'untagged' ? memePosts.filter((p) => !personTags(p).length)
    : e.assetTagFilter ? memePosts.filter((p) => (p.tags || []).includes(e.assetTagFilter))
    : memePosts;
  const postPlateCard = (p, file, cap, peek, { wallThumb = false } = {}) => {
    const full = imageUrl(p, file);
    const wall = wallThumb ? thumbUrl(p, file) : full;
    const i = pairEnds.length;
    pairEnds.push(full);
    let peekHtml = '';
    if (peek && peek.post && peek.file) {
      const peekFull = imageUrl(peek.post, peek.file);
      pairEnds.push(peekFull);
      peekHtml = `<img class="orig-peek" loading="lazy" src="${peekFull}" alt="${escapeHtml(cap)} original" ${lightboxAttrs(i + 1)}${dimAttrs(peek.post.dims, peek.file)}>`;
    }
    return `
    <figure class="masonry-item pair-stack${isFin(file.split('/').pop()) ? ' fin' : ''}" data-pick="post:${escapeHtml(p.id)}">
      <img loading="lazy" src="${wall}" alt="${escapeHtml(cap)}" ${lightboxAttrs(i)}${dimAttrs(p.dims, file)}>
      ${peekHtml}
      <figcaption class="asset-cap">${escapeHtml(cap)}</figcaption>
      <div class="img-actions">
        ${downloadIconBtn(full, true)}
        ${copyIconBtn(full, true)}
      </div>
    </figure>`;
  };
  const memeCards = memeList.map((p) => {
    const files = (p.images || []).filter((f) => !f.includes('/'));
    if (!files.length) return '';
    const start = pairEnds.length;
    const imgs = files.map((f, j) => {
      pairEnds.push(imageUrl(p, f));
      return `<img loading="lazy" src="${imageUrl(p, f)}" alt="${escapeHtml(p.title)}" ${lightboxAttrs(start + j)}${dimAttrs(p.dims, f)}>`;
    }).join('');
    return `
    <figure class="masonry-item pair-stack" data-pick="post:${escapeHtml(p.id)}">
      ${imgs}
      <figcaption class="asset-cap">${escapeHtml(p.title)}</figcaption>
    </figure>`;
  }).join('');
  const upscaleCards = upscaleFrames.map(({ post, file }) =>
    postPlateCard(post, file, post.title, null, { wallThumb: true })).join('');
  const originalCards = originalPlates.map(({ post, file }) =>
    postPlateCard(post, file, post.title, null, { wallThumb: true })).join('');
  const zip = [];
  const pushZip = (path, name) => { if (path) zip.push({ path, name }); };
  for (const r of shownPairs) {
    pushZip(imageUrl(r.cutoutPost, r.pair.cutout.file), `${r.cutoutPost.id}/${r.pair.cutout.file}`);
    pushZip(imageUrl(r.sourcePost, r.pair.asset.file), `${r.sourcePost.id}/${r.pair.asset.file}`);
  }
  for (const r of shownSolos) pushZip(imageUrl(r.post, r.file), `${r.post.id}/${r.file}`);
  for (const p of memeList) {
    for (const f of (p.images || []).filter((f) => !f.includes('/'))) pushZip(imageUrl(p, f), `${p.id}/${f}`);
  }
  for (const { post, file } of upscaleFrames) {
    pushZip(imageUrl(post, file), `${post.id}/${file}`);
  }
  for (const { post, file } of originalPlates) {
    pushZip(imageUrl(post, file), `${post.id}/${file}`);
  }
  for (const a of visible) {
    if (consumed.has(a.file) || loose.includes(a)) pushZip(assetUrl(a.file), a.file);
  }
  e.zipTargets = zip;
  e.zipName = memePage
    ? 'garden-memes.zip'
    : wallpaperPage
      ? 'garden-wallpapers.zip'
      : promoPage
        ? 'garden-propaganda.zip'
        : originalPage
          ? 'garden-originals.zip'
          : upscalePage
            ? 'garden-upscales.zip'
            : 'garden-assets.zip';
  // loose already follows list order (phone → desktop on wallpapers).
  e.lightboxImages = [...pairEnds, ...loose.map((a) => assetUrl(a.file))];

  const deviceLabel = (c) => (c === 'phone' ? 'Phone' : c === 'desktop' ? 'Desktop' : assetCatLabel(c));
  const catButtons = wallpaperPage
    ? ['', ...categories].map((c) => {
      const href = c ? `#/wallpapers/${c}` : '#/wallpapers';
      return `<a class="btn btn-sm${e.assetCategoryFilter === c ? ' active-filter' : ''}" href="${href}">${c ? deviceLabel(c) : 'All'}</a>`;
    }).join('')
    : (mode !== 'assets' && !memePage && !promoPage && !originalPage && !upscalePage && categories.length > 1 ? ['', ...categories].map((c) =>
      `<button class="btn btn-sm${e.assetCategoryFilter === c ? ' active-filter' : ''}" data-asset-category="${escapeHtml(c)}">${c ? escapeHtml(assetCatLabel(c)) : 'All'}</button>`
    ).join('') : '');
  const TAG_LABELS = { rhpepe: 'RHpepe' };
  const tagLabel = (t) => t === 'untagged' ? 'Untagged' : TAG_LABELS[t] ? escapeHtml(TAG_LABELS[t]) : t ? escapeHtml(t.charAt(0).toUpperCase() + t.slice(1)) : 'All';
  const tagButtons = mode === 'assets' && assetTags.length ? ['', 'untagged', ...assetTags].map((t) =>
    `<button class="btn btn-sm${e.assetTagFilter === t ? ' active-filter' : ''}" data-asset-tag="${escapeHtml(t)}">${tagLabel(t)}</button>`
  ).join('') : memePage ? ['', 'untagged', ...memeTags].map((t) =>
    `<button class="btn btn-sm${e.assetTagFilter === t ? ' active-filter' : ''}" data-asset-tag="${escapeHtml(t)}">${tagLabel(t)}</button>`
  ).join('') : '';

  const assetCard = (a, i) => {
    const base = a.file.split('/').pop();
    const kind = wallpaperPage ? wallpaperKind(a.file) : '';
    const cap = promoPage
      ? (MARK_NAMES[base] || base)
      : wallpaperPage
        ? (kind === 'phone' ? 'Phone' : kind === 'desktop' ? 'Desktop' : 'Wallpaper')
        : assetCatLabel(a.category);
    const frame = wallpaperPage ? ` wallpaper-card wallpaper-${kind || 'any'}` : '';
    return `
    <figure class="masonry-item${isFin(base) ? ' fin' : ''}${frame}" data-pick="file:${escapeHtml(a.file)}">
      <img loading="lazy" src="${assetUrl(a.file)}" alt="${escapeHtml(cap)}" ${lightboxAttrs(pairEnds.length + i)}${dimAttrs(e.assetDims, a.file)}>
      <figcaption class="asset-cap">${escapeHtml(cap)}</figcaption>
      <div class="img-actions">
        ${downloadIconBtn(assetUrl(a.file), true)}
        ${copyIconBtn(assetUrl(a.file), true)}
      </div>
    </figure>`;
  };
  const looseCards = loose.map(assetCard).join('');
  const items = pairCards + soloCards + stackedLoose.join('') + memeCards + upscaleCards + originalCards + looseCards;
  const brandGallery = promoPage ? ['HEX', 'PulseChain', 'PulseX', 'ProveX', 'Incentive', 'Posters'].map((title) => {
    const cards = loose.map(assetCard).filter((_, i) => brandOf(loose[i].file) === title).join('');
    return cards ? `<section class="brand-block"><h2>${title}</h2><div class="masonry">${cards}</div></section>` : '';
  }).join('') : '';
  const wallpaperGallery = wallpaperPage && !e.assetCategoryFilter && loose.length ? (() => {
    let offset = 0;
    return ['phone', 'desktop'].map((kind) => {
      const kindList = loose.filter((a) => wallpaperKind(a.file) === kind);
      if (!kindList.length) return '';
      const cards = kindList.map((a, i) => assetCard(a, offset + i)).join('');
      offset += kindList.length;
      return `<section class="wallpaper-block"><h2>${kind === 'phone' ? 'Phone' : 'Desktop'}</h2><div class="masonry wallpaper-masonry wallpaper-masonry-${kind}">${cards}</div></section>`;
    }).join('');
  })() : '';
  const fileCount = shownPairs.length + shownSolos.length + stackedLoose.length + loose.length
    + memeList.length
    + upscaleFrames.length
    + originalPlates.length;
  const hasRemasterFace = upscaleFrames.length > 0 || originalPlates.length > 0;
  const masonryClass = wallpaperPage
    ? `masonry wallpaper-masonry${e.assetCategoryFilter ? ` wallpaper-masonry-${e.assetCategoryFilter}` : ''}`
    : 'masonry';
  const gallery = brandGallery || wallpaperGallery || (items
    ? `<div class="${masonryClass}">${items}</div>`
    : `<div class="empty-state" role="status">
        <p class="empty-title">${assets.length || hasRemasterFace || wallpaperPage ? 'Nothing in this filter' : 'No files yet'}</p>
        <p class="empty-blurb">${assets.length || hasRemasterFace || wallpaperPage
          ? 'Try another tag or category.'
          : 'Drop images into data/assets/ or data/memes/ and run the build.'}</p>
      </div>`);

  const pageTitle = logoPage
    ? 'Logos'
    : promoPage
      ? 'Propaganda'
      : cutoutPage
        ? 'Cutouts'
        : memePage
          ? 'Memes'
          : wallpaperPage
            ? 'Wallpapers'
            : originalPage
              ? 'Originals'
              : upscalePage
                ? 'Upscales'
                : 'Plates';
  const pageBlurb = logoPage
    ? 'Marks and icons.'
    : promoPage
      ? 'Official marks from HEX, PulseChain, PulseX, and ProveX, then the posters.'
      : cutoutPage
        ? 'Subject pulled off its background. Each one links back to the photo it came from.'
        : memePage
          ? 'Finished jokes and the community dump. Not the plates you attach to a prompt.'
          : wallpaperPage
            ? 'Phone lock screens and desktop backgrounds. Download and set on your device.'
            : originalPage
              ? 'Full-quality source masters. Download is the real file — not a compressed preview. Do not re-encode these for the gallery.'
              : upscalePage
                ? 'Full-quality remaster frames. Download is the real file. Transparent cutouts from these live on Plates.'
                : 'Cutout plates only. Corner peek is the original or remaster frame.';

  setHTML(app, `
    <div class="assets-head">
      <div class="assets-lede">
        <h1 class="assets-title">${pageTitle}</h1>
        <p class="assets-blurb">${pageBlurb}</p>
      </div>
      <div class="assets-toolbar">
        <div class="count">${fileCount} file${fileCount === 1 ? '' : 's'}</div>
        ${tagButtons ? `<div class="list-actions">${tagButtons}</div>` : ''}
        ${catButtons ? `<div class="list-actions">${catButtons}</div>` : ''}
        ${((mode === 'assets' || memePage) && /^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) ? `<div class="sort-bar">
          <button class="btn btn-sm${e.selectMode ? ' active-filter' : ''}" data-select-toggle>${e.selectMode ? 'Done' : 'Select'}</button>
          ${e.selectMode ? `<span class="count">${picked.size} picked</span>
          <input class="input sort-tag" data-sort-tag placeholder="tag" value="${escapeHtml(e.sortTagDraft)}">
          <button class="btn btn-sm" data-sort-act="tag">Tag</button>
          <button class="btn btn-sm" data-sort-act="untag">Untag</button>
          <button class="btn btn-sm" data-sort-act="memes">To memes</button>
          <button class="btn btn-sm" data-sort-act="assets">To assets</button>
          <button class="btn btn-sm" data-sort-act="delete">Delete</button>` : ''}
        </div>` : ''}
        ${e.zipTargets.length ? '<button class="btn" data-zip>⤓ all (.zip)</button>' : ''}
      </div>
    </div>
    ${gallery}`);

  document.title = `${pageTitle} — PULSECHAIN GARDEN`;
  if (e.selectMode) {
    app.querySelectorAll('[data-pick]').forEach((fig) => {
      fig.classList.toggle('is-picked', picked.has(fig.getAttribute('data-pick')));
    });
  }
}



  return { renderAssets };
}
