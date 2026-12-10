/** Look dials engine view — #/engine (iframe hosts the dials shell). */

export function createEngineViews(getEnv) {
  return {
    renderEngine() {
      const e = typeof getEnv === 'function' ? getEnv() : getEnv;
      const { app, setHTML } = e;
      setHTML(app, `
        <div class="look-dials-page" style="background:#000;min-height:100%">
          <iframe
            class="look-dials-frame"
            title="Engine"
            style="background:#000;color-scheme:dark"
            src="look-dials-mockup.html?v=20261210w"
          ></iframe>
        </div>`);
      document.title = 'Engine — PULSECHAIN GARDEN';
    }
  };
}
