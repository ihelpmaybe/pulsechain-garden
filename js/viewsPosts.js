/** Garden SPA views — Posts. */

import { makeUse } from './viewKit.js';
import { isIdentityTagged } from './filters.js';
import { CLASS_HREF } from './routes.js';

const PAGE_SIZE = 12;
const REF_SECTIONS = [
  ['style-ref', 'Style refs'],
  ['img-ref', 'Image refs'],
  ['omni-ref', 'Omni refs'],
];

export function createPostsViews(getEnv) {
  const use = makeUse(getEnv);

  function renderList(state) {
    const e = use();
    const {
      app, els, setHTML, escapeHtml, formatDate, imageUrl, thumbUrl,
      isFin, isMult, ICONS, tagPill, cardHero, authorLink, getLayout,
      dimAttrs, setupPager, filteredPosts, heroSrc, railSrc, promptText,
      resourceBadge, getSourceLabel,
    } = e;

    const list = filteredPosts(state);
    const parts = [];

    parts.push(`
    <h1 class="visually-hidden">PulseChain Garden prompts</h1>
    <aside class="inspire-tip" role="note">
      <a href="${CLASS_HREF}">Class</a>
      — plate, then the look, then the prompt.
    </aside>`);

    if (e.promptOfDay) {
      const today = new Date().toISOString().slice(0, 10);
      parts.push(`
      <section class="potd">
        <div>
          <div class="potd-label">Prompt of Day &middot; ${formatDate(today)}</div>
          <div class="potd-text">${escapeHtml(e.promptOfDay.prompt)}</div>
        </div>
        <button class="btn btn-sm btn-icon" data-copy-text="${escapeHtml(e.promptOfDay.prompt)}" aria-label="Copy prompt" title="Copy">${ICONS.copy}</button>
      </section>`);
    }

    const layout = getLayout();
    const hasPrompt = (p) => /^(gpt|mj|gem)-/i.test(p.id)
      || p.tags.some((t) => /gemini|chatgpt|midjourney/i.test(t));
    // Cutouts live on Plates; memes/identity packs have their own lanes — don't landfill Recipes.
    const filedElsewhere = (p) =>
      (p.tags || []).includes('meme')
      || (p.tags || []).includes('cutout')
      || isIdentityTagged(p);
    const browsing = !state.q && !state.tag;
    // Visual layouts need a plate — text-only recipes belong on Prompts, not empty "text-only" tiles.
    const shown = (layout === 'prompts'
      ? list.filter(hasPrompt)
      : list.filter((p) => (p.images || []).some((f) => !String(f).includes('/'))))
      .filter((p) => !(browsing && filedElsewhere(p)));

    parts.push(`
    <div class="home-sticky">
      <div class="home-controls" id="home-controls"></div>
      <div class="list-tools">
        <div class="count">${shown.length} post${shown.length === 1 ? '' : 's'}</div>
        <div class="list-actions">
          <button class="btn btn-sm" data-tree>Tree</button>
          <div class="layout-toggle" role="group" aria-label="Layout">
            <button class="btn btn-sm${layout === 'list' ? ' active' : ''}" data-layout="list" aria-pressed="${layout === 'list'}">List</button>
            <button class="btn btn-sm${layout === 'grid' ? ' active' : ''}" data-layout="grid" aria-pressed="${layout === 'grid'}">Grid</button>
            <button class="btn btn-sm${layout === 'masonry' ? ' active' : ''}" data-layout="masonry" aria-pressed="${layout === 'masonry'}">Masonry</button>
            <button class="btn btn-sm${layout === 'prompts' ? ' active' : ''}" data-layout="prompts" aria-pressed="${layout === 'prompts'}">Prompts</button>
          </div>
        </div>
      </div>
    </div>`);

    let pagerPlan = null;

    const railItems = shown
      .filter((p) => p.images.length)
      .map((p) => `
      <button class="rail-thumb" data-rail="${escapeHtml(p.id)}" title="${escapeHtml(p.title)}" aria-label="Jump to ${escapeHtml(p.title)}">
        <img loading="lazy" src="${railSrc(p, p.images[0])}" alt="">
      </button>`).join('');
    const withRail = (inner) => `
    <div class="list-wrap">
      ${inner}
      ${railItems ? `<aside class="post-rail" aria-label="Post thumbnails">${railItems}</aside>` : ''}
    </div>`;

    if (shown.length === 0) {
      const filtered = !!(state.q || state.tag);
      const promptCount = list.filter(hasPrompt).length;
      const visualEmpty = !filtered && layout !== 'prompts' && promptCount > 0;
      parts.push(`
      <div class="empty-state" role="status">
        <p class="empty-title">${filtered ? 'Nothing matches' : (visualEmpty ? 'No plate recipes here' : 'No recipes yet')}</p>
        <p class="empty-blurb">${filtered
          ? 'Clear search or pick another tag to see the full garden.'
          : (visualEmpty
            ? 'Cutouts and identity packs live under Plates / Memes. Open Prompts for text recipes.'
            : 'Drop markdown under content/ and run the build.')}</p>
        ${filtered ? '<a class="btn" href="#/">Clear filters</a>' : ''}
        ${visualEmpty ? '<button type="button" class="btn" data-layout="prompts">Open Prompts</button>' : ''}
      </div>`);
    } else if (layout === 'prompts') {
      const buildRow = (p) => {
        const prompt = promptText(p.content);
        return `
        <div class="prompt-row" data-post="${escapeHtml(p.id)}" tabindex="0" role="link" aria-label="${escapeHtml(p.title)}">
          <div class="prompt-row-title">${escapeHtml(p.title)}</div>
          <div class="prompt-row-text">${escapeHtml(prompt)}</div>
          <button class="btn btn-sm btn-icon" data-copy-text="${escapeHtml(prompt)}" aria-label="Copy prompt" title="Copy">${ICONS.copy}</button>
        </div>`;
      };
      parts.push(withRail(`<div class="prompt-rows">${shown.slice(0, PAGE_SIZE).map(buildRow).join('')}</div>`));
      pagerPlan = { selector: '.prompt-rows', items: shown, build: buildRow };
    } else if (layout === 'masonry') {
      const buildItem = (p) => {
        const tags = `<div class="masonry-tags">${p.tags.map((t) => tagPill(t, t === state.tag)).join('')}</div>`;
        if (!p.images.length) {
          return `
          <div class="masonry-item post-masonry-text" data-post="${escapeHtml(p.id)}" tabindex="0" role="link" aria-label="${escapeHtml(p.title)}">
            <div class="post-title">${escapeHtml(p.title)}</div>
            ${tags}
          </div>`;
        }
        return `
        <figure class="masonry-item post-masonry-item${isFin(p.images[0]) ? ' fin' : ''}" data-post="${escapeHtml(p.id)}" tabindex="0" role="link" aria-label="${escapeHtml(p.title)}">
          <img loading="lazy" src="${heroSrc(p, p.images[0])}" alt="${escapeHtml(p.title)}"${dimAttrs(p.dims, p.images[0])}>
          ${tags}
          ${resourceBadge(p)}
        </figure>`;
      };
      parts.push(withRail(`<div class="masonry post-masonry">${shown.slice(0, PAGE_SIZE).map(buildItem).join('')}</div>`));
      pagerPlan = { selector: '.post-masonry', items: shown, build: buildItem };
    } else if (layout === 'grid') {
      const buildCard = (p) => `
        <div class="post-card post-card-grid" data-post="${escapeHtml(p.id)}" data-source="${getSourceLabel(escapeHtml(p.id))}" tabindex="0" role="link" aria-label="${escapeHtml(p.title)}">
          ${cardHero(p)}
          <div class="post-meta">
            <div class="post-title">${escapeHtml(p.title)}</div>
            <div class="post-tags">${p.tags.map((t) => tagPill(t, t === state.tag)).join('')}</div>
          </div>
        </div>`;
      parts.push(withRail(`<div class="post-list grid">${shown.slice(0, PAGE_SIZE).map(buildCard).join('')}</div>`));
      pagerPlan = { selector: '.post-list.grid', items: shown, build: buildCard };
    } else {
      const buildCard = (p) => {
        const resFiles = [
          ...p.images.filter((f) => !isFin(f) && !isMult(f)),
          ...(p.refs ? Object.entries(p.refs).flatMap(([d, files]) => files.map((f) => `${d}/${f}`)) : []),
        ];
        const cardThumbs = resFiles.length ? `
        <div class="card-thumbs">${resFiles.map((f, i) =>
          `<img class="card-thumb" loading="lazy" width="320" height="320" src="${thumbUrl(p, f)}" data-card-thumb data-full="${imageUrl(p, f)}" alt="${escapeHtml(p.title)} resource ${i + 1}">`
        ).join('')}</div>` : '';
        const short = !/^(gpt|mj|gem)-/i.test(p.id);
        return `
        <div class="post-card${short ? ' post-card-short' : ''}" data-post="${escapeHtml(p.id)}" data-source="${getSourceLabel(escapeHtml(p.id))}" tabindex="0" role="link" aria-label="${escapeHtml(p.title)}">
          ${cardHero(p)}
          <div class="post-meta">
            <div class="post-title">${escapeHtml(p.title)}</div>
            ${p.tags.some((t) => /gemini|chatgpt|midjourney/i.test(t)) ? `
            <div class="prompt-preview collapsed">
              <div class="prompt-preview-text">${escapeHtml(promptText(p.content))}</div>
              <div class="prompt-actions">
                <button class="btn btn-sm btn-icon" data-prompt-toggle aria-label="Expand prompt" title="Expand">${ICONS.chevronDown}</button>
                <button class="btn btn-sm btn-icon" data-copy-text="${escapeHtml(promptText(p.content))}" aria-label="Copy prompt" title="Copy">${ICONS.copy}</button>
              </div>
            </div>` : ''}
            ${cardThumbs}
            <div class="post-bottom">
              <div class="post-tags">${p.tags.map((t) => tagPill(t, t === state.tag)).join('')}</div>
              <div class="post-foot">
                ${p.author ? authorLink(p.author) : '<span></span>'}
                  <div class="post-date">${formatDate(p.date)}</div>
              </div>
            </div>
          </div>
        </div>`;
      };
      parts.push(withRail(`<div class="post-list">${shown.slice(0, PAGE_SIZE).map(buildCard).join('')}</div>`));
      pagerPlan = { selector: '.list-wrap .post-list', items: shown, build: buildCard };
    }

    setHTML(app, parts.join('\n'));

    const slot = document.getElementById('home-controls');
    if (slot && els.controls) {
      els.controls.prepend(els.search);
      slot.appendChild(els.controls);
    }

    if (pagerPlan) {
      setupPager(app.querySelector(pagerPlan.selector), pagerPlan.items, pagerPlan.build);
    }
  }

  function renderPost(id, opts = {}) {
    const e = use();
    const {
      app, posts, setHTML, escapeHtml, formatDate, imageUrl, thumbUrl,
      isFin, isMult, downloadIconBtn, copyIconBtn, lightboxAttrs, tagPill, authorLink,
      dimAttrs, postOrder, imagePairs, pairHref, isRes, resLetter,
      renderMarkdown, openLightbox,
    } = e;

    const lesson = !!opts.lesson;
    const p = posts.find((x) => x.id === id);
    if (!p) {
      setHTML(app, `
      <div class="empty-state" role="status">
        <p class="empty-title">Post not found</p>
        <p class="empty-blurb">That recipe id is missing from the manifest.</p>
        <a class="btn" href="#/">&#8592; Back to recipes</a>
      </div>`);
      return;
    }

    const resultFiles = p.images.filter((f) => isFin(f) || isMult(f));
    const resourceFiles = p.images.filter((f) => !isFin(f) && !isMult(f));
    // Lightbox indices must match figure order (results → resources → refs), not raw images[].
    const gallery = [...resultFiles, ...resourceFiles];
    const pairFor = (file) => {
      const hit = imagePairs().find((pair) =>
        (pair.cutout.post === p.id && pair.cutout.file === file)
        || (pair.asset.post === p.id && pair.asset.file === file));
      if (!hit) return '';
      const end = hit.cutout.post === p.id && hit.cutout.file === file ? hit.asset : hit.cutout;
      const label = end === hit.cutout ? 'Cutout' : 'Asset';
      return `<a class="btn btn-sm pair-link" href="${pairHref(end)}">${label}</a>`;
    };
    const figure = (file, alt, i, extra, badge, styleAttr, imgStyle, variant) => `
    <figure class="post-image-item${extra || ''}"${styleAttr || ''}>
      ${badge || ''}
      <img loading="lazy" src="${variant === 'thumb' ? thumbUrl(p, file) : imageUrl(p, file)}" alt="${escapeHtml(alt)}" ${lightboxAttrs(i)}${variant === 'thumb' ? ' width="320" height="320"' : dimAttrs(p.dims, file)}${imgStyle || ''}>
      <div class="img-actions">
        ${pairFor(file)}
        ${downloadIconBtn(imageUrl(p, file), true)}
        ${copyIconBtn(imageUrl(p, file), true)}
      </div>
    </figure>`;

    const resultRow = resultFiles.length
      ? `<div class="ref-label result-label">Result</div>
       <div class="result-row">${resultFiles.map((img, i) => {
         const d = p.dims?.[img];
         const single = resultFiles.length === 1;
         const figStyle = d
           ? ` style="width:min(${single ? '700px, 50vw' : '360px, 44vw'}, ${Math.round((single ? 550 : 420) * d[0] / d[1])}px)"`
           : '';
         const imgStyle = d ? ` style="aspect-ratio:${d[0]}/${d[1]}"` : '';
         return figure(img, `${p.title} image ${i + 1}`, i, ` fin fin-hero${single ? '' : ' result-multi'}`, '', figStyle, imgStyle, 'display');
       }).join('')}</div>`
      : '';

    let refSections = '';
    for (const [dir, label] of REF_SECTIONS) {
      const files = p.refs?.[dir];
      if (!files?.length) continue;
      refSections += `
      <section class="ref-section">
        <div class="ref-label">${label}</div>
        <div class="post-images post-images-refs">${files.map((f, j) => {
          const i = gallery.length;
          gallery.push(`${dir}/${f}`);
          return figure(`${dir}/${f}`, `${p.title} ${label.toLowerCase()} ${j + 1}`, i, '', '', '', '', 'thumb');
        }).join('')}</div>
      </section>`;
    }

    const zipFiles = [...resourceFiles, ...gallery.slice(resultFiles.length + resourceFiles.length)];
    e.zipTargets = zipFiles.map((img) => ({ path: imageUrl(p, img), name: img }));
    e.zipName = `${p.id}.zip`;

    const resourceGrid = resourceFiles.length
      ? `<div class="post-images post-images-resources">${resourceFiles.map((img, j) => {
          const i = resultFiles.length + j;
          const badge = isRes(img) ? `<span class="res-badge">${resLetter(img)}</span>` : '';
          return figure(img, `${p.title} resource ${j + 1}`, i, '', badge, '', '', 'thumb');
        }).join('')}</div>`
      : '';
    const resourcesPanel = (resourceGrid || refSections)
      ? `<section class="resources-panel">
         <div class="resources-head">
           <div class="ref-label">Resources</div>
           ${e.zipTargets.length >= 2 ? '<button class="btn btn-sm" data-zip>Download reference zip</button>' : ''}
         </div>
         ${resourceGrid}
         ${refSections}
       </section>`
      : '';

    const order = postOrder();
    const idx = order.findIndex((x) => x.id === p.id);
    const prev = idx > 0 ? order[idx - 1] : null;
    const next = idx < order.length - 1 ? order[idx + 1] : null;
    const navBtn = (target, label) => target
      ? `<a class="btn btn-sm" href="#/post/${encodeURIComponent(target.id)}" aria-label="${label} post">${label === 'Previous' ? '&#8592; Prev' : 'Next &#8594;'}</a>`
      : `<button class="btn btn-sm" disabled>${label === 'Previous' ? '&#8592; Prev' : 'Next &#8594;'}</button>`;

    const backHref = lesson ? '#/' : '#/';
    const backLabel = lesson ? '&#8592; Back to recipes' : '&#8592; Back to all posts';
    const cycle = lesson ? '' : `
        <div class="post-cycle">
          ${navBtn(prev, 'Previous')}
          <span class="post-cycle-count">${idx + 1} / ${order.length}</span>
          ${navBtn(next, 'Next')}
        </div>`;

    setHTML(app, `
    <div class="post-view${lesson ? ' class-lesson' : ''}">
      <div class="post-topnav">
        <a class="back-link" href="${backHref}">${backLabel}</a>
        ${cycle}
      </div>
      ${lesson ? '<p class="class-kicker">Class · plate → look → prompt</p>' : ''}
      <h1 class="post-title">${escapeHtml(p.title)}</h1>
      <div class="post-tags">
        ${p.tags.map((t) => tagPill(t, false)).join('')}
        ${p.author ? `<span class="post-author"><span class="author-label">Author</span>${authorLink(p.author)}</span>` : ''}
      </div>
      <div class="post-date">${formatDate(p.date)}</div>
      ${resultRow}
      <div class="post-content post-content-prompt">${renderMarkdown(p.content)}</div>
      ${resourcesPanel}
    </div>`);

    e.lightboxImages = gallery.map((img) => imageUrl(p, img));
    document.title = lesson ? 'Class — PULSECHAIN GARDEN' : `${p.title} — PULSECHAIN GARDEN`;
    const focus = new URLSearchParams((location.hash.split('?')[1]) || '').get('img');
    if (focus) {
      const i = gallery.findIndex((f) => f === focus || f.endsWith('/' + focus));
      if (i >= 0) openLightbox(i);
    }
  }

  return { renderList, renderPost };
}
