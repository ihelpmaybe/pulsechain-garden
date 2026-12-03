/** Hash routing for the garden SPA. */

export function readHash() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query || '');
  if (path.startsWith('post/')) {
    return { view: 'post', id: decodeURIComponent(path.slice(5)) };
  }
  if (path === 'assets' || path === 'cutouts') return { view: 'assets' };
  if (path === 'memes') return { view: 'memes' };
  if (path === 'propaganda' || path === 'logos') return { view: 'propaganda' };
  if (path === 'styles') return { view: 'styles' };
  if (path.startsWith('style/')) {
    return { view: 'style', id: decodeURIComponent(path.slice(6)) };
  }
  if (path === 'links') return { view: 'links' };
  if (path === 'privacy') return { view: 'privacy' };
  if (path !== '') return { view: '404' };
  return {
    view: 'list',
    q: params.get('q') || '',
    tag: params.get('tag') || '',
    sort: params.get('sort') || 'date-desc',
  };
}

/** Build list-query hash from control values. */
export function listHashFromControls({ q, tag, sort }) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (tag) params.set('tag', tag);
  if (sort && sort !== 'date-desc') params.set('sort', sort);
  const qs = params.toString();
  return qs ? `#/?${qs}` : '#/';
}
