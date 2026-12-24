/* Kanji + vocabulary sync (N5, N4, N3 + the study plan of each hub): the merge. Pure functions, no DOM, no network.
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
   - The deck's own keys, ids and data format never change. A card's place in the deck never changes; N4_IDS below and app/vocab-ids.js (made by src/make_hub.py) are that order.
   - The same rules run once per deck. Saved state: N5 kanji at the top level (as in the first version), the rest under x: { n4, n3, hub, vn5, vn4, vn3, vhub }.
     A state without x comes from the first version and just knows nothing about them.
   - Study plan (hub): the plan itself newest wins; its history and waiting log per day. Daily shares stay on the device and are recalculated.
   - A deck that goes from no known cards to some (login, import) builds today's queue again. */
(function (root) {
  const N4_IDS = [2,3,5,69,101,105,170,173,177,179,23,27,48,67,96,97,110,112,145,147,28,38,46,54,58,84,92,108,39,77,93,128,139,154,171,115,160,165,169,175,24,35,56,131,137,143,150,153,164,172,174,18,125,133,135,136,140,163,40,71,103,120,134,142,144,156,158,167,168,176,178,6,8,12,20,36,41,42,64,72,80,45,75,83,116,138,162,4,21,73,86,89,94,95,123,151,19,43,53,114,130,141,155,1,9,13,82,107,113,57,65,66,81,98,102,157,161,16,26,49,90,91,100,106,119,148,166,50,88,109,118,132,180,55,104,117,121,124,127,15,32,33,52,76,111,129,146,152,159,44,68,78,126,149,11,17,22,25,47,51,61,0,7,10,29,37,79,30,31,34,59,60,62,63,87,122,14,70,74,85,99,182];
  const count = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  function Deck(P, IDS, shared) {
  const N = IDS.length;
  const KEYS = ["tags_v1", "srs_sched_v1", "srs_reviewed_v1", "srs_history_v1", "srs_queue_v1", "srs_batches_v1", "lapse_v1", "mdrop_v1", "goal_v1", "rep_v1", "missed_v1", "insclr_v1", "insmix_v1", "wstreak_v1", "drill_v1", "quizhist_v1", "activity_v1", "mhist_v1", "srs_cap_v1", "srs_daily_v1"].map(k => P + k).concat(shared ? "study_days_v1" : []);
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
      const n = { g: okTags ? d.tags[IDS[i]] || null : o.g, r: d.rev && okTags ? d.rev[i] || o.r : o.r, s: d.sched && okTags ? d.sched[i] || null : o.s };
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
    [["goal", d.goal && d.goal.target], ["cap", d.cap], ["daily", d.daily], ["days", shared ? d.days : null]].forEach(x => { if (x[1] != null && !eq(x[1], old("val|" + x[0]))) put("val|" + x[0], x[1]); });
    const lg = logs(S, { h: d.hist || [], md: d.mdrop || {}, runs: (d.qh && d.qh.runs) || [], best: (d.qh && d.qh.best) || {}, act: d.act || {} });
    ["h", "md", "runs", "best", "act"].forEach(k => { if (!eq(lg[k], S[k])) ch = true; });
    return { S: Object.assign(out, lg), ch, real };
  }

  /* State → the deck's own saved data. prev = state before the merge (to see which cards the other device reviewed). */
  function write(S, L, prev, today) {
    const d = read(L), out = {}, set = (k, v) => { out[P + k] = JSON.stringify(v); };
    const cards = live(S, "card"), tags = {}, sched = {}, rev = {};
    cards.forEach(([i, c]) => { if (c.g) tags[IDS[+i]] = c.g; if (c.r) rev[i] = c.r; if (c.s && c.g === "known") sched[i] = c.s; });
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
    if (shared && val("days") != null) out.study_days_v1 = val("days");
    /* today's queue: a card reviewed (or un-starred) on the other device leaves it */
    const gone = new Set(cards.filter(([i, c]) => { const a = S.u["card|" + i], b = prev.u["card|" + i]; return c.g !== "known" || (a[2] > (b ? b[2] : 0) && (!c.s || c.s.d > today)); }).map(x => +x[0]));
    if (d.batches) { const b = d.batches.map(x => Object.assign({}, x, { items: x.items.filter(i => !gone.has(+i)) })).filter(x => x.items.length); set("srs_batches_v1", b); set("srs_queue_v1", [].concat(...b.map(x => x.items))); }
    /* first known cards on this device today: let the deck build today's queue again */
    const kn = X => live(X, "card").filter(x => x[1].g === "known").length; if (kn(S) && !kn(prev)) out[P + "srs_day_v1"] = null;
    return out;
  }
  /* drop day items nobody needs any more */
  function tidy(S, today) {
    const cut = back(today, 4), cutA = back(today, 40), u = {}, act = {};
    Object.keys(S.u).forEach(k => { const m = /^(gi|rep)\|(\d{4}-\d\d-\d\d)/.exec(k); if (!m || m[2] >= cut) u[k] = S.u[k]; });
    Object.keys(S.act).forEach(d => { if (d >= cutA) act[d] = S.act[d]; });
    return Object.assign({}, S, { u, act });
  }
  const known = S => live(S, "card").filter(x => x[1].g === "known").length;
  return { P, KEYS, diff, merge, write, tidy, live, known, eq, empty };
  }

  const vid = (k, w) => root.VOCAB_IDS[k].map(x => typeof x === "string" ? x : k + "-" + String(x).padStart(w, "0"));
  const DECKS = { n5: Deck("n5kanji_", count(103, i => "n5-" + (i + 1)), true), n4: Deck("n4kanji_", N4_IDS.map(n => "k-" + n)), n3: Deck("n3kanji_", count(344, i => "n3-" + (i + 1))),
    vn5: Deck("n5unified_", vid("n5", 3)), vn4: Deck("n4unified_", vid("n4", 0)), vn3: Deck("n3unified_", vid("n3", 4)) };
  /* the hubs: their decks and the part with their study plan */
  const HUBS = { kanji: { decks: ["n5", "n4", "n3"], plan: "hub", H: "kanjihub_" }, vocab: { decks: ["vn5", "vn4", "vn3"], plan: "vhub", H: "vocabhub_" } };
  const { eq, empty, live } = DECKS.n5;
  const json = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  /* the study plan, same shape as a deck */
  const Plan = H => { const HK = { plan: H + "plan_v1", hi: H + "plan_hist_v1", wa: H + "plan_wait_v1" }; return { KEYS: Object.values(HK), merge: DECKS.n5.merge, tidy: S => S,
    diff(S, L, now, dev, first) {
      const u = Object.assign({}, S.u), t = first ? 1 : now; let ch = false;
      const put = (k, v) => { if (!u[k] || !eq(u[k][0], v)) { u[k] = [v, t, 0]; ch = true; } }, p = json(L[HK.plan]);
      if (p && p.start) put("plan|v", p);
      ["hi", "wa"].forEach(k => { const m = json(L[HK[k]]) || {}; Object.keys(m).forEach(d => put(k + "|" + d, m[d])); });
      return { S: Object.assign({}, S, { u }), ch, real: [] };
    },
    write(S) {
      const out = {}, map = k => { const o = {}; live(S, k).sort((a, b) => a[0] < b[0] ? -1 : 1).forEach(x => { o[x[0]] = x[1]; }); return o; };
      if (S.u["plan|v"]) out[HK.plan] = JSON.stringify(S.u["plan|v"][0]);
      ["hi", "wa"].forEach(k => { const o = map(k); if (Object.keys(o).length) out[HK[k]] = JSON.stringify(o); });
      return out;
    } }; };
  const PARTS = Object.assign({ n5: DECKS.n5, n4: DECKS.n4, n3: DECKS.n3, hub: Plan(HUBS.kanji.H) }, DECKS, { vhub: Plan(HUBS.vocab.H) }), NAMES = Object.keys(PARTS);
  const part = (S, k) => k === "n5" ? S : (S.x && S.x[k]) || empty();
  const join = f => { const o = Object.assign({}, f("n5")); o.x = {}; NAMES.slice(1).forEach(k => { o.x[k] = f(k); }); return o; };
  const bare = S => { const o = Object.assign({}, S); delete o.x; return o; };
  const KEYS = [].concat(...NAMES.map(k => PARTS[k].KEYS));

  /* touched = the saved keys that changed since the last look (nothing given = look at all): a deck nobody touched is skipped */
  function diffAll(S, L, now, dev, first, off, touched) {
    let ch = false; const real = [];
    const out = join(k => { const s = bare(part(S, k)); if (touched && !PARTS[k].KEYS.some(x => touched.includes(x))) return s; const d = PARTS[k].diff(s, L, now, dev, k === "n5" ? first : !Object.keys(s.u).length, off); ch = ch || d.ch; d.real.forEach(i => real.push(k + ":" + i)); return d.S; });
    return { S: out, ch, real };
  }
  const mergeAll = (A, B) => join(k => PARTS[k].merge(bare(part(A, k)), bare(part(B, k))));
  const tidyAll = (S, t) => join(k => PARTS[k].tidy(part(S, k), t));
  /* → { key: text, or null = remove }. A part with a new epoch (replaced by a backup) starts clean. again = parts whose queue is built again. */
  function writeAll(S, L, prev, today, again) {
    const out = {};
    NAMES.forEach(k => { const D = PARTS[k], a = part(S, k), b = part(prev, k), reset = (a.e || 0) !== (b.e || 0); let l = L;
      if (reset) { l = Object.assign({}, L); D.KEYS.forEach(x => { l[x] = null; out[x] = null; }); }
      Object.assign(out, D.write(a, l, b, today)); if (D.P && (reset || (again || []).includes(k))) out[D.P + "srs_day_v1"] = null; });
    Object.values(HUBS).forEach(h => { if (h.decks.some(k => out[DECKS[k].P + "srs_day_v1"] === null)) out[h.H + "plan_day_v1"] = null; });   // shares are worked out again
    return out;
  }
  const knownAll = S => { const o = {}; Object.keys(DECKS).forEach(k => { o[k] = DECKS[k].known(part(S, k)); }); return o; };

  /* Backup file → { S, parts }: parts = the decks that have progress in it (+ the plan). made = when it was exported (ms).
     Everything gets old times (2: just above a fresh device's defaults), so newer changes win; reviews keep their real time. */
  function fromBackup(data, made) {
    const L = {}; KEYS.forEach(k => { L[k] = typeof data[k] === "string" ? data[k] : null; });
    const S = diffAll(empty(), L, made, "backup", true, 0).S;
    NAMES.forEach(k => { const u = part(S, k).u; Object.keys(u).forEach(x => { u[x] = [u[x][0], x.startsWith("ln|") ? made : 2, u[x][2]]; }); });
    const parts = Object.keys(DECKS).filter(k => live(part(S, k), "card").length); Object.values(HUBS).forEach(h => { if (h.decks.some(k => parts.includes(k)) && part(S, h.plan).u["plan|v"]) parts.push(h.plan); });
    return { S, parts };
  }
  /* replace: the parts in the backup start a new epoch, the others stay as they are. combine: merge under the current epoch. */
  const bring = (S, pack, replace, now) => join(k => { const cur = bare(part(S, k)); if (!pack.parts.includes(k)) return cur; const b = bare(part(pack.S, k));
    return replace ? Object.assign({}, b, { e: now }) : PARTS[k].merge(cur, Object.assign({}, b, cur.e ? { e: cur.e } : {})); });
  root.N5Merge = { KEYS, DECKS, HUBS, empty, eq, diff: diffAll, merge: mergeAll, write: writeAll, tidy: tidyAll, known: knownAll, fromBackup, bring, part };
})(typeof window !== "undefined" ? window : globalThis);
