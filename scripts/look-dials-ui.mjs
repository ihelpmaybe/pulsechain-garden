/** Look dials mockup UI — thin shell over look-dials-engine. */
import {
  YEARS, STYLE_POOL, COLOR_POOL, MOOD_POOL, LOCATION_POOL, ASPECT_POOL, LOGO_CUES,
  assemble, byId, pickBestLogo, bestBridge, bridgePhrase,
  picksFromState, resolveHarmony
} from "./look-dials-engine.mjs";
import {
  HOLIDAY_POOL, assembleHoliday, holidayDialMatch, dealMatchedHand
} from "./look-dials-holiday-engine.mjs";

const HAND = 12; // denser three-column hands
const LEARN_KEY = "garden-look-dual-learn";
const LAYOUTS = [
  { id: "blocks", label: "Labeled blocks" },
  { id: "paragraph", label: "One paragraph" },
  { id: "short", label: "Short punchy" },
  { id: "bullets", label: "Bullets" }
];

const state = {
  year: "2026",
  style: null,
  color: null,
  mood: null,
  location: null,
  aspect: "1-1",
  holiday: "christmas",
  engineTab: "look", // look | holiday
  layout: 0,
  reimagine: false,
  logos: false,
  logoId: null,
  duals: true,
  hd: true
};

const hands = { style: [], color: [], mood: [], location: [] };

function loadLearn() {
  try { return JSON.parse(localStorage.getItem(LEARN_KEY) || "{}") || {}; }
  catch { return {}; }
}

function saveLearn(map) {
  try { localStorage.setItem(LEARN_KEY, JSON.stringify(map)); } catch { /* private */ }
}

function pairKey(a, b) {
  return [a, b].sort().join("|");
}

function learnBoost(a, b) {
  if (!a || !b) return;
  const map = loadLearn();
  map[pairKey(a, b)] = (map[pairKey(a, b)] || 0) + 1;
  saveLearn(map);
}

function recordCopyLearn() {
  const ids = [state.style, state.color, state.mood, state.year, state.location].filter(Boolean);
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) learnBoost(ids[i], ids[j]);
  }
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

function deal(pool, prevIds) {
  const prev = new Set(prevIds || []);
  let candidates = pool.filter((x) => !prev.has(x.id));
  if (candidates.length < HAND) candidates = pool.slice();
  return shuffle(candidates).slice(0, HAND);
}

function poolFor(key) {
  if (key === "style") return STYLE_POOL;
  if (key === "color") return COLOR_POOL;
  if (key === "mood") return MOOD_POOL;
  if (key === "location") return LOCATION_POOL;
  return [];
}

function redealHand(key) {
  const pool = poolFor(key);
  const prevIds = (hands[key] || []).map((x) => x.id);
  // On Holiday tab, Style/Color/Mood (and Location) redeals stay biased to the holiday pack
  if (
    state.engineTab === "holiday" &&
    (key === "style" || key === "color" || key === "mood" || key === "location")
  ) {
    const m = holidayDialMatch(state.holiday);
    const prefer =
      key === "style" ? m.styles
        : key === "color" ? m.colors
          : key === "mood" ? m.moods
            : m.locations;
    hands[key] = dealMatchedHand(pool, prefer, HAND, prevIds);
    if (prefer && prefer.length) {
      state[key] = prefer[Math.floor(Math.random() * prefer.length)];
    } else {
      const hand = hands[key];
      state[key] = hand.length ? hand[Math.floor(Math.random() * hand.length)].id : null;
    }
    return;
  }
  hands[key] = deal(pool, prevIds);
  // RNG also picks one chip from the new hand (not just reshuffles blanks)
  const hand = hands[key];
  state[key] = hand.length ? hand[Math.floor(Math.random() * hand.length)].id : null;
}

/** Sync Style / Color / Mood (/ Location) chips to the selected holiday. */
function applyHolidayMatch(opts = {}) {
  const toast = opts.toast !== false;
  const m = holidayDialMatch(state.holiday);
  if (m.style) state.style = m.style;
  if (m.color) state.color = m.color;
  if (m.mood) state.mood = m.mood;
  if (m.location) state.location = m.location;
  hands.style = dealMatchedHand(STYLE_POOL, m.styles, HAND);
  hands.color = dealMatchedHand(COLOR_POOL, m.colors, HAND);
  hands.mood = dealMatchedHand(MOOD_POOL, m.moods, HAND);
  if (m.locations && m.locations.length) {
    hands.location = dealMatchedHand(LOCATION_POOL, m.locations, HAND);
  }
  if (toast) {
    const hol = byId(HOLIDAY_POOL, state.holiday);
    flashToast(
      (hol ? hol.label : "Holiday") + " → matched style / color / mood",
      1600
    );
  }
}

function labelOrDash(pool, id) {
  const hit = byId(pool, id);
  return hit ? hit.label : "pick";
}

function flashToast(msg, ms) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => {
    t.classList.remove("show");
    t.textContent = "Copied";
  }, ms || 1400);
}

function fillYearSelect() {
  const sel = document.getElementById("year-select");
  sel.innerHTML = "";
  for (const item of YEARS) {
    const opt = document.createElement("option");
    opt.value = item.id;
    opt.textContent = item.label;
    if (item.id === state.year) opt.selected = true;
    sel.appendChild(opt);
  }
}

function fillHolidayGrid() {
  const el = document.getElementById("holidays");
  if (!el) return;
  el.innerHTML = "";
  for (const item of HOLIDAY_POOL) {
    const b = document.createElement("button");
    b.type = "button";
    const on = state.holiday === item.id;
    b.className = "chip holiday" + (on ? " on" : "");
    b.setAttribute("role", "option");
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.title = item.label + " — " + item.example;
    const lab = document.createElement("span");
    lab.className = "hol-lab";
    lab.textContent = item.label;
    const ex = document.createElement("span");
    ex.className = "hol-ex";
    ex.textContent = item.example;
    b.appendChild(lab);
    b.appendChild(ex);
    b.addEventListener("click", () => {
      state.holiday = item.id;
      applyHolidayMatch();
      render();
    });
    el.appendChild(b);
  }
}

function setEngineTab(tab) {
  const prev = state.engineTab;
  state.engineTab = tab === "holiday" ? "holiday" : "look";
  const title = document.getElementById("engine-title");
  const tag = document.getElementById("engine-tag");
  const dial = document.getElementById("dial-holiday");
  const pill = document.getElementById("pill-holiday");
  const onHoliday = state.engineTab === "holiday";
  if (title) title.textContent = onHoliday ? "PulseChain Garden · Holiday engine" : "PulseChain Garden · Engine";
  if (tag) {
    tag.textContent = onHoliday
      ? "Holiday · dials auto-match the season pack"
      : "Engine · RNG redeals chips · you pick after";
  }
  if (dial) dial.hidden = !onHoliday;
  if (pill) pill.hidden = !onHoliday;
  document.querySelectorAll("[data-engine-tab]").forEach((btn) => {
    const on = btn.getAttribute("data-engine-tab") === state.engineTab;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  if (onHoliday && prev !== "holiday") applyHolidayMatch();
  render();
}

function fillAspectGrid() {
  const el = document.getElementById("aspects");
  if (!el) return;
  el.innerHTML = "";
  for (const item of ASPECT_POOL) {
    const b = document.createElement("button");
    b.type = "button";
    const on = state.aspect === item.id;
    b.className = "chip aspect" + (on ? " on" : "");
    b.setAttribute("role", "option");
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.title = item.label + " — " + item.example;
    const frame = document.createElement("span");
    frame.className = "asp-frame";
    const box = document.createElement("span");
    box.className = "asp-box";
    box.style.aspectRatio = item.ratio;
    // Fit preview inside fixed frame: landscape max width, portrait max height
    const [rw, rh] = item.ratio.split("/").map((x) => Number(String(x).trim()));
    if (rw && rh) {
      if (rw >= rh) {
        box.style.width = "88%";
        box.style.height = "auto";
      } else {
        box.style.height = "88%";
        box.style.width = "auto";
      }
    }
    frame.appendChild(box);
    const ratio = document.createElement("span");
    ratio.className = "asp-ratio";
    ratio.textContent = item.label;
    const ex = document.createElement("span");
    ex.className = "asp-ex";
    ex.textContent = item.example;
    b.appendChild(frame);
    b.appendChild(ratio);
    b.appendChild(ex);
    b.addEventListener("click", () => {
      state.aspect = item.id;
      render();
    });
    el.appendChild(b);
  }
}

function fillLogoGrid() {
  const el = document.getElementById("logos");
  if (!el) return;
  el.innerHTML = "";
  const choices = [{ id: null, label: "Off", src: null }, ...LOGO_CUES];
  for (const item of choices) {
    const b = document.createElement("button");
    b.type = "button";
    const on =
      item.id === null
        ? !state.logos
        : state.logos && state.logoId === item.id;
    b.className = "chip" + (item.src ? " logo" : "") + (on ? " on" : "");
    b.setAttribute("role", "option");
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.title = item.label;
    if (item.src) {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.label;
      img.width = 56;
      img.height = 56;
      img.loading = "lazy";
      b.appendChild(img);
      const cap = document.createElement("span");
      cap.className = "cap";
      cap.textContent = item.label;
      b.appendChild(cap);
    } else {
      b.textContent = item.label;
    }
    b.addEventListener("click", () => {
      if (item.id === null) {
        state.logos = false;
        state.logoId = null;
      } else {
        state.logos = true;
        state.logoId = item.id;
      }
      render();
    });
    el.appendChild(b);
  }

  const picked = state.logos ? byId(LOGO_CUES, state.logoId) : null;
  const dl = document.getElementById("logo-download");
  const copyBtn = document.getElementById("logo-copy");
  if (dl) {
    if (picked && picked.src) {
      dl.hidden = false;
      dl.href = picked.src;
      dl.setAttribute("download", picked.src.split("/").pop() || "logo.webp");
      dl.textContent = "Download";
    } else {
      dl.hidden = true;
      dl.removeAttribute("href");
    }
  }
  if (copyBtn) {
    copyBtn.hidden = !(picked && picked.src);
  }
}

async function logoToPngBlob(src) {
  const res = await fetch(src);
  if (!res.ok) throw new Error("fetch failed");
  const blob = await res.blob();
  if (blob.type === "image/png") return blob;
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("image load failed"));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const png = await new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png");
    });
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function copyLogoToClipboard() {
  const picked = state.logos ? byId(LOGO_CUES, state.logoId) : null;
  if (!picked || !picked.src) {
    flashToast("Pick a logo first");
    return;
  }
  try {
    const png = await logoToPngBlob(picked.src);
    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      flashToast("Logo copied — paste into gen tool", 1800);
      return;
    }
  } catch {
    /* fall through to download */
  }
  // Fallback: trigger download if clipboard image write is blocked (file:// / older browser)
  const dl = document.getElementById("logo-download");
  if (dl && !dl.hidden) {
    dl.click();
    flashToast("Clipboard blocked — downloaded instead", 1800);
  } else {
    flashToast("Could not copy logo", 1600);
  }
}

function fillGrid(el, hand, key) {
  el.innerHTML = "";
  for (const item of hand) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (state[key] === item.id ? " on" : "");
    b.textContent = item.label;
    b.addEventListener("click", () => {
      state[key] = item.id;
      render();
    });
    el.appendChild(b);
  }
}

function promptText() {
  const opts = {
    layoutId: LAYOUTS[state.layout].id,
    learnMap: loadLearn()
  };
  if (state.engineTab === "holiday") return assembleHoliday(state, opts);
  return assemble(state, opts);
}

function render() {
  const p = picksFromState(state);
  const logoPick = state.logos ? pickBestLogo(state, p) : null;
  const bridge = state.duals ? bestBridge(state, p, loadLearn()) : null;
  const harmony = state.duals ? resolveHarmony(p) : null;

  document.getElementById("sum-year").textContent = byId(YEARS, state.year).label;
  document.getElementById("sum-style").textContent = labelOrDash(STYLE_POOL, state.style);
  document.getElementById("sum-color").textContent = labelOrDash(COLOR_POOL, state.color);
  document.getElementById("sum-mood").textContent = labelOrDash(MOOD_POOL, state.mood);
  document.getElementById("sum-location").textContent = labelOrDash(LOCATION_POOL, state.location);
  const hol = byId(HOLIDAY_POOL, state.holiday);
  const sumHol = document.getElementById("sum-holiday");
  if (sumHol) sumHol.textContent = hol ? hol.label : "pick";
  const asp = byId(ASPECT_POOL, state.aspect);
  document.getElementById("sum-aspect").textContent = asp ? asp.label : "pick";
  document.getElementById("sum-layout").textContent = LAYOUTS[state.layout].label;
  document.getElementById("sum-subject").textContent = state.reimagine ? "Reimagine" : "Plate lock";
  document.getElementById("sum-logo").textContent = state.logos
    ? (logoPick && logoPick.logo ? logoPick.logo.label : "on")
    : "off";
  document.getElementById("sum-duals").textContent = state.duals ? "on" : "off";
  document.getElementById("sum-hd").textContent = state.hd ? "on" : "off";
  document.getElementById("pack-count").textContent = state.logos
    ? (logoPick && logoPick.logo ? logoPick.logo.label : "on")
    : "off";
  document.getElementById("dual-bridge").textContent = bridge
    ? bridgePhrase(bridge)
    : (harmony ? "harmony on" : (state.duals ? "pick more dials" : "off"));

  document.getElementById("subject-mode").classList.toggle("on", state.reimagine);
  document.getElementById("subject-mode").setAttribute("aria-pressed", state.reimagine ? "true" : "false");
  document.getElementById("dual-mode").classList.toggle("on", state.duals);
  document.getElementById("dual-mode").setAttribute("aria-pressed", state.duals ? "true" : "false");
  document.getElementById("hd-mode").classList.toggle("on", state.hd);
  document.getElementById("hd-mode").setAttribute("aria-pressed", state.hd ? "true" : "false");

  document.getElementById("prompt").value = promptText();
  fillYearSelect();
  fillLogoGrid();
  fillAspectGrid();
  if (state.engineTab === "holiday") fillHolidayGrid();
  fillGrid(document.getElementById("styles"), hands.style, "style");
  fillGrid(document.getElementById("colors"), hands.color, "color");
  fillGrid(document.getElementById("moods"), hands.mood, "mood");
  fillGrid(document.getElementById("locations"), hands.location, "location");
}

function redealYear() {
  let next = YEARS[Math.floor(Math.random() * YEARS.length)].id;
  if (YEARS.length > 1) {
    while (next === state.year) next = YEARS[Math.floor(Math.random() * YEARS.length)].id;
  }
  state.year = next;
}

function redealLogo() {
  const next = LOGO_CUES[Math.floor(Math.random() * LOGO_CUES.length)];
  state.logos = true;
  state.logoId = next.id;
}

function redealAspect() {
  let next = ASPECT_POOL[Math.floor(Math.random() * ASPECT_POOL.length)].id;
  if (ASPECT_POOL.length > 1) {
    while (next === state.aspect) next = ASPECT_POOL[Math.floor(Math.random() * ASPECT_POOL.length)].id;
  }
  state.aspect = next;
}

function redealHoliday() {
  let next = HOLIDAY_POOL[Math.floor(Math.random() * HOLIDAY_POOL.length)].id;
  if (HOLIDAY_POOL.length > 1) {
    while (next === state.holiday) next = HOLIDAY_POOL[Math.floor(Math.random() * HOLIDAY_POOL.length)].id;
  }
  state.holiday = next;
  applyHolidayMatch({ toast: true });
}

function redeal(key) {
  if (key === "year") redealYear();
  else if (key === "logo") redealLogo();
  else if (key === "aspect") redealAspect();
  else if (key === "holiday") redealHoliday();
  else redealHand(key);
  render();
}

let liveAbort = null;

/** Mount dials UI into the current document (SPA or standalone mockup). Remount-safe. */
export function mountLookDials() {
  if (liveAbort) liveAbort.abort();
  liveAbort = new AbortController();
  const { signal } = liveAbort;

  document.querySelectorAll("[data-redeal]").forEach((btn) => {
    btn.addEventListener("click", () => redeal(btn.getAttribute("data-redeal")), { signal });
  });
  document.querySelectorAll("[data-engine-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setEngineTab(btn.getAttribute("data-engine-tab")), { signal });
  });
  document.getElementById("year-select").addEventListener("change", (e) => {
    state.year = e.target.value;
    render();
  }, { signal });
  document.getElementById("logo-copy").addEventListener("click", () => {
    copyLogoToClipboard();
  }, { signal });
  document.getElementById("build-prompt").addEventListener("click", () => {
    state.layout = (state.layout + 1) % LAYOUTS.length;
    render();
    flashToast("Shape: " + LAYOUTS[state.layout].label);
  }, { signal });
  document.getElementById("subject-mode").addEventListener("click", () => {
    state.reimagine = !state.reimagine;
    render();
    flashToast(state.reimagine ? "Subject: Reimagine" : "Subject: Plate lock");
  }, { signal });
  document.getElementById("dual-mode").addEventListener("click", () => {
    state.duals = !state.duals;
    render();
    const bridge = state.duals ? bestBridge(state, picksFromState(state), loadLearn()) : null;
    flashToast(
      state.duals ? (bridge ? "Duals: " + bridgePhrase(bridge) : "Dual words on") : "Dual words off",
      1600
    );
  }, { signal });
  document.getElementById("hd-mode").addEventListener("click", () => {
    state.hd = !state.hd;
    render();
    flashToast(state.hd ? "HD realism on" : "HD realism off");
  }, { signal });
  document.getElementById("copy").addEventListener("click", async () => {
    const text = document.getElementById("prompt").value;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      document.getElementById("prompt").select();
      document.execCommand("copy");
    }
    if (state.duals) recordCopyLearn();
    flashToast("Copied", 1200);
  }, { signal });

  redealHand("style");
  redealHand("color");
  redealHand("mood");
  redealHand("location");
  render();

  return () => {
    if (liveAbort) {
      liveAbort.abort();
      liveAbort = null;
    }
  };
}
