/* N5 kanji sync: the merge. Pure functions, no DOM, no network.
   RULES (Soup, 2026-12-23)
   - state = every saved item with its own time: u[key] = [value (null = removed), t changed, r real review].
     Stars, last review day and review date of a card are ONE item, "card|<index>".
   - Newest wins per item, but a REAL review or star change (r) always beats a date the deck moved by itself (t only):
     opening the deck reshuffles overdue cards with no review done.
   - Logs (review history, misses, quiz runs) keep the entries of both devices. Miss counts: each device counts its own
     misses ("ln|card|device"), the total is the sum.
   - A saved key that is missing on a device is NOT a deletion. An empty device never wipes anything.
   - Import: "replace" starts a new epoch (e). A state with an older epoch loses as a whole, so every device takes the backup.
     "combine" merges the backup like one more device: the newer real review of each card wins.
   - The deck's own keys, ids and data format never change. Card ids are "n5-<index + 1>". */
(function (root) {
  const P = "n5kanji_", N = 103;
  const KEYS = ["tags_v1", "srs_sched_v1", "srs_reviewed_v1", "srs_history_v1", "srs_queue_v1", "srs_batches_v1", "lapse_v1", "mdrop_v1", "goal_v1", "rep_v1", "missed_v1", "insclr_v1", "insmix_v1", "wstreak_v1", "drill_v1", "quizhist_v1", "activity_v1", "mhist_v1", "srs_cap_v1", "srs_daily_v1"].map(k => P + k).concat("study_days_v1");
  const canon = v => v && typeof v === "object" ? (Array.isArray(v) ? "[" + v.map(canon).join() + "]" : "{" + Object.keys(v).sort().map(k => k + ":" + canon(v[k])).join() + "}") : JSON.stringify(v === undefined ? null : v);
  const eq = (a, b) => canon(a) === canon(b);
  const empty = () => ({ v: 1, u: {}, h: [], md: {}, runs: [], best: {}, act: {} });
  const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
  const back = (day, n) => new Date(Date.parse(day + "T12:00:00Z") - n * 864e5).toISOString().slice(0, 10);

  function read(L) {              // L = {storage key: raw text or null}
    const j = k => { try { const v = JSON.parse(L[P + k]); return v == null ? null : v; } catch (e) { return null; } };
    const o = k => { const v = j(k); return isObj(v) ? v : null; }, a = k => { const v = j(k); return Array.isArray(v) ? v : null; };
    return { tags: o("tags_v1"), sched: o("srs_sched_v1"), rev: o("srs_reviewed_v1"), hist: a("srs_history_v1"), queue: a("srs_queue_v1"), batches: a("srs_batches_v1"),
      lapse: o("lapse_v1"), mdrop: o("mdrop_v1"), goal: o("goal_v1"), rep: o("rep_v1"), missed: o("missed_v1"), clr: o("insclr_v1"), mix: a("insmix_v1"), ws: o("wstreak_v1"),
      drill: o("drill_v1"), qh: o("quizhist_v1"), act: o("activity_v1"), mh: o("mhist_v1"), cap: L[P + "srs_cap_v1"], daily: L[P + "srs_daily_v1"], days: L.study_days_v1 };
  }

  /* ---- logs: union, same order everywhere ---- */
  const hKey = h => [h.ts || h.d, h.i, h.src, h.f, h.t].join("|");
  function union(a, b, key, cmp, max) {
    const m = new Map(); a.concat(b).forEach(x => { if (x) m.set(key(x), x); });
    return [...m.values()].sort((x, y) => cmp(x, y) || (key(x) < key(y) ? -1 : 1)).slice(-max);
  }
  const uHist = (a, b) => union(a, b, hKey, (x, y) => (x.ts || Date.parse(x.d)) - (y.ts || Date.parse(y.d)), N * 3);
  const uDrop = (a, b) => union(a, b, x => x.d + "|" + x.f + "|" + x.t, (x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0, 8);
  const uRuns = (a, b) => union(a, b, x => String(x.t), (x, y) => x.t - y.t, 50);
  const better = (a, b) => !b || a.ok / a.n > b.ok / b.n || (a.ok / a.n === b.ok / b.n && (a.ms < b.ms || (a.ms === b.ms && canon(a) < canon(b))));
  function logs(A, B) {
    const out = { h: uHist(A.h || [], B.h || []), runs: uRuns(A.runs || [], B.runs || []), md: {}, best: Object.assign({}, A.best), act: {} };
    new Set(Object.keys(A.md || {}).concat(Object.keys(B.md || {}))).forEach(i => { out.md[i] = uDrop((A.md || {})[i] || [], (B.md || {})[i] || []); });
    Object.keys(B.best || {}).forEach(k => { if (better(B.best[k], out.best[k])) out.best[k] = B.best[k]; });
    [A.act, B.act].forEach(x => Object.keys(x || {}).forEach(d => { const p = out.act[d] || { r: 0, s: 0 }, q = x[d] || {}; out.act[d] = { r: Math.max(p.r, q.r | 0), s: Math.max(p.s, q.s | 0) }; }));
    return out;
  }

  /* ---- items ---- */
  const wins = (a, b) => !b || a[2] > b[2] || (a[2] === b[2] && (a[1] > b[1] || (a[1] === b[1] && canon(a[0]) > canon(b[0]))));
  function merge(A, B) {
    if ((A.e || 0) !== (B.e || 0)) return (A.e || 0) > (B.e || 0) ? A : B;
    const u = Object.assign({}, A.u);
    Object.keys(B.u || {}).forEach(k => { if (wins(B.u[k], u[k])) u[k] = B.u[k]; });
    return Object.assign({ v: 1, u }, A.e ? { e: A.e } : {}, logs(A, B));
  }
  const live = (S, pre) => Object.keys(S.u).filter(k => k.startsWith(pre + "|") && S.u[k][0] !== null).map(k => [k.slice(pre.length + 1), S.u[k][0], S.u[k][1]]);
  const missSum = (S, i) => live(S, "ln|" + i).reduce((n, x) => n + x[1], 0);

  /* What changed on this device since the last look. now = server-corrected ms, off = that correction.
     first = nothing was ever synced here: old data gets old times, so it never beats newer changes. */
  function diff(S, L, now, dev, first, off) {
    const d = read(L), u = Object.assign({}, S.u), real = [], out = Object.assign({}, S, { u });
    let ch = false;
    const put = (k, v, r) => { u[k] = [v === undefined ? null : v, first ? 1 : now, r || 0]; ch = true; };
    const old = k => u[k] ? u[k][0] : null;
    const oldTs = {}; (S.h || []).forEach(h => { oldTs[h.i] = Math.max(oldTs[h.i] || 0, h.ts || 0); });
    const newTs = {}; (d.hist || []).forEach(h => { if (h && h.ts > (oldTs[h.i] || 0)) newTs[h.i] = Math.max(newTs[h.i] || 0, h.ts); });
    /* cards; a big sudden loss of stars is damage, not study: ignore it (it is put back from the synced copy) */
    const had = live(S, "card").filter(x => x[1].g).length, has = d.tags ? Object.keys(d.tags).length : 0;
    const okTags = d.tags && !(had > 5 && has < had / 2);
    for (let i = 0; i < N; i++) {
      const k = "card|" + i, o = old(k) || { g: null, r: null, s: null };
      const n = { g: okTags ? d.tags["n5-" + (i + 1)] || null : o.g, r: d.rev && okTags ? d.rev[i] || o.r : o.r, s: d.sched && okTags ? d.sched[i] || null : o.s };
      if (eq(n, o) && !newTs[i]) continue;
      const act = n.g !== o.g || n.r !== o.r || !!newTs[i] || (!!n.s && !!o.s && ((n.s.s | 0) !== (o.s.s | 0) || !!n.s.lp !== !!o.s.lp));
      const at = newTs[i] ? Math.min(now, newTs[i] + (off || 0)) : first ? (n.r ? Date.parse(n.r + "T00:00:00Z") : 1) : now;
      put(k, n, act ? at : u[k] ? u[k][2] : 0);
      if (act) real.push(i);
    }
    /* item maps: {storage field: item key} */
    const map = (pre, now_, keep) => { if (!now_) return;
      Object.keys(now_).forEach(k => { if (!eq(now_[k], old(pre + "|" + k))) put(pre + "|" + k, now_[k]); });
      if (!keep) live(S, pre).forEach(x => { if (!(x[0] in now_)) put(pre + "|" + x[0], null); }); };
    if (d.lapse) {
      const v = {}; Object.keys(d.lapse).forEach(i => { v[i] = Object.assign({}, d.lapse[i]); delete v[i].n; });
      map("lap", v, true);
      Object.keys(d.lapse).forEach(i => { const by = (d.lapse[i].n | 0) - missSum(out, i); if (by) { const k = "ln|" + i + "|" + dev; put(k, (old(k) || 0) + by); } });
    }
    map("miss", d.missed, true); map("clr", d.clr); map("ws", d.ws, true); map("mh", d.mh, true);
    if (d.mix) { const m = {}; d.mix.forEach(p => { m[p[0] + "|" + p[1]] = 1; }); map("mix", m, true); }
    if (d.drill) { map("dr", d.drill.dr, true); map("cl", d.drill.cl, true); }
    const daily = (pre, date, ids) => { if (!date || !Array.isArray(ids)) return; const m = {}; ids.forEach(i => { m[i] = 1; });
      ids.forEach(i => { if (!old(pre + "|" + date + "|" + i)) put(pre + "|" + date + "|" + i, 1); });
      live(S, pre + "|" + date).forEach(x => { if (!m[x[0]]) put(pre + "|" + date + "|" + x[0], null); }); };
    if (d.goal) daily("gi", d.goal.date, d.goal.ids);
    if (d.rep) daily("rep", d.rep.d, d.rep.ids);
    [["goal", d.goal && d.goal.target], ["cap", d.cap], ["daily", d.daily], ["days", d.days]].forEach(x => { if (x[1] != null && !eq(x[1], old("val|" + x[0]))) put("val|" + x[0], x[1]); });
    const lg = logs(S, { h: d.hist || [], md: d.mdrop || {}, runs: (d.qh && d.qh.runs) || [], best: (d.qh && d.qh.best) || {}, act: d.act || {} });
    ["h", "md", "runs", "best", "act"].forEach(k => { if (!eq(lg[k], S[k])) ch = true; });
    return { S: Object.assign(out, lg), ch, real };
  }

  /* State → the deck's own saved data. prev = state before the merge (to see which cards the other device reviewed). */
  function write(S, L, prev, today) {
    const d = read(L), out = {}, set = (k, v) => { out[P + k] = JSON.stringify(v); };
    const cards = live(S, "card"), tags = {}, sched = {}, rev = {};
    cards.forEach(([i, c]) => { if (c.g) tags["n5-" + (+i + 1)] = c.g; if (c.r) rev[i] = c.r; if (c.s && c.g === "known") sched[i] = c.s; });
    if (cards.length) { set("tags_v1", tags); set("srs_sched_v1", sched); set("srs_reviewed_v1", rev); }
    if (S.h.length) set("srs_history_v1", S.h);
    const obj = (k, pre, cur) => { const o = {}; live(S, pre).forEach(x => { o[x[0]] = x[1]; }); if (cur || Object.keys(o).length) set(k, o); };
    const lp = {}; live(S, "lap").forEach(x => { lp[x[0]] = Object.assign({}, x[1], { n: missSum(S, x[0]) }); });
    if (Object.keys(lp).length) set("lapse_v1", lp);
    if (Object.keys(S.md).length) set("mdrop_v1", S.md);
    obj("missed_v1", "miss", d.missed); obj("insclr_v1", "clr", d.clr); obj("wstreak_v1", "ws", d.ws); obj("mhist_v1", "mh", d.mh);
    const mix = live(S, "mix").sort((a, b) => b[2] - a[2] || (a[0] < b[0] ? -1 : 1)).slice(0, 80).map(x => x[0].split("|")); if (mix.length) set("insmix_v1", mix);
    const dr = {}, cl = {}; live(S, "dr").forEach(x => { dr[x[0]] = x[1]; }); live(S, "cl").forEach(x => { cl[x[0]] = x[1]; });
    if (d.drill || Object.keys(dr).length || Object.keys(cl).length) set("drill_v1", Object.assign({}, d.drill, { dr, cl }));
    const val = k => S.u["val|" + k] && S.u["val|" + k][0];
    const last = (pre, cur) => live(S, pre).map(x => x[0].slice(0, 10)).concat(cur || "").sort().pop();
    const gd = last("gi", d.goal && d.goal.date);
    if (d.goal || gd || val("goal")) set("goal_v1", { target: val("goal") || 10, date: gd, ids: live(S, "gi|" + gd).map(x => x[0]) });
    const rd = last("rep", d.rep && d.rep.d); if (rd) set("rep_v1", { d: rd, ids: live(S, "rep|" + rd).map(x => +x[0]) });
    if (S.runs.length || Object.keys(S.best).length) set("quizhist_v1", { runs: S.runs, best: S.best });
    const act = {}, seen = {};
    S.h.forEach(h => { if (h.src === "review") (seen[h.d] = seen[h.d] || new Set()).add(h.i); });
    Object.keys(S.act).forEach(x => { act[x] = { r: Math.max(S.act[x].r, seen[x] ? seen[x].size : 0), s: S.act[x].s }; }); if (Object.keys(act).length) set("activity_v1", act);
    if (val("cap") != null) out[P + "srs_cap_v1"] = val("cap");
    if (val("daily") != null) out[P + "srs_daily_v1"] = val("daily");
    if (val("days") != null) out.study_days_v1 = val("days");
    /* today's queue: a card reviewed (or un-starred) on the other device leaves it */
    const gone = new Set(cards.filter(([i, c]) => { const a = S.u["card|" + i], b = prev.u["card|" + i]; return c.g !== "known" || (a[2] > (b ? b[2] : 0) && (!c.s || c.s.d > today)); }).map(x => +x[0]));
    if (d.batches) { const b = d.batches.map(x => Object.assign({}, x, { items: x.items.filter(i => !gone.has(+i)) })).filter(x => x.items.length); set("srs_batches_v1", b); set("srs_queue_v1", [].concat(...b.map(x => x.items))); }
    return out;
  }
  /* drop day items nobody needs any more */
  function tidy(S, today) {
    const cut = back(today, 4), cutA = back(today, 40), u = {}, act = {};
    Object.keys(S.u).forEach(k => { const m = /^(gi|rep)\|(\d{4}-\d\d-\d\d)/.exec(k); if (!m || m[2] >= cut) u[k] = S.u[k]; });
    Object.keys(S.act).forEach(d => { if (d >= cutA) act[d] = S.act[d]; });
    return Object.assign({}, S, { u, act });
  }
  /* Backup file → state. made = when it was exported (ms). A study plan's own card limits are left out: no plan online. */
  function fromBackup(data, made) {
    const L = {}; KEYS.forEach(k => { L[k] = typeof data[k] === "string" ? data[k] : null; });
    if (data.kanjihub_plan_v1) L[P + "srs_cap_v1"] = L[P + "srs_daily_v1"] = null;
    const S = diff(empty(), L, made, "backup", true, 0).S;
    Object.keys(S.u).forEach(k => { if (k.startsWith("ln|")) S.u[k] = [S.u[k][0], made, 0]; });
    return S;
  }
  const known = S => live(S, "card").filter(x => x[1].g === "known").length;
  root.N5Merge = { fromBackup, known, KEYS, empty, diff, merge, write, tidy, eq };
})(typeof window !== "undefined" ? window : globalThis);
