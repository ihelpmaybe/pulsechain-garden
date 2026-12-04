/** Look dials engine view — #/engine (iframe hosts the dials shell). */

export function createEngineViews(getEnv) {
  return {
    renderEngine() {
      const e = typeof getEnv === 'function' ? getEnv() : getEnv;
      const { app, setHTML } = e;
      setHTML(app, `
        <div class="look-dials-page">
          <iframe
            class="look-dials-frame"
            title="Look dials engine"
            src="look-dials-mockup.html?v=20261204g"
          ></iframe>
        </div>`);
      document.title = 'Engine — PULSECHAIN GARDEN';
    }
  };
}
