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
            title="Engine"
            src="look-dials-mockup.html?v=20261210v"
          ></iframe>
        </div>`);
      document.title = 'Engine — PULSECHAIN GARDEN';
    }
  };
}
