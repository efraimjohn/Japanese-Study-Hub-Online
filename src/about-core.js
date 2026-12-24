/* About section in Settings (Soup, 2026-12-24: picked "only in Settings": Settings > About > Version + What's new).
   DESIGN RULES: nothing on the home page and nothing opens by itself. What's new = the same bottom sheet as Settings,
   newest date first, short bullets; Done goes back to Settings. Uses the hub's own sheet styles and colours.
   Same code in every hub. Don't edit it inside app/*.html: edit tools/about.js and CHANGELOG.md, then run tools/changelog.py.
   Reads and writes no saved data. */
(function (d, notes) {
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
})
