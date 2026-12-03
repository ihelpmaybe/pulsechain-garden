/** Garden SPA views — Pages. */

import { makeUse } from './viewKit.js';

export function createPagesViews(getEnv) {
  const use = makeUse(getEnv);

  function renderStyles() {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  const list = e.styleTypeFilter ? styles.filter((s) => s.type === e.styleTypeFilter) : styles;
  const typeButtons = [['', 'All'], ['sref', 'Srefs'], ['profile', 'Profiles'], ['mood', 'Moodboards']]
    .map(([v, label]) =>
      `<button class="btn btn-sm${e.styleTypeFilter === v ? ' active-filter' : ''}" data-style-type="${v}">${label}</button>`
    ).join('');

  const cards = list.map((s) => {
    const img = s.images[0];
    const media = img
      ? `<div class="style-media"><img loading="lazy" src="styles/${encodeURIComponent(s.id)}/${encodeURIComponent(img)}" alt="${escapeHtml(s.title)}"${dimAttrs(s.dims, img)}></div>`
      : '<div class="style-media empty">no samples</div>';
    return `
      <article class="style-card" data-style="${escapeHtml(s.id)}" tabindex="0" role="link" aria-label="${escapeHtml(s.title)}">
        ${media}
        <div class="style-card-meta">
          <div class="style-card-top">${typeBadge(s.type)}${codeChip(s)}</div>
          <div class="post-title">${escapeHtml(s.title)}</div>
          ${s.tags.length ? `<div class="post-tags">${s.tags.map((t) => tagPill(t, false)).join('')}</div>` : ''}
        </div>
      </article>`;
  }).join('');

  setHTML(app, `
    <div class="list-tools">
      <div class="count">${list.length} style${list.length === 1 ? '' : 's'}</div>
      <div class="list-actions">${typeButtons}</div>
    </div>
    ${list.length
      ? `<div class="style-grid">${cards}</div>`
      : '<div class="status">No style entries yet. Add folders under styles/ and run <code>npm run build</code>.</div>'}`);

  document.title = 'Styles — PULSECHAIN GARDEN';
}



  function renderStyle(id) {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  const s = styles.find((x) => x.id === id);
  if (!s) { render404(); return; }

  const imgUrl = (f) => `styles/${encodeURIComponent(s.id)}/${encodeURIComponent(f)}`;
  e.lightboxImages = s.images.map(imgUrl);
  e.zipTargets = s.images.map((f) => ({ path: imgUrl(f), name: f }));
  e.zipName = `${s.id}.zip`;

  const images = s.images.length
    ? `<div class="post-images">${s.images.map((f, i) => `
        <figure class="post-image-item${isFin(f) ? ' fin' : ''}">
          <img loading="lazy" src="${imgUrl(f)}" alt="${escapeHtml(s.title)} sample ${i + 1}" data-lightbox="${i}"${dimAttrs(s.dims, f)}>
          <div class="img-actions">
            ${downloadIconBtn(imgUrl(f), true)}
            ${copyIconBtn(imgUrl(f), true)}
          </div>
        </figure>`).join('')}</div>`
    : '';

  const usedIn = s.code
    ? posts.filter((p) => p.content.includes(s.code))
    : [];
  const usedInHtml = usedIn.length
    ? `<div class="style-used">
         <div class="ref-label">Used in</div>
         <div class="style-used-list">${usedIn.map((p) =>
           `<a class="tree-post" href="#/post/${encodeURIComponent(p.id)}">${escapeHtml(p.title)}</a>`).join('')}</div>
       </div>`
    : '';

  setHTML(app, `
    <div class="post-view">
      <div class="post-topnav">
        <a class="back-link" href="#/styles">&#8592; Back to styles</a>
      </div>
      <h1 class="post-title">${escapeHtml(s.title)}</h1>
      <div class="style-card-top" style="margin-top:8px">${typeBadge(s.type)}${codeChip(s)}</div>
      ${s.tags.length ? `<div class="post-tags">${s.tags.map((t) => tagPill(t, false)).join('')}</div>` : ''}
      <div class="post-date">${formatDate(s.date)}</div>
      ${s.notes ? `<div class="post-content">${renderMarkdown(s.notes)}</div>` : ''}
      ${s.images.length >= 2 ? '<button class="btn btn-sm post-zip" data-zip>Download samples (.zip)</button>' : ''}
      ${images}
      ${usedInHtml}
    </div>`);

  document.title = `${s.title} — PULSECHAIN GARDEN`;
}



  function renderLinks() {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  const row = (l) => `
    <div class="link-row">
      <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.name)}</a>
      ${l.desc ? `<span class="link-desc">${escapeHtml(l.desc)}</span>` : ''}
    </div>`;
  const section = (label, list) => (list && list.length)
    ? `<section class="links-section">
         <div class="ref-label">${label}</div>
         ${list.map(row).join('')}
       </section>`
    : '';

  setHTML(app, `
    <div class="post-view page-view">
      <h1 class="post-title">Links</h1>
      ${e.linksData
        ? section('Official', e.linksData.official)
          + section('Community', e.linksData.community)
          + section('Tools', e.linksData.tools)
          + section('Resources', e.linksData.resources)
          + section('Social', e.linksData.social)
        : '<div class="status">No links yet. Add them to <code>content/links.json</code>.</div>'}
    </div>`);

  document.title = 'Links — PULSECHAIN GARDEN';
}



  function renderPrivacy() {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  setHTML(app, `
    <div class="post-view page-view">
      <a class="back-link" href="#/">&#8592; Back to all posts</a>
      <h1 class="post-title">Privacy</h1>
      <div class="post-content">
        <p>PULSECHAIN GARDEN is a static site. It sets no cookies and has no accounts,
        forms, or comment systems.</p>
        <h2>Analytics</h2>
        <p>No third-party analytics. Local browsing only unless you host it.</p>
        <h2>Downloads and clipboard</h2>
        <p>Image downloads, zip bundling, and copy-to-clipboard all happen
        entirely in your browser. Nothing is uploaded anywhere.</p>
        <h2>External links</h2>
        <p>Links to X, GitHub, and other sites are third-party and use their own
        privacy policies.</p>
        <h2>Not financial advice</h2>
        <p>Prompts and images here are creative tools, not investment advice.</p>
      </div>
    </div>`);
  document.title = 'Privacy — PULSECHAIN GARDEN';
}



  function render404() {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  setHTML(app, `
    <div class="notfound">
      <div class="notfound-code">404</div>
      <p class="notfound-text">This page doesn't exist.</p>
      <a class="btn" href="#/">Back to PULSECHAIN GARDEN</a>
    </div>`);
  document.title = '404 — PULSECHAIN GARDEN';
}



  function openTree() {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  const colors = tagColorMap();
  const groups = new Map();
  for (const p of postOrder()) {
    const primary = p.tags[0] || 'untagged';
    if (!groups.has(primary)) groups.set(primary, []);
    groups.get(primary).push(p);
  }

  const groupHtml = [...groups.entries()].map(([tag, list]) => `
    <div class="tree-group">
      <button class="tree-tag" data-tree-tag="${escapeHtml(tag)}" aria-expanded="true">
        <span class="tree-dot" style="background:${colors[tag] || 'var(--text-3)'}"></span>#${escapeHtml(tag)}
        <span class="tree-count">${list.length}</span>
        <span class="tree-chevron">${ICONS.chevronUp}</span>
      </button>
      <div class="tree-posts">
        ${list.map((p) => `
          <a class="tree-post" data-tree-post="${escapeHtml(p.id)}" href="#/post/${encodeURIComponent(p.id)}">
            ${escapeHtml(p.title)}
          </a>`).join('')}
      </div>
    </div>`).join('');

  setHTML(els.treeBody, `<div class="tree-graph" id="tree-graph">${groupHtml}</div>`);

  els.treeModal.hidden = false;
  document.body.style.overflow = 'hidden';
}



  function closeTree() {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  if (els.treeModal.hidden) return;
  els.treeModal.hidden = true;
  document.body.style.overflow = '';
}



  function openLightbox(index) {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  if (!e.lightboxImages.length) return;
  e.lightboxIndex = index;
  updateLightbox();
  els.lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}



  function updateLightbox() {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  const src = e.lightboxImages[e.lightboxIndex];
  els.lbImg.src = src;
  els.lbDownload.href = src;
  els.lbCounter.textContent = `${e.lightboxIndex + 1} / ${e.lightboxImages.length}`;
  els.lbPrev.disabled = e.lightboxIndex === 0;
  els.lbNext.disabled = e.lightboxIndex === e.lightboxImages.length - 1;
}



  function closeLightbox() {
    const e = use();
    const {
      app, posts, styles, assets, els, setHTML, escapeHtml, formatDate,
      imageUrl, thumbUrl, isFin, isMult, ICONS, downloadIconBtn, copyIconBtn,
      MARK_NAMES, brandOf, renderMarkdown, flashButton, copyImage,
      tagPill, cardHero, authorLink, getLayout, dimAttrs, postOrder, setupPager,
      filteredPosts, imagePairs, pairHref, heroSrc, railSrc, isRes, resLetter,
      promptText, resourceCount, resourceBadge, getSourceLabel, pickPromptOfDay,
      SOL_ADDRESS, SOL_PROFILE_URL, styleCode, codeChip, typeBadge,
      assetUrl, assetCatLabel, sortAssetCats, ASSET_CAT_LABEL, ASSET_TAG_SKIP,
      STYLE_TYPE_META, tagColorMap, trackPageview, picked,
    } = e;
  if (els.lightbox.hidden) return;
  els.lightbox.hidden = true;
  els.lbImg.src = '';
  document.body.style.overflow = '';
}

  return { renderStyles, renderStyle, renderLinks, renderPrivacy, render404, openTree, closeTree, openLightbox, updateLightbox, closeLightbox };
}
