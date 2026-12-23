// Two simulated devices, no network. Run: node tools/test_merge.mjs
import fs from "fs"; import vm from "vm"; import assert from "assert";
vm.runInThisContext(fs.readFileSync(new URL("../app/merge.js", import.meta.url), "utf8"));
const M = globalThis.N5Merge, T0 = Date.parse("2026-12-23T04:00:00Z"), D = "2026-12-23", P = "n5kanji_";
class Dev {
  constructor(id, skew = 0) { this.id = id; this.skew = skew; this.L = {}; this.S = M.empty(); }
  g(k) { return this.L[P + k] ? JSON.parse(this.L[P + k]) : null; } p(k, v) { this.L[P + k] = JSON.stringify(v); }
  star(i, tag, t) { const o = this.g("tags_v1") || {}; o["n5-" + (i + 1)] = tag; this.p("tags_v1", o); const s = this.g("srs_sched_v1") || {}; if (tag === "known") s[i] = { s: 2, d: "2026-12-30" }; else delete s[i]; this.p("srs_sched_v1", s); this.log(i, "study", t); }
  log(i, src, t) { const h = this.g("srs_history_v1") || []; h.push({ d: D, i, f: "known", t: "known", src, ts: t + this.skew }); this.p("srs_history_v1", h); const r = this.g("srs_reviewed_v1") || {}; r[i] = D; this.p("srs_reviewed_v1", r); }
  review(i, ok, t) { const s = this.g("srs_sched_v1"), c = s[i].s; s[i] = ok ? { s: c + 1, d: "2027-01-08" } : { s: Math.max(0, c - 2), d: "2026-12-24", lp: 1 }; this.p("srs_sched_v1", s); this.log(i, "review", t);
    if (!ok) { const l = this.g("lapse_v1") || {}; l[i] = { n: ((l[i] || {}).n || 0) + 1, c: [], d: D, pend: true }; this.p("lapse_v1", l); }
    const b = (this.g("srs_batches_v1") || []).map(x => ({ ...x, items: x.items.filter(y => y !== i) })); this.p("srs_batches_v1", b); }
  look(t) { const r = M.diff(this.S, this.L, t, this.id, false, -this.skew); this.S = r.S; return r; }
  pull(o, t) { this.look(t); const prev = this.S; this.S = M.merge(this.S, JSON.parse(JSON.stringify(o.S))); Object.assign(this.L, M.write(this.S, this.L, prev, D)); }
}
const both = (a, b, t) => { a.look(t); b.look(t); const A = { S: a.S }, B = { S: b.S }; a.pull(B, t); b.pull(A, t); };
const start = (skewB = 0) => { const a = new Dev("A"), b = new Dev("B", skewB); for (let i = 0; i < 20; i++) a.star(i, "known", T0 - 9e8 + i); a.look(T0 - 8e8); b.pull(a, T0 - 7e8); return [a, b]; };
const same = (a, b) => { assert(M.eq(a.S, b.S), "states equal"); assert(M.eq(a.g("srs_sched_v1"), b.g("srs_sched_v1"))); assert(M.eq(a.g("tags_v1"), b.g("tags_v1"))); };
const t = (n, f) => { f(); console.log("ok  " + n); };
t("new device gets everything", () => { const [a, b] = start(); same(a, b); assert.equal(Object.keys(b.g("tags_v1")).length, 20); });
t("both offline: no review lost", () => { const [a, b] = start(); for (let i = 0; i < 5; i++) a.review(i, true, T0 + i); for (let i = 5; i < 10; i++) b.review(i, true, T0 + i); both(a, b, T0 + 1e5); same(a, b);
  const h = b.g("srs_history_v1").filter(x => x.src === "review"); assert.equal(h.length, 10); for (let i = 0; i < 10; i++) assert.equal(a.g("srs_sched_v1")[i].s, 3); });
t("wrong then right: later answer sets the date, the miss still counts", () => { const [a, b] = start(); a.review(3, false, T0); b.review(3, true, T0 + 6e4); both(a, b, T0 + 1e5); same(a, b); assert.equal(a.g("srs_sched_v1")[3].s, 3); assert.equal(b.g("lapse_v1")[3].n, 1); });
t("right then wrong", () => { const [a, b] = start(); a.review(3, true, T0); b.review(3, false, T0 + 6e4); both(a, b, T0 + 1e5); same(a, b); assert.equal(a.g("srs_sched_v1")[3].lp, 1); });
t("missed on both: count 2, stable after more syncs", () => { const [a, b] = start(); a.review(3, false, T0); b.review(3, false, T0 + 5); both(a, b, T0 + 1e5); both(a, b, T0 + 2e5); same(a, b); assert.equal(a.g("lapse_v1")[3].n, 2); });
t("clock 3 hours fast on one device: real order still wins", () => { const [a, b] = start(3 * 36e5); b.review(3, false, T0); a.review(3, true, T0 + 6e4); both(a, b, T0 + 1e5); same(a, b); assert.equal(b.g("srs_sched_v1")[3].s, 3); });
t("deck moving dates by itself never beats a review", () => { const [a, b] = start(); a.review(3, true, T0); a.look(T0 + 10); const s = b.g("srs_sched_v1"); for (let i = 0; i < 20; i++) s[i] = { ...s[i], d: "2027-01-02", o: "2026-12-20" }; b.p("srs_sched_v1", s); both(a, b, T0 + 9e6); same(a, b); assert.equal(b.g("srs_sched_v1")[3].s, 3); assert.equal(b.g("srs_sched_v1")[3].d, "2027-01-08"); });
t("empty, wiped or damaged device never wipes the saved data", () => { const [a, b] = start(); b.L = {}; both(a, b, T0); same(a, b); assert.equal(Object.keys(a.g("tags_v1")).length, 20); b.p("tags_v1", {}); b.p("srs_sched_v1", {}); both(a, b, T0 + 5); assert.equal(Object.keys(a.g("tags_v1")).length, 20); assert.equal(Object.keys(b.g("tags_v1")).length, 20); const c = new Dev("C"); both(a, c, T0 + 9); same(a, c); });
t("star taken off travels too", () => { const [a, b] = start(); a.star(2, "seen", T0); both(a, b, T0 + 5); same(a, b); assert.equal(b.g("tags_v1")["n5-3"], "seen"); assert(!b.g("srs_sched_v1")[2]); });
t("reviewed on one device: leaves the other's queue", () => { const [a, b] = start(); for (const x of [a, b]) x.p("srs_batches_v1", [{ id: "d1", d: D, n0: 3, items: [1, 2, 3] }]); a.review(1, true, T0); both(a, b, T0 + 5); assert.deepEqual(b.g("srs_queue_v1"), [2, 3]); assert.deepEqual(a.g("srs_queue_v1"), [2, 3]); });
t("today's studied list joins", () => { const [a, b] = start(); a.p("goal_v1", { target: 10, date: D, ids: ["n5-1", "n5-2"] }); b.p("goal_v1", { target: 10, date: D, ids: ["n5-2", "n5-3"] }); both(a, b, T0); assert.deepEqual(a.g("goal_v1").ids.sort(), ["n5-1", "n5-2", "n5-3"]); });
const backup = () => { const o = new Dev("off"); for (let i = 0; i < 60; i++) o.star(i, "known", T0 - 5e8 + i); for (let i = 0; i < 60; i++) { const s = o.g("srs_sched_v1"); s[i] = { s: 5, d: "2027-01-20" }; o.p("srs_sched_v1", s); } o.p("lapse_v1", { 7: { n: 4, c: [], d: "2026-12-01" } }); return M.fromBackup({ ...o.L, kanjihub_plan_v1: "{}", n5kanji_srs_cap_v1: "5" }, T0 - 1e8); };
t("import, combine: newer reviews stay, the rest comes from the backup", () => { const [a, b] = start(); b.review(3, false, T0); b.look(T0 + 1); a.look(T0 + 2); const bk = { S: backup() }; a.pull(bk, T0 + 3); a.pull(bk, T0 + 4); both(a, b, T0 + 5); same(a, b); assert.equal(Object.keys(b.g("tags_v1")).length, 60); assert.equal(b.g("srs_sched_v1")[30].s, 5); assert.equal(b.g("srs_sched_v1")[3].lp, 1); assert.equal(a.g("lapse_v1")[7].n, 4); assert(!a.L.n5kanji_srs_cap_v1); });
t("import, replace: every device takes the backup, old copies can't come back", () => { const [a, b] = start(); a.star(90, "known", T0); b.star(91, "known", T0); both(a, b, T0 + 1); const stale = JSON.parse(JSON.stringify({ S: b.S })); const T = { ...backup(), e: T0 + 2 }; a.S = T; for (const k in a.L) delete a.L[k]; Object.assign(a.L, M.write(T, a.L, stale.S, D)); b.pull(a, T0 + 3); a.pull(stale, T0 + 4); same(a, b); assert.equal(Object.keys(b.g("tags_v1")).length, 60); assert(!b.g("tags_v1")["n5-92"]); b.review(5, true, T0 + 5); both(a, b, T0 + 6); same(a, b); assert.equal(a.g("srs_sched_v1")[5].s, 6); });
t("300 random runs, 3 devices: all end the same, every review kept", () => { let x = 7; const R = n => (x = (x * 48271) % 2147483647) % n;
  for (let q = 0; q < 300; q++) { const [a, b] = start(); const c = new Dev("C"); c.pull(a, T0 - 6e8); const ds = [a, b, c]; let now = T0, n = 0;
    for (let s = 0; s < 25; s++) { now += 1e4; const d = ds[R(3)], i = R(20); if (R(4) === 0) d.pull(ds[R(3)], now); else { d.review(i, R(3) > 0, now); n++; d.look(now); } }
    for (let r = 0; r < 2; r++) for (const d of ds) for (const o of ds) if (o !== d) d.pull(o, now + 1e5);
    same(a, b); same(b, c); assert.equal(a.g("srs_history_v1").filter(h => h.src === "review").length, n);
    const miss = a.g("srs_history_v1"); const last = {}; miss.forEach(h => { last[h.i] = h; }); } });
