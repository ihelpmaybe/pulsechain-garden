/** Topbar nav + body page-class sync from the current route state. */

export function syncNav(state) {
  const onEngine = state.view === "engine";

  const navFor = state.view === "class" ? "class"
    : state.view === "assets" ? "plates"
    : (state.view === "memes" || state.view === "propaganda"
      || state.view === "originals" || state.view === "upscales"
      || state.view === "wallpapers") ? state.view
    : (state.view === "styles" || state.view === "style") ? "styles"
    : state.view === "links" ? "links"
    : onEngine ? "engine"
    : (state.view === "list" || state.view === "post") ? "list"
    : "";

  document.querySelectorAll(".nav-link").forEach((a) => {
    const on = a.getAttribute("data-nav") === navFor;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  const gallery = state.view !== "list" && state.view !== "post" && state.view !== "class"
    && state.view !== "privacy" && state.view !== "404" && !onEngine;
  document.body.classList.toggle("assets-page", gallery);
  document.documentElement.classList.toggle("engine-page", onEngine);
  document.body.classList.toggle("engine-page", onEngine);
  if (!onEngine) {
    delete document.body.dataset.engineLock;
  }
  document.body.dataset.view = state.view || "list";
}
