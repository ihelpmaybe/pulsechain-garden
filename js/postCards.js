/** Post card / pair helpers for list + gallery views. */

export function createPostCards({
  getPosts,
  isFin,
  isMult,
  imageUrl,
  thumbUrl,
  escapeHtml,
  ICONS,
}) {
  function imagePairs() {
    const posts = getPosts();
    const pairs = [];
    const seen = new Set();
    const isCutoutPost = (p) =>
      (p.tags || []).includes('cutout') || /cutout/i.test(p.id || '');
    const stemNum = (file) => {
      const m = String(file).match(/^(?:fin|img)-(\d+)\./i);
      return m ? m[1] : null;
    };
    for (const p of posts) {
      if ((p.tags || []).includes('meme')) continue;
      // Parked odd Twitter / non-plate formats — not Plates, not Memes yet.
      if ((p.tags || []).includes('odd')) continue;
      // Source-photo packs stay on Originals — not Plates.
      if ((p.tags || []).includes('upscale-source')) continue;
      // Remaster cutouts (fin) belong on Plates; peek = same-pack remaster frame (img-ref).
      if ((p.tags || []).includes('upscale')) {
        const fins = (p.images || []).filter((f) => isFin(f) && !f.includes('/'));
        const refNames = new Set(((p.refs && p.refs['img-ref']) || []).map(String));
        let paired = false;
        for (const fin of fins) {
          const n = stemNum(fin);
          if (!n) continue;
          const refName = `ref-${n}.webp`;
          if (!refNames.has(refName)) continue;
          pairs.push({
            cutout: { post: p.id, file: fin, title: p.title },
            asset: { post: p.id, file: `img-ref/${refName}`, title: p.title },
          });
          paired = true;
        }
        if (paired) seen.add(p.id);
        continue;
      }
      const files = (p.images || []).filter((f) => !f.includes('/'));
      const cutoutPost = isCutoutPost(p);
      // One stack per fin-N ↔ img-N (never first-fin + first-img — that under-counted multi-fin packs).
      if (cutoutPost) {
        const fins = files.filter(isFin);
        let paired = false;
        for (const fin of fins) {
          const n = stemNum(fin);
          const other = n
            ? files.find((f) => !isFin(f) && !isMult(f) && stemNum(f) === n)
            : null;
          if (!other) continue;
          pairs.push({
            cutout: { post: p.id, file: fin, title: p.title },
            asset: { post: p.id, file: other, title: p.title },
          });
          paired = true;
        }
        if (paired) {
          seen.add(p.id);
          continue;
        }
      }
      if (p.pair && !seen.has(p.id)) {
        const o = posts.find((x) => x.id === p.pair);
        if (!o || seen.has(o.id)) continue;
        const cPost = cutoutPost ? p : (isCutoutPost(o) ? o : null);
        if (!cPost) continue;
        const aPost = cPost === p ? o : p;
        const cFile = (cPost.images || []).find(isFin)
          || (cPost.images || []).find((f) => !f.includes('/'));
        const aFile = (aPost.images || []).find((f) => !f.includes('/') && !isFin(f) && !isMult(f))
          || (aPost.images || []).find((f) => !f.includes('/'));
        if (!cFile || !aFile) continue;
        pairs.push({
          cutout: { post: cPost.id, file: cFile, title: cPost.title },
          asset: { post: aPost.id, file: aFile, title: aPost.title },
        });
        seen.add(p.id);
        seen.add(o.id);
      }
    }
    return pairs;
  }

  const pairHref = (end) =>
    `#/post/${encodeURIComponent(end.post)}?img=${encodeURIComponent(end.file)}`;

  const heroSrc = (post, file) =>
    (isFin(file) || isMult(file)) ? thumbUrl(post, file) : imageUrl(post, file);

  const railSrc = (post, file) =>
    (isFin(file) || isMult(file)) ? thumbUrl(post, `mini-${file}`) : thumbUrl(post, file);

  const isRes = (file) => /^res-[a-z]/i.test(file);
  const resLetter = (file) => (file.match(/^res-([a-z])/i) || [])[1]?.toUpperCase() || '';

  const promptText = (md) => {
    const m = md.match(/```[^\n]*\n([\s\S]*?)```/);
    return (m ? m[1] : md).trim();
  };

  const resourceCount = (p) => {
    const root = p.images.filter((f) => !isFin(f) && !isMult(f)).length;
    const refs = p.refs ? Object.values(p.refs).reduce((n, arr) => n + arr.length, 0) : 0;
    return root + refs;
  };

  const resourceBadge = (p) => {
    const n = resourceCount(p);
    if (!n) return '';
    const label = `${n} resource${n === 1 ? '' : 's'}`;
    return `<span class="hero-badge" title="${label}" aria-label="${label}">${n}${ICONS.image}</span>`;
  };

  function cardHero(p) {
    const multFiles = p.images.filter(isMult);
    if (multFiles.length >= 2) {
      return `<div class="post-hero post-hero-multi">
        <div class="post-hero-grid">${multFiles.slice(0, 4).map((img, i) =>
          `<img loading="lazy" src="${heroSrc(p, img)}" alt="${escapeHtml(p.title)} image ${i + 1}">`
        ).join('')}</div>
        ${resourceBadge(p)}
      </div>`;
    }
    if (!p.images.length) return '';
    const heroPos = /^\d{1,3}% \d{1,3}%$/.test(p.hero || '')
      ? ` style="object-position:${p.hero}"` : '';
    return `<div class="post-hero${isFin(p.images[0]) ? ' fin' : ''}">
      <img loading="lazy" src="${heroSrc(p, p.images[0])}" alt="${escapeHtml(p.title)}"${heroPos}>
      ${resourceBadge(p)}
    </div>`;
  }

  const getSourceLabel = (postId) => {
    const tpostId = postId.toLowerCase();
    return tpostId.startsWith('gpt-') ? 'GPT'
      : tpostId.startsWith('mj-') ? 'MJ'
      : tpostId.startsWith('gem-') ? 'GEM'
      : '';
  };

  const authorLink = (handle) =>
    `<a class="author-link" href="https://x.com/${encodeURIComponent(handle)}" target="_blank" rel="noopener">@${escapeHtml(handle)}</a>`;

  const postOrder = () =>
    [...getPosts()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

  return {
    imagePairs,
    pairHref,
    heroSrc,
    railSrc,
    isRes,
    resLetter,
    promptText,
    resourceCount,
    resourceBadge,
    cardHero,
    getSourceLabel,
    authorLink,
    postOrder,
  };
}
