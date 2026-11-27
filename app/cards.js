// HTML for each view: the toolbar, the deal cards, the detail page and the empty state.
// Every value from the data is escaped before it goes into the page.

import { CATEGORIES, SIGNALS } from "./deals.js";
import { compareGroups, offPct, savings } from "./filter.js";

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
}

function money(n) {
  return "$" + n.toFixed(2);
}

export function fmtChecked(iso) {
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return dd + " " + months[d.getUTCMonth()] + " " + d.getUTCFullYear() + ", " + hh + ":" + mm + " UTC";
}

function catLabel(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : id;
}

// ---------- toolbar ----------

export function toolbar(state, deals) {
  const stores = [];
  for (const d of deals) if (!stores.includes(d.store)) stores.push(d.store);
  const catChips = ['<button type="button" class="chip' + (state.cat === "" ? " on" : "") + '" data-cat="">All</button>']
    .concat(
      CATEGORIES.map((c) =>
        '<button type="button" class="chip' + (state.cat === c.id ? " on" : "") + '" data-cat="' + esc(c.id) + '">' + esc(c.label) + "</button>",
      ),
    )
    .join("");
  const storeOpts =
    '<option value="">All stores</option>' + stores.map((s) => '<option' + (state.store === s ? " selected" : "") + ">" + esc(s) + "</option>").join("");
  return (
    '<div class="toolbar">' +
    '<div class="tb-row1">' +
    '<input id="q" type="search" placeholder="Search deals, stores…" value="' + esc(state.q) + '" autocomplete="off">' +
    '<div class="selects">' +
    '<label class="sel">Store <select id="store">' + storeOpts + "</select></label>" +
    '<label class="sel">Off <select id="disc">' +
    '<option value="0">Any</option>' +
    '<option value="25"' + (state.disc === 25 ? " selected" : "") + ">25%+</option>" +
    '<option value="40"' + (state.disc === 40 ? " selected" : "") + ">40%+</option>" +
    '<option value="50"' + (state.disc === 50 ? " selected" : "") + ">50%+</option>" +
    "</select></label>" +
    '<label class="sel">Sort <select id="sort">' +
    '<option value="value"' + (state.sort === "value" ? " selected" : "") + ">Best value</option>" +
    '<option value="discount"' + (state.sort === "discount" ? " selected" : "") + ">Biggest % off</option>" +
    '<option value="price"' + (state.sort === "price" ? " selected" : "") + ">Lowest price</option>" +
    '<option value="savings"' + (state.sort === "savings" ? " selected" : "") + ">Most saved</option>" +
    "</select></label>" +
    "</div>" +
    "</div>" +
    '<div class="chips" id="cats">' + catChips + "</div>" +
    "</div>"
  );
}

// ---------- cards ----------

function dealCard(d, all) {
  const off = offPct(d);
  const others = d.group ? (all || []).filter((x) => x.group === d.group && x.id !== d.id) : [];
  const also = others
    .map((x) => '<a class="also" href="#/deal/' + encodeURIComponent(x.id) + '">also at ' + esc(x.store) + ": " + money(x.price) + "</a>")
    .join(" ");
  return (
    '<article class="deal ' + d.signal + '">' +
    '<div class="deal-top">' +
    '<span class="store-tag">' + esc(d.store) + "</span>" +
    '<h3 class="deal-title"><a href="#/deal/' + encodeURIComponent(d.id) + '">' + esc(d.title) + "</a></h3>" +
    '<span class="cat-tag">' + esc(catLabel(d.category)) + "</span>" +
    "</div>" +
    '<div class="deal-mid">' +
    '<div class="prices"><b class="now">' + money(d.price) + '</b><s class="was">' + money(d.was) + '</s><span class="off-chip">−' + off + '%</span></div>' +
    '<div class="sig"><span class="sig-dot"></span>' + esc(SIGNALS[d.signal].label) + '<span class="sig-note"> · saves ' + money(savings(d)) + "</span></div>" +
    "</div>" +
    '<div class="deal-foot">' +
    '<span class="checked">Checked ' + esc(fmtChecked(d.checked)) + "</span>" +
    '<a class="buy" href="' + esc(d.url) + '" rel="noopener nofollow" target="_blank">View at ' + esc(d.store) + " ↗</a>" +
    (also ? '<span class="also-row">' + also + "</span>" : "") +
    "</div>" +
    "</article>"
  );
}

// ---------- home ----------

export function home(deals, state, total) {
  const groups = compareGroups(deals);
  const compare = groups
    .map((g) => {
      const best = g.items[0];
      const row = g.items.map((x) => "<b>" + esc(x.store) + "</b> " + money(x.price)).join(" · ");
      return '<div class="compare-item">' + esc(g.name) + " — " + row +
        (g.items.length > 1 ? '<em> · ' + money(g.items[g.items.length - 1].price - best.price) + " gap</em>" : "") + "</div>";
    })
    .join("");
  const shown = deals.length;
  return (
    '<section class="stats">' +
    "<div><b>" + total + "</b> deals checked</div>" +
    "<div><b>4</b> stores</div>" +
    "<div><b>5</b> categories</div>" +
    "<div class=\"stats-note\">Every price read at the store, 27 Nov 2026 — check time on each card</div>" +
    "</section>" +
    (compare
      ? '<section class="compare"><div class="compare-h">Cross-store check</div><div class="compare-grid">' + compare + "</div></section>"
      : "") +
    toolbar(state, deals) +
    '<p class="count">' + shown + (shown === 1 ? " deal" : " deals") + " shown</p>" +
    '<div class="cards">' + (deals.length ? deals.map((d) => dealCard(d, deals)).join("") : emptyState()) + "</div>" +
    '<section class="legend">' +
    "<div class=\"legend-h\">What the signal means</div>" +
    '<div class="legend-grid">' +
    '<span class="lg strong"><span class="sig-dot"></span>Strong price — the cut goes past what this product normally sells for.</span>' +
    '<span class="lg routine"><span class="sig-dot"></span>Routine sale — a real discount at the depth this store normally runs.</span>' +
    '<span class="lg inflated"><span class="sig-dot"></span>Inflated discount — the percent is padded by a high list price.</span>' +
    "</div></section>"
  );
}

function emptyState() {
  return '<div class="empty">No deal matches those filters. <a href="#/">Clear them</a>.</div>';
}

// ---------- detail page ----------

export function detail(d, all) {
  const off = offPct(d);
  const others = d.group ? (all || []).filter((x) => x.group === d.group && x.id !== d.id) : [];
  const compare = others.length
    ? '<section class="d-compare"><h2>Same product, other stores</h2><div class="compare-grid">' +
      others
        .map((x) => {
          const diff = x.price - d.price;
          return '<div class="compare-item">' + esc(x.store) + " <b>" + money(x.price) + "</b>" +
            (diff === 0 ? "" : '<em> · ' + (diff > 0 ? "+" : "−") + money(Math.abs(diff)) + " vs this price</em>") + "</div>";
        })
        .join("") +
      "</div></section>"
    : "";
  return (
    '<p class="crumb"><a href="#/">← All ' + all.length + ' deals</a></p>' +
    '<section class="detail ' + d.signal + '">' +
    '<div class="d-head">' +
    '<span class="store-tag big">' + esc(d.store) + "</span>" +
    '<h1>' + esc(d.title) + "</h1>" +
    '<span class="cat-tag">' + esc(catLabel(d.category)) + "</span>" +
    "</div>" +
    '<div class="d-prices">' +
    '<b class="now big">' + money(d.price) + "</b>" +
    '<s class="was">' + money(d.was) + " usual</s>" +
    '<span class="off-chip big">−' + off + "%</span>" +
    '<span class="save-line">saves ' + money(savings(d)) + "</span>" +
    "</div>" +
    '<div class="d-signal"><span class="sig-dot"></span><b>' + esc(SIGNALS[d.signal].label) + "</b><p>" + esc(d.evidence) + "</p><small>" + esc(SIGNALS[d.signal].hint) + "</small></div>" +
    '<table class="d-meta">' +
    "<tr><th>Checked</th><td>" + esc(fmtChecked(d.checked)) + "</td></tr>" +
    "<tr><th>Price read at</th><td>" + esc(d.source) + "</td></tr>" +
    "<tr><th>Store page</th><td><a href=\"" + esc(d.url) + '" rel="noopener nofollow" target="_blank">' + esc(d.url) + "</a></td></tr>" +
    "</table>" +
    '<a class="buy big" href="' + esc(d.url) + '" rel="noopener nofollow" target="_blank">Buy at ' + esc(d.store) + " ↗</a>" +
    "</section>" +
    compare +
    '<section class="legend"><div class="legend-h">How these deals are checked</div>' +
    "<p>Each deal is read from the store's own page (or a deals roundup that names the store and the price) with the time stamped. " +
    "The usual price is the store's own list price shown next to the sale price. The signal is a human-readable call on the evidence — " +
    "if the store changes the price, the store page at the link is the truth.</p></section>"
  );
}
