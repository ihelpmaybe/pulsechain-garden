/** Session scroll restore across hash navigations. */

const SCROLL_KEY = 'garden-scroll';

export function readBootScroll(hash) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || 'null');
    return !!(saved && saved.hash === hash && saved.y > 0);
  } catch {
    return false;
  }
}

export function rememberScroll() {
  try {
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ hash: location.hash, y: window.scrollY }));
  } catch { /* private mode */ }
}

/**
 * @returns {{ routeHash: string, restoreOnBoot: boolean }}
 */
export function placeScroll(sameView, yBefore, restoreOnBoot) {
  let y = 0;
  if (sameView) y = yBefore;
  else if (restoreOnBoot) {
    try { y = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || 'null')?.y || 0; } catch { y = 0; }
  }
  if (!y) {
    window.scrollTo(0, 0);
  } else {
    const apply = () => window.scrollTo(0, y);
    apply();
    requestAnimationFrame(apply);
  }
  return { routeHash: location.hash, restoreOnBoot: false };
}
