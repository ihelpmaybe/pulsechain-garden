/** Hash routing for the garden SPA. */

import { CLASS_POST_ID } from './routes.js';

export function readHash() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query || '');
  if (path === 'class') {
    return { view: 'class', id: CLASS_POST_ID };
  }
  if (path.startsWith('post/')) {
    const id = decodeURIComponent(path.slice(5));
    // old deep links to the class lesson land on the named route
    if (id === CLASS_POST_ID) return { view: 'class', id: CLASS_POST_ID };
    return { view: 'post', id };
  }
  // Plates is the public name; assets/cutouts keep working as aliases.
  if (path === 'plates' || path === 'assets' || path === 'cutouts') return { view: 'assets' };
  if (path === 'originals') return { view: 'originals' };
  if (path === 'upscales') return { view: 'upscales' };
  if (path === 'memes') return { view: 'memes' };
  if (path === 'wallpapers' || path === 'wallpapers/') return { view: 'wallpapers', device: '' };
  if (path === 'wallpapers/phone') return { view: 'wallpapers', device: 'phone' };
  if (path === 'wallpapers/desktop') return { view: 'wallpapers', device: 'desktop' };
  if (path === 'propaganda' || path === 'logos') return { view: 'propaganda' };
  if (path === 'styles') return { view: 'styles' };
  if (path.startsWith('style/')) {
    return { view: 'style', id: decodeURIComponent(path.slice(6)) };
  }
  if (path === 'links') return { view: 'links' };
  if (path === 'engine') return { view: 'engine' };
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
