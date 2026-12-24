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
