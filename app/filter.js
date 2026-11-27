// Filtering and sorting, as pure functions over the deal list. The page state lives in the URL hash
// (#/?q=…&cat=…&store=…&disc=…&sort=…), so a filtered view is shareable and reproducible.

const SIGNAL_BONUS = { strong: 12, routine: 0, inflated: -30 };

export function offPct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function savings(d) {
  return d.was - d.price;
}

// Best value first: the discount, plus a bonus for deals the signal calls strong (and a heavy
// penalty for inflated ones, so a padded 74% never outranks a real 40%).
export function bestValueScore(d) {
  return offPct(d) + SIGNAL_BONUS[d.signal];
}

export function parseState(hash) {
  const q = {};
  const m = String(hash || "").match(/^#\/\?(.+)$/);
  if (m) {
    for (const part of m[1].split("&")) {
      const [k, v] = part.split("=");
      if (k && v !== undefined) q[decodeURIComponent(k)] = decodeURIComponent(v);
    }
  }
  return {
    q: q.q || "",
    cat: q.cat || "",
    store: q.store || "",
    disc: Number(q.disc) || 0,
    sort: q.sort || "value",
  };
}

export function stateToHash(state) {
  const parts = [];
  if (state.q) parts.push("q=" + encodeURIComponent(state.q));
  if (state.cat) parts.push("cat=" + encodeURIComponent(state.cat));
  if (state.store) parts.push("store=" + encodeURIComponent(state.store));
  if (state.disc) parts.push("disc=" + state.disc);
  if (state.sort && state.sort !== "value") parts.push("sort=" + state.sort);
  return parts.length ? "#/?" + parts.join("&") : "#/";
}

export function applyFilters(deals, state) {
  const needle = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.disc && offPct(d) < state.disc) return false;
    if (needle) {
      const hay = (d.title + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
  const by = {
    value: (a, b) => bestValueScore(b) - bestValueScore(a) || a.price - b.price || a.title.localeCompare(b.title),
    discount: (a, b) => offPct(b) - offPct(a) || a.price - b.price,
    price: (a, b) => a.price - b.price || offPct(b) - offPct(a),
    savings: (a, b) => savings(b) - savings(a) || offPct(b) - offPct(a),
  }[state.sort] || null;
  out = out.slice();
  out.sort(by);
  return out;
}

export function storesOf(deals) {
  const seen = [];
  for (const d of deals) if (!seen.includes(d.store)) seen.push(d.store);
  return seen;
}

// Products found in more than one store, with their prices side by side.
export function compareGroups(deals) {
  const groups = {};
  for (const d of deals) {
    if (!d.group) continue;
    (groups[d.group] = groups[d.group] || []).push(d);
  }
  return Object.keys(groups)
    .map((name) => ({ name, items: groups[name].sort((a, b) => a.price - b.price) }))
    .filter((g) => g.items.length > 1);
}
