/** Topbar nav + body page-class sync from the current route state. */

let engineScrollY = 0;

/** Kill parent scroll while Engine is open so iframe overscroll cannot peek the footer. */
function syncEngineScrollLock(onEngine) {
  const root = document.documentElement;
  root.classList.toggle("engine-page", onEngine);
  document.body.classList.toggle("engine-page", onEngine);

  if (onEngine) {
    if (document.body.dataset.engineLock !== "1") {
      engineScrollY = window.scrollY || window.pageYOffset || 0;
      document.body.dataset.engineLock = "1";
      window.scrollTo(0, 0);
    }
    return;
  }

  if (document.body.dataset.engineLock === "1") {
    delete document.body.dataset.engineLock;
    const y = engineScrollY;
    requestAnimationFrame(() => {
      window.scrollTo(0, y);
    });
  }
}

export function syncNav(state) {
  const navFor = state.view === "class" ? "class"
    : state.view === "assets" ? "plates"
    : (state.view === "memes" || state.view === "propaganda"
      || state.view === "originals" || state.view === "upscales"
      || state.view === "wallpapers") ? state.view
    : (state.view === "styles" || state.view === "style") ? "styles"
    : state.view === "links" ? "links"
    : state.view === "engine" ? "engine"
    : (state.view === "list" || state.view === "post") ? "list"
    : "";

  document.querySelectorAll(".nav-link").forEach((a) => {
    const on = a.getAttribute("data-nav") === navFor;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  const gallery = state.view !== "list" && state.view !== "post" && state.view !== "class"
    && state.view !== "privacy" && state.view !== "404" && state.view !== "engine";
  document.body.classList.toggle("assets-page", gallery);
  syncEngineScrollLock(state.view === "engine");
  document.body.dataset.view = state.view || "list";
}
