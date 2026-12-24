/* Backup folder row in Settings > Backup (Soup, 2026-12-24, picked A). The hub remembers one folder for export and import in the
   browser, not with the file, so a copy of the hub in a new folder still used the old one. The row shows the folder and changes it.
   Folder deleted or moved: it is forgotten, and the next export asks again (before: it went to Downloads without a word).
   Same code in every hub: edit tools/backup-folder.js, then run tools/changelog.py. Never touches progress or old backups. */
(function (d) {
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
})
