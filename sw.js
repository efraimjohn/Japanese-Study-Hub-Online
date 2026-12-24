// Raise V with every change, and the ?v= of vocab-ids.js, merge.js, wide.js and about.js here and in index.html with it.
// Offline shell: network first (3 s), then the saved copy. Never touches Supabase requests or the deck.
const V = "n5-shell-12", FILES = ["./", "app/config.js", "app/vocab-ids.js?v=12", "app/merge.js?v=12", "app/wide.js?v=12", "app/about.js?v=12", "app/manifest.webmanifest", "app/icons/study-hub-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("n5-shell-") && k !== V).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.open(V).then(async c => {
    try { const r = await Promise.race([fetch(e.request, { cache: "no-cache" }), new Promise((_, no) => setTimeout(no, 3000))]); if (r.ok) c.put(key, r.clone()); return r; }
    catch (x) { return (await c.match(key)) || fetch(e.request); }
  }));
});
