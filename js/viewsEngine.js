/** Look dials engine view — #/engine (in-page markup, no iframe). */
import { ENGINE_DIALS_HTML } from "./engineDialsHtml.js";

let unmountEngine = null;

export function createEngineViews(getEnv) {
  return {
    async renderEngine() {
      const e = typeof getEnv === "function" ? getEnv() : getEnv;
      const { app, setHTML } = e;
      if (typeof unmountEngine === "function") {
        try {
          unmountEngine();
        } catch {
          /* ignore */
        }
        unmountEngine = null;
      }
      setHTML(
        app,
        `<div class="engine-dials look-dials-page">${ENGINE_DIALS_HTML}</div>`
      );
      document.title = "Engine — PULSECHAIN GARDEN";
      const { mountLookDials } = await import("../scripts/look-dials-ui.mjs");
      unmountEngine = mountLookDials();
    }
  };
}
