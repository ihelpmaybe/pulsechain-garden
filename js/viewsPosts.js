/** Garden SPA views — Posts. */

export function createPostsViews(getEnv) {
  const env = () => getEnv();

  function use() {
    return env();
  }

  function renderList(state) {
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
  const list = filteredPosts(state);
  const parts = [];

  // support block: plain flow content, above the prompt of the day (not sticky)
  // parts.push(`
  //   <section class="donate">
  //     <div class="donate-label">Support me by donating $SOL</div>
  //     <button class="donate-addr" data-copy-text="${SOL_ADDRESS}" title="Copy address" aria-label="Copy Solana address">
  //       <span class="donate-addr-text">${SOL_ADDRESS}</span>
  //       <span class="donate-addr-icon">${ICONS.copy}</span>
  //     </button>
  //     <a class="donate-link" href="${SOL_PROFILE_URL}" target="_blank" rel="noopener">${SOL_PROFILE_URL}</a>
  //   </section>`);

  parts.push(`
    <aside class="inspire-tip" role="note">
      <a href="#/post/custom-image-class-1">Class</a>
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
  // prompts mode only lists posts that actually carry a prompt
  const hasPrompt = (p) => /^(gpt|mj|gem)-/i.test(p.id)
    || p.tags.some((t) => /gemini|chatgpt|midjourney/i.test(t));
  const filedElsewhere = (p) => (p.tags || []).includes('meme') || isIdentityTagged(p);
  const browsing = !state.q && !state.tag;
  const shown = (layout === 'prompts' ? list.filter(hasPrompt) : list)
    .filter((p) => !(browsing && filedElsewhere(p)));

  // search/filters + tools stick just below the topbar while scrolling
  parts.push(`
    <div class="home-sticky">
      <div class="home-controls" id="home-controls"></div>
      <div class="list-tools">
        <div class="count">${shown.length} post${shown.length === 1 ? '' : 's'}</div>
        <div class="list-actions">
          <button class="btn btn-sm" data-tree>Tree</button>
          <div class="layout-toggle" role="group" aria-label="Layout">
            <button class="btn btn-sm${layout === 'list' ? ' active' : ''}" data-layout="list">List</button>
            <button class="btn btn-sm${layout === 'grid' ? ' active' : ''}" data-layout="grid">Grid</button>
            <button class="btn btn-sm${layout === 'masonry' ? ' active' : ''}" data-layout="masonry">Masonry</button>
            <button class="btn btn-sm${layout === 'prompts' ? ' active' : ''}" data-layout="prompts">Prompts</button>
          </div>
        </div>
      </div>
    </div>`);

  // each branch defines a per-item builder so the pager can append more
  let pagerPlan = null; // {selector, items, build}

  // sticky mini-thumbnail rail, shared by every layout: always lists EVERY
  // shown post, even ones the pager hasn't rendered yet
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
    parts.push('<div class="status">No posts match the current filters.</div>');
  } else if (layout === 'prompts') {
    const buildRow = (p) => {
      const prompt = promptText(p.content);
      save();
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
        save();
        return `
          <div class="masonry-item post-masonry-text" data-post="${escapeHtml(p.id)}" tabindex="0" role="link" aria-label="${escapeHtml(p.title)}">
            <div class="post-title">${escapeHtml(p.title)}</div>
            ${tags}
          </div>`;
      }
      save();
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
    const buildCard = (p) => {
      save();
      return `
        <article class="post-card post-card-grid" data-post="${escapeHtml(p.id)}" data-source="${getSourceLabel(escapeHtml(p.id))}" tabindex="0" role="link" aria-label="${escapeHtml(p.title)}">
          ${cardHero(p)}
          <div class="post-meta">
            <div class="post-title">${escapeHtml(p.title)}</div>
            <div class="post-tags">${p.tags.map((t) => tagPill(t, t === state.tag)).join('')}</div>
          </div>
        </article>`;
    };
    parts.push(withRail(`<div class="post-list grid">${shown.slice(0, PAGE_SIZE).map(buildCard).join('')}</div>`));
    pagerPlan = { selector: '.post-list.grid', items: shown, build: buildCard };
  } else {
    const buildCard = (p) => {
      // resource thumbnails: small squares opening the full image in the
      // lightbox; the full files load only when clicked
      const resFiles = [
        ...p.images.filter((f) => !isFin(f) && !isMult(f)),
        ...(p.refs ? Object.entries(p.refs).flatMap(([d, files]) => files.map((f) => `${d}/${f}`)) : []),
      ];
      const cardThumbs = resFiles.length ? `
        <div class="card-thumbs">${resFiles.map((f, i) =>
          `<img class="card-thumb" loading="lazy" width="320" height="320" src="${thumbUrl(p, f)}" data-card-thumb data-full="${imageUrl(p, f)}" alt="${escapeHtml(p.title)} resource ${i + 1}">`
        ).join('')}</div>` : '';
      // non-gpt/mj/gem posts carry no prompt preview, so the card is half height
      const short = !/^(gpt|mj|gem)-/i.test(p.id);
      save();
      return `
        <article class="post-card${short ? ' post-card-short' : ''}" data-post="${escapeHtml(p.id)}" data-source="${getSourceLabel(escapeHtml(p.id))}" tabindex="0" role="link" aria-label="${escapeHtml(p.title)}">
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
        </article>`;
    };
    parts.push(withRail(`<div class="post-list">${shown.slice(0, PAGE_SIZE).map(buildCard).join('')}</div>`));
    pagerPlan = { selector: '.list-wrap .post-list', items: shown, build: buildCard };
  }

  setHTML(app, parts.join('\n'));

  // Relocate the live search input and tag/sort selects below the prompt
  // of the day. Moving the nodes keeps listeners and values intact.
  const slot = document.getElementById('home-controls');
  if (slot && els.controls) {
    els.controls.prepend(els.search);
    slot.appendChild(els.controls);
  }

  if (pagerPlan) {
    setupPager(app.querySelector(pagerPlan.selector), pagerPlan.items, pagerPlan.build);
  } else {
    pager = null;
  }
}



  function renderPost(id) {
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
  const p = posts.find((x) => x.id === id);
  if (!p) {
    setHTML(app, `
      <a class="back-link" href="#/">&#8592; Back to all posts</a>
      <div class="status">Post not found.</div>`);
    return;
  }

  // One flat lightbox list: finals first, then each ref section in order.
  // p.images is fin-first, so fin figures occupy the leading indices.
  const gallery = p.images.map((img) => img);
  // variant 'thumb' shows the 320px square, 'display' the 1400px copy;
  // the lightbox index and download link always point at the full image
  const pairFor = (file) => {
    const hit = imagePairs().find((pair) =>
      (pair.cutout.post === p.id && pair.cutout.file === file) ||
      (pair.asset.post === p.id && pair.asset.file === file));
    if (!hit) return '';
    const end = hit.cutout.post === p.id && hit.cutout.file === file ? hit.asset : hit.cutout;
    const label = end === hit.cutout ? 'Cutout' : 'Asset';
    return `<a class="btn btn-sm pair-link" href="${pairHref(end)}">${label}</a>`;
  };
  const figure = (file, alt, i, extra, badge, styleAttr, imgStyle, variant) => `
    <figure class="post-image-item${extra || ''}"${styleAttr || ''}>
      ${badge || ''}
      <img loading="lazy" src="${variant ? thumbUrl(p, file) : imageUrl(p, file)}" alt="${escapeHtml(alt)}" data-lightbox="${i}"${variant === 'thumb' ? ' width="320" height="320"' : dimAttrs(p.dims, file)}${imgStyle || ''}>
      <div class="img-actions">
        ${pairFor(file)}
        ${downloadIconBtn(imageUrl(p, file), true)}
        ${copyIconBtn(imageUrl(p, file), true)}
      </div>
    </figure>`;

  // Results are fin finals plus any "mult" final set; everything else in
  // the post root (res-lettered + img) is a resource. p.images is sorted
  // fin, mult, res, img, so results occupy the leading lightbox indices.
  const resultFiles = p.images.filter((f) => isFin(f) || isMult(f));
  const resourceFiles = p.images.filter((f) => !isFin(f) && !isMult(f));

  // Single result keeps the 550px-tall hero treatment; a mult set wraps
  // side by side. Widths come from build-time dims so boxes are exact
  // before the images load.
  const resultRow = resultFiles.length
    ? `<div class="ref-label result-label">Result</div>
       <div class="result-row">${resultFiles.map((img, i) => {
         const d = p.dims?.[img];
         const single = resultFiles.length === 1;
         const figStyle = d
           ? ` style="width:min(${single ? '700px, 50vw' : '360px, 44vw'}, ${Math.round((single ? 550 : 420) * d[0] / d[1])}px)"`
           : '';
         const imgStyle = d ? ` style="aspect-ratio:${d[0]}/${d[1]}"` : '';
         save();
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
      save();
      return figure(`${dir}/${f}`, `${p.title} ${label.toLowerCase()} ${j + 1}`, i, '', '', '', '', 'thumb');
    }).join('')}</div>
      </section>`;
  }

  // Zip bundles the images the final was created from: resources plus
  // refs, never the fin/mult finals themselves.
  const zipFiles = [...resourceFiles, ...gallery.slice(p.images.length)];
  e.zipTargets = zipFiles.map((img) => ({ path: imageUrl(p, img), name: img }));
  e.zipName = `${p.id}.zip`;

  // Resources live in one inset panel (header + zip button) so they read
  // clearly apart from the Result section. res-lettered images carry
  // their order badge (A, B, …) for "first image / second image" prompts.
  const resourceGrid = resourceFiles.length
    ? `<div class="post-images post-images-resources">${resourceFiles.map((img, j) => {
        const i = resultFiles.length + j;
        const badge = isRes(img) ? `<span class="res-badge">${resLetter(img)}</span>` : '';
        save();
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

  setHTML(app, `
    <div class="post-view">
      <div class="post-topnav">
        <a class="back-link" href="#/">&#8592; Back to all posts</a>
        <div class="post-cycle">

          ${navBtn(prev, 'Previous')}
          <span class="post-cycle-count">${idx + 1} / ${order.length}</span>
          ${navBtn(next, 'Next')}
        </div>
      </div>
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
  document.title = `${p.title} — PULSECHAIN GARDEN`;
  const focus = new URLSearchParams((location.hash.split('?')[1]) || '').get('img');
  if (focus) {
    const i = gallery.findIndex((f) => f === focus || f.endsWith('/' + focus));
    if (i >= 0) openLightbox(i);
  }
}



  return { renderList, renderPost };
}
