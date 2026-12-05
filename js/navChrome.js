/** Topbar nav + body page-class sync from the current route state. */

export function syncNav(state) {
  const navFor = state.view === 'class' ? 'class'
    : (state.view === 'assets' || state.view === 'memes' || state.view === 'cutouts'
      || state.view === 'propaganda' || state.view === 'logos'
      || state.view === 'originals' || state.view === 'upscales') ? state.view
    : (state.view === 'styles' || state.view === 'style') ? 'styles'
    : state.view === 'links' ? 'links'
    : state.view === 'engine' ? 'engine'
    : (state.view === 'list' || state.view === 'post') ? 'list'
    : '';

  document.querySelectorAll('.nav-link').forEach((a) => {
    const on = a.getAttribute('data-nav') === navFor;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  const gallery = state.view !== 'list' && state.view !== 'post' && state.view !== 'class'
    && state.view !== 'privacy' && state.view !== '404' && state.view !== 'engine';
  document.body.classList.toggle('assets-page', gallery);
  document.body.classList.toggle('engine-page', state.view === 'engine');
  document.body.dataset.view = state.view || 'list';
}
