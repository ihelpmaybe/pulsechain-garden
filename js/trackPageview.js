/** GoatCounter SPA pageviews — once per logical route path. */

let lastTrackedPath = null;

export function trackPageview() {
  const path = '/' + location.hash.replace(/^#\/?/, '').split('?')[0];
  if (path === lastTrackedPath) return;
  lastTrackedPath = path;
  const send = () => {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path });
      return true;
    }
    return false;
  };
  if (!send()) {
    let tries = 0;
    const timer = setInterval(() => {
      if (send() || ++tries >= 10) clearInterval(timer);
    }, 500);
  }
}
