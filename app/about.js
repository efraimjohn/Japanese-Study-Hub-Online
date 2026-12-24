/* Made by tools/changelog.py from CHANGELOG.md, src/about-core.js, src/backup-folder.js and src/about-site.js. Don't edit here. */
window.ABOUT = {
notes: [
 [
  "2026-12-25.3",
  [
   "Tapping the sync line shows only the sync status and Sync now",
   "Backup, import, About and Log out are in the main page's settings, the gear"
  ]
 ],
 [
  "2026-12-25.2",
  [
   "If choosing a hub file goes wrong, the page now says what happened",
   "The main page is called JLPT Study Hub",
   "Log out moved to the bottom of the settings"
  ]
 ],
 [
  "2026-12-25",
  [
   "Vocabulary is online: N5, N4 and N3 words with their own study plan, synced like the kanji",
   "Import works for backups of the vocabulary hub too",
   "The two hubs sit side by side on a tablet in landscape and on PC",
   "Syncing uses less mobile data"
  ]
 ],
 [
  "2026-12-24.2",
  [
   "The kanji hub's Settings show the backup folder; tap it to choose another one",
   "The \"Saved\" message says which folder the backup went to",
   "If the backup folder is gone, the next export asks for a new one"
  ]
 ],
 [
  "2026-12-24",
  [
   "Settings has an About section with the version and what's new",
   "References moved to About in each deck's settings"
  ]
 ],
 [
  "2026-12-23",
  [
   "First version: log in, study, and your progress follows you between devices, also after studying offline",
   "N5, N4 and N3 kanji with the study plan",
   "Main page with all the hubs, and a new app icon",
   "Install it as an app",
   "Import a backup from the offline hub",
   "Layouts for tablet and PC, with keyboard shortcuts on PC"
  ]
 ]
],
core: function (d, notes) {
  if (window.hubAbout) { window.hubAbout.notes = notes; return; }
  const A = window.hubAbout = { notes }, M = "January February March April May June July August September October November December".split(" ");
  const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const day = v => { const p = v.split(/[-.]/); return +p[2] + " " + M[p[1] - 1] + " " + p[0] + (p[3] ? " (" + p[3] + ")" : ""); };
  const css = d.createElement("style"); css.id = "ab-css";
  css.textContent = ".ab-box{border:1px solid var(--border);border-radius:12px;overflow:hidden;background:var(--card)}" +
    ".ab-r{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;padding:0 14px;border:0;background:none;color:var(--ink);font:inherit;font-size:15px;font-weight:700;text-align:left}" +
    ".ab-r+.ab-r{border-top:1px solid var(--border)}.ab-r span{color:var(--muted);font-weight:600}button.ab-r{cursor:pointer}" +
    ".ab-e{padding:12px 0;border-top:1px solid var(--border)}.ab-e h3{margin:0 0 4px;font-size:15px;font-weight:800;color:var(--ink)}" +
    ".ab-e ul{margin:0;padding-left:20px;font-size:15px;line-height:1.45;color:var(--ink);list-style:disc}.ab-e li{margin:3px 0}" +
    "#abSheet .kh-shade{z-index:40}#abSheet .kh-sheet{z-index:41}";
  d.head.appendChild(css);
  const close = () => { const s = d.getElementById("abSheet"); if (s) s.remove(); };
  A.open = () => {
    close(); const s = d.createElement("div"); s.id = "abSheet";
    s.innerHTML = '<div class="kh-shade" data-ab></div><div class="kh-sheet" role="dialog" aria-label="What\'s new"><div class="kh-handle"></div><h2>What\'s new</h2>' +
      A.notes.map(n => '<section class="ab-e"><h3>' + day(n[0]) + "</h3><ul>" + n[1].map(t => "<li>" + esc(t) + "</li>").join("") + "</ul></section>").join("") +
      '<button type="button" class="kh-done" data-ab>Done</button></div>';
    s.addEventListener("click", e => { if (e.target.closest("[data-ab]")) close(); });
    d.body.appendChild(s);
  };
  const add = () => {
    const p = d.querySelector('#khSheet .kh-sheet[aria-label="Settings"]'); if (!p) { close(); return; }
    if (p.querySelector(".ab")) return;
    const b = d.createElement("div"); b.className = "ab";
    b.innerHTML = '<div class="kh-thl" style="margin-top:16px;border-top:1px solid var(--border);padding-top:14px">About</div><div class="ab-box"><div class="ab-r">Version<span>' +
      A.notes[0][0].replace(/-/g, ".") + '</span></div><button type="button" class="ab-r">What\'s new<span aria-hidden="true">›</span></button></div>';
    b.querySelector("button").onclick = A.open;
    const done = [...p.querySelectorAll('.kh-done[data-kh="close"]')].pop(); if (done) done.before(b); else p.appendChild(b);
  };
  new MutationObserver(add).observe(d.body, { childList: true }); add();
},
folder: function (d) {
  if (window.khFolder || !window.showDirectoryPicker || typeof khLoadDir !== "function") return;
  const store = (mode, f) => khDirDB().then(db => new Promise((ok, no) => {
    const q = f(db.transaction(KH_DIR_STORE, mode).objectStore(KH_DIR_STORE)); q.onsuccess = () => { db.close(); ok(q.result || null); }; q.onerror = () => { db.close(); no(q.error); }; }));
  const peek = () => store("readonly", s => s.get(KH_DIR_KEY)).catch(() => null);          // no permission question
  const load = khLoadDir;
  khLoadDir = async function () {
    const h = await load(); if (!h) return null;
    try { await h.values().next(); } catch (e) { if (e && e.name === "NotFoundError") { await store("readwrite", s => s.delete(KH_DIR_KEY)).catch(() => {}); return null; } }
    return h;
  };
  const F = window.khFolder = {};
  F.change = async () => {
    try { await khSaveDir(await showDirectoryPicker({ mode: "readwrite", id: KH_DIR_DB })); } catch (e) { if (!e || e.name !== "AbortError") alert("Couldn't use that folder. Choose another one."); }
    draw();
  };
  const draw = async () => { const n = d.getElementById("khDirName"); if (!n) return; const h = await peek(); n.textContent = (h && h.name) || "Not chosen yet"; };
  const add = () => {
    const x = d.querySelector('#khSheet .kh-sheet[aria-label="Settings"] #khSetExport'); if (!x || d.getElementById("khDirName")) return;
    const b = d.createElement("div"); b.className = "ab-box"; b.style.marginBottom = "12px";
    b.innerHTML = '<button type="button" class="ab-r" style="gap:12px"><b style="font:inherit;white-space:nowrap">Backup folder</b><span style="display:flex;gap:8px;min-width:0"><span id="khDirName" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span><span aria-hidden="true">›</span></span></button>';
    b.firstChild.onclick = F.change; x.before(b); draw();
  };
  new MutationObserver(add).observe(d.body, { childList: true }); add();
}
};
/* About on the site (owner's pick, 2026-12-24, same as offline): version + What's new in the main page's settings and the
   hub's Settings; References in each deck's settings. Added by the page, so the uploaded hub file can stay as it is;
   a newer hub file that has its own About just gets the site's notes. Reads and writes no saved data. */
(() => {
const A = window.ABOUT;
A.version = A.notes[0][0].replace(/-/g, ".");
const ROW = "display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;padding:0 14px;margin:0 0 14px;border:1px solid var(--border);border-radius:12px;background:var(--card);color:inherit;font:inherit;font-size:15px;font-weight:700;text-align:left;cursor:pointer";
function deck(f) {
  const go = () => { try {
    const d = f.contentDocument, sh = d.querySelector("#goalSheetBg .goal-sheet"), done = sh && sh.querySelector(".done-btn"); if (!done || d.getElementById("abDeck")) return;
    const foot = d.querySelector("#homeScreen .foot"); if (foot) foot.remove();
    const b = d.createElement("div"); b.id = "abDeck";
    b.innerHTML = '<h3 style="text-align:left;font-size:15px;margin:16px 2px 8px">About</h3><button type="button" id="abRef" style="' + ROW + '">References<span aria-hidden="true">›</span></button>';
    b.querySelector("button").onclick = () => { f.contentWindow.closeGoalSheet(); f.contentWindow.openRefs(); };
    const last = () => { if (b.nextElementSibling !== done) done.before(b); };   // the looks are added later: About stays last
    last(); new MutationObserver(last).observe(sh, { childList: true });
  } catch (e) {} };
  f.addEventListener("load", go); if (f.contentDocument && f.contentDocument.readyState === "complete") go();
}
A.attach = w => { try {          // w = the hub's window, after it has loaded
  const d = w.document, s = d.createElement("script"); s.textContent = "(" + A.core + ")(document," + JSON.stringify(A.notes) + ");\n(" + A.folder + ")(document)"; d.body.appendChild(s);
  const lay = d.getElementById("deckLayer"), seen = () => lay.querySelectorAll("iframe").forEach(f => { if (!f.dataset.ab) { f.dataset.ab = 1; deck(f); } });
  seen(); new w.MutationObserver(seen).observe(lay, { childList: true });
} catch (e) {} };
/* an older uploaded hub file: its "Saved" message gets the folder's name too */
A.prep = html => html.replace('alert("Saved\\n" + folder + "/"', 'alert("Saved\\n" + root.name + "/" + folder + "/"');
A.list = () => A.notes.map(([v, t]) => { const p = v.split(/[-.]/), n = new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return "<h3>" + n + (p[3] ? " (" + p[3] + ")" : "") + "</h3><ul>" + t.map(x => "<li>" + x.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</li>").join("") + "</ul>"; }).join("");
})();
