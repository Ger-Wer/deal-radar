// The router and the glue: reads the page state from the URL hash, renders the view, and keeps
// the toolbar in sync. The hash is the whole state, so every view is linkable.
//
//   #/            the list (filters in the hash query)
//   #/deal/<id>   one deal

import { DEALS } from "./deals.js";
import { applyFilters, parseState, stateToHash } from "./filter.js";
import { detail, esc, home } from "./cards.js";

const app = document.getElementById("app");

function setState(state) {
  const hash = stateToHash(state);
  if (hash === location.hash) render(state);
  else location.hash = hash; // hashchange -> render
}

function bindToolbar(state) {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => setState({ ...state, q: q.value }));
  }
  document.querySelectorAll("#cats .chip").forEach((chip) => {
    chip.addEventListener("click", () => setState({ ...state, cat: chip.dataset.cat }));
  });
  const store = document.getElementById("store");
  const disc = document.getElementById("disc");
  const sort = document.getElementById("sort");
  if (store) store.addEventListener("change", () => setState({ ...state, store: store.value }));
  if (disc) disc.addEventListener("change", () => setState({ ...state, disc: Number(disc.value) || 0 }));
  if (sort) sort.addEventListener("change", () => setState({ ...state, sort: sort.value }));
}

function render(state) {
  window.__shotReady = false;
  const m = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (m) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(m[1]));
    document.title = (found ? found.title : "Not found") + " — Deal Radar";
    app.innerHTML = found ? detail(found, DEALS) : notFound();
  } else {
    document.title = "Deal Radar — real Black Friday deals, checked and time-stamped";
    const shown = applyFilters(DEALS, state);
    app.innerHTML = home(shown, state, DEALS.length);
    bindToolbar(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function notFound() {
  return '<section class="detail"><h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p></section>';
}

window.addEventListener("hashchange", () => render(parseState(location.hash)));
render(parseState(location.hash));
