/* Wide layouts for tablet (portrait, landscape) and PC. Phones never get any of this: it only switches on when the
   screen's short side is 600px or more. The hub file itself is not changed; the page adds these styles to its frames.

   DESIGN RULES (owner's picks 2026-12-23, checked by two design audits)
   - Same screens and same order as on the phone. Every section is a full-width row; tiles inside a row are equal.
   - Kanji page: study plan alone on its row, then the decks: 3 across from 1000px, one column below that.
   - Deck home from 1000px: Today · Mastery + Daily Review · topics + All Cards + Insights. Below 1000px one column.
   - No split views, no side menu (maybe on PC once a second hub is online), at most 3 columns of tiles.
   - Main page: the online hubs side by side from 1000px. Vocabulary uses the same rules; only the word sizes differ (class w-voc).
   - One edge: 28px gutter, content at most 1184px; card and review 760px, with their counters on the same edge.
   - Kanji in the grid about 45% of the cell. The review question is stronger than "Last reviewed".
   - Changed the hub's markup? Check the class names used here. */
(function () {
const HUB = `
@media(min-width:700px){
#hub.wrap{max-width:1240px!important;padding-left:28px!important;padding-right:28px!important}
#hub .hub-head{margin-bottom:12px!important}
#hub #tiles{display:grid!important;grid-template-columns:minmax(0,1fr);gap:14px}#hub #tiles .tile{margin:0!important;height:100%}
#hub .sp-tile{padding:18px 22px!important;margin-bottom:22px!important}
#hub .sp-tile:not(.sp-off){display:grid!important;grid-template-columns:minmax(0,5fr) minmax(0,8fr);grid-template-rows:auto auto 1fr auto auto 22px;column-gap:28px;row-gap:8px}
#hub .sp-top,#hub .sp-nudge,#hub .sp-warn{grid-column:1/-1}#hub .sp-h{font-size:22px!important}
#hub .sp-sub{grid-column:1;grid-row:2/4;font-size:13.5px!important}#hub .sp-split{grid-column:1;grid-row:4;height:38px!important;margin:0 36px 0 0!important}#hub .sp-split i{font-size:14px!important}
#hub .sp-today{grid-column:1;grid-row:5;font-size:14px!important}#hub .sp-off .sp-sub{font-size:14px!important}
#hub .sp-ch{grid-column:2;grid-row:2/6;width:100%;height:180px;margin:0!important;overflow:visible}#hub .sp-ch text{font-size:14px!important;paint-order:stroke;stroke:var(--card,#fffdf4);stroke-width:4px}
#hub .sp-lg>[hidden]{display:none!important}#hub .sp-lg{grid-column:2;grid-row:6;justify-self:center;margin:0!important;font-size:13px!important}
}
@media(min-width:1000px){
#hub #tiles{grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}#hub #tiles .tile{padding-top:18px;padding-bottom:18px}
#hub .sp-tile:not(.sp-off){grid-template-columns:minmax(0,1fr) minmax(0,2fr);column-gap:40px}#hub .sp-sub{font-size:15px!important}
}`;
const DECK = `
@media(min-width:700px){
/* deck home */
#homeScreen .menu-wrap,#topicsScreen .menu-wrap,#insScreen .menu-wrap{max-width:1208px!important;width:100%;padding-left:12px!important;padding-right:12px!important}
#homeScreen .b-nav{width:100vw!important;margin-left:calc(50% - 50vw)!important;margin-right:calc(50% - 50vw)!important}
#homeScreen .b-mid{padding:0!important}#homeScreen .b-sec{margin-bottom:20px!important}
#homeScreen .b-tiles{gap:16px!important}#homeScreen .b-stats{min-height:88px}#homeScreen .b-tiles .b-row,#homeScreen .b-sec:nth-of-type(2) .b-row{min-height:104px}
#homeScreen .b-sec:nth-of-type(2) .b-box{margin-bottom:16px}.ka-strip i{aspect-ratio:auto!important;height:14px}
#homeScreen .b-dots{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(0,1fr));grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:3px;width:100%;margin-top:10px}#homeScreen .b-dots i{width:auto!important;height:auto!important;aspect-ratio:1;max-width:16px}
#homeScreen .b-due{display:inline-flex!important;align-items:center;justify-content:center;min-width:120px;min-height:48px;padding:0 22px!important;font-size:17px!important}
#homeScreen .b-stats .ring-wrap{width:48px!important;height:48px!important}#homeScreen .b-stats .ring{width:100%!important;height:100%!important}
#homeScreen .b-s,#homeScreen .km2-tr,#homeScreen .ka-t{font-size:14px!important}
/* the daily task stands out while cards are due (all audits asked for it); same 2px frame as the study plan */
#homeScreen #todayCard:has(.b-due){border:2px solid var(--accent)!important;border-top-width:5px!important}
/* title bar: title in the true centre */
#studyScreen .top-row{display:grid!important;grid-template-columns:48px 1fr 48px!important;gap:0!important}
/* grid */
.kgrid{max-width:1208px!important;margin:0 auto!important;padding:0 12px!important;grid-template-columns:repeat(auto-fill,minmax(112px,1fr))!important}
.kgrid .flip-front{font-size:52px!important}.kgrid .g-mean{font-size:16px!important}
#studyScreen .status-bar{width:100%;max-width:1240px;margin-left:auto!important;margin-right:auto!important;padding-left:28px!important;padding-right:28px!important}
#studyScreen .status-right,#studyScreen .star-btn{padding-right:0!important;margin-right:0!important}
#studyScreen .autoplay-btn{color:#4a5462!important;opacity:1!important}#studyScreen .autoplay-btn svg{width:18px!important;height:18px!important}
/* one card, and the review: one column with the counters on its edge */
#studyScreen:not(.layout-grid) .status-bar,#studyScreen:not(.layout-grid) main,#studyScreen #revHud{width:100%;max-width:816px!important;margin-left:auto!important;margin-right:auto!important}
#studyScreen:not(.layout-grid) main{padding-left:14px!important;padding-right:14px!important}
#studyScreen:not(.layout-grid) .card{max-width:none!important;width:100%!important;margin:0!important}
#studyScreen .nav-edge{width:48px!important;padding:0!important;justify-content:center!important;color:#66707c!important;opacity:1!important}#studyScreen .nav-edge.prev{left:36px!important}#studyScreen .nav-edge.next{right:36px!important}
#studyScreen .audio-btn{width:48px!important;height:48px!important}#studyScreen .km-row{font-size:15px}
#studyScreen:not(.exam-mode) .headword.hw-s1{font-size:170px!important;line-height:1.1;height:auto!important}
#studyScreen:not(.exam-mode) #explain{width:460px!important;max-width:none!important;zoom:1.32;margin:0 auto}#studyScreen:not(.exam-mode) #explain .hx{max-width:none!important;width:100%}
#studyScreen:not(.exam-mode) #explain .meaning{margin:12px 0 20px}#studyScreen:not(.exam-mode) #explain .hx-h{margin-top:20px}
#studyScreen:not(.exam-mode) .hx-row{grid-template-columns:3.6em 9.5em 1fr!important;min-height:46px;align-items:center}#studyScreen:not(.exam-mode) .hx-row .en{text-align:left!important}
#studyScreen:not(.exam-mode) .hx-part{min-height:72px;justify-content:center}
#studyScreen #revHud{padding-left:28px!important;padding-right:28px!important}#studyScreen #revHud .progress-track{background:#cfd5da!important}#studyScreen #revHudLeft{color:#5d6672!important;opacity:1!important}
#studyScreen.exam-mode main{flex:1 1 auto!important;padding-bottom:20px}
#studyScreen.exam-mode .card{display:flex!important;flex-direction:column!important;justify-content:safe center!important;height:100%!important;padding:28px 32px!important}
#studyScreen.exam-mode .exam-prompt{margin:0!important}#studyScreen.exam-mode .exam-kj:not(.rc-meaning){font-size:224px!important;line-height:1.15}#studyScreen.exam-mode .rc-meaning{font-size:44px!important}
#studyScreen.exam-mode .exam-lr{font-size:14px!important;font-weight:500!important}#studyScreen.exam-mode .exam-hint{font-size:20px!important;font-weight:600!important;color:var(--text)!important;margin-top:14px!important}
#studyScreen.exam-mode .exam-opts{display:grid!important;grid-template-columns:1fr 1fr;gap:12px;flex:0 0 auto!important;width:100%;max-width:none!important;margin-top:64px!important}
#studyScreen.exam-mode .exam-opt{min-height:88px;width:100%!important;max-width:none!important;margin:0!important;font-size:21px!important}
/* once answered there is more to show: smaller kanji, so the explanation and Next fit */
#studyScreen.exam-mode .card.w-done .exam-kj:not(.rc-meaning){font-size:120px!important}#studyScreen.exam-mode .card.w-done .exam-opts{margin-top:20px!important}#studyScreen.exam-mode .card.w-done .exam-opt{min-height:64px;font-size:19px!important}#studyScreen.exam-mode .card.w-done{padding-bottom:0!important}
/* the other screens */
#rqLayer .rq-wrap{max-width:816px!important;padding-left:28px!important;padding-right:28px!important}#rqLayer .rq-top{width:100vw!important;margin-left:calc(50% - 50vw)!important;margin-right:calc(50% - 50vw)!important}
#topicsScreen .pack-grid{max-width:none!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px!important}#topicsScreen .pack-grid>*{margin:0!important;height:100%}
#srsReviewScreen .menu-wrap,#srsTodayScreen .menu-wrap,#refScreen .menu-wrap{max-width:784px!important;width:100%;padding-left:12px!important;padding-right:12px!important}
}
@media(min-width:1000px){
#homeScreen .b-sec:nth-of-type(2){display:grid;grid-template-columns:1fr 1fr;column-gap:18px}#homeScreen .b-sec:nth-of-type(2) .b-lbl{grid-column:1/-1}
#homeScreen .b-sec:nth-of-type(2) .b-box{margin:0!important;height:100%}#homeScreen .b-sec:nth-of-type(2) .b-row{height:100%}
#homeScreen .b-tiles{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px!important}#homeScreen .b-tiles .b-box{margin:0!important;height:100%}#homeScreen .b-tiles .b-row{height:100%}
#homeScreen .b-tiles .b-row,#homeScreen .b-sec:nth-of-type(2) .b-row{min-height:120px}
#studyScreen:not(.exam-mode) .headword.hw-s1{font-size:106px!important}#studyScreen:not(.exam-mode) #explain{zoom:1.22}
#studyScreen:not(.exam-mode) #explain .meaning{margin:6px 0 14px}#studyScreen:not(.exam-mode) #explain .hx-h{margin-top:12px}#studyScreen:not(.exam-mode) .hx-row{min-height:0}#studyScreen:not(.exam-mode) .hx-part{min-height:0}
#studyScreen.exam-mode .exam-kj:not(.rc-meaning){font-size:150px!important}#studyScreen.exam-mode .exam-opts{margin-top:44px!important}#studyScreen.exam-mode .exam-opt{min-height:72px;font-size:19px!important}
#topicsScreen .pack-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:18px!important}
}
@media(min-width:1000px) and (min-height:790px){#homeScreen .b-sec{margin-bottom:28px!important}#homeScreen .b-stats{min-height:100px}#homeScreen .b-tiles .b-row,#homeScreen .b-sec:nth-of-type(2) .b-row{min-height:140px}}
@media(min-width:1000px) and (max-height:850px){
#studyScreen:not(.exam-mode) .headword.hw-s1{font-size:88px!important}#studyScreen:not(.exam-mode) #explain{zoom:1.06;width:600px!important}#studyScreen:not(.exam-mode) #explain .meaning{margin:2px 0 8px}#studyScreen:not(.exam-mode) #explain .hx-h{margin-top:6px}#studyScreen .audio-btn{width:44px!important;height:44px!important}
}
@media(min-width:1000px) and (max-height:760px){#studyScreen.exam-mode .card{padding-top:16px!important;padding-bottom:16px!important}#studyScreen:not(.exam-mode) .headword.hw-s1{font-size:64px!important}#studyScreen:not(.exam-mode) #explain{zoom:1}
#studyScreen.exam-mode .exam-kj:not(.rc-meaning){font-size:110px!important}#studyScreen.exam-mode .exam-opts{margin-top:24px!important}}
@media(min-width:1000px) and (min-height:851px){#studyScreen.exam-mode .card{max-height:660px;align-self:flex-start!important}#studyScreen.exam-mode .card.w-done{max-height:none}}
/* vocabulary: words, not single kanji. Grid = the phone's shape, bigger; long words get smaller (fit(), below) */
@media(min-width:700px){
.w-voc .kgrid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:10px!important}.w-voc .kgrid button{min-height:76px}.w-voc .kgrid .flip-front{font-size:21px!important;line-height:1.25!important;padding:4px 8px!important;overflow-wrap:anywhere}.w-voc .kgrid .g-mean{font-size:15px!important}
.w-voc #studyScreen.exam-mode #card .exam-kj:not(.rc-meaning){font-size:var(--fit,96px)!important;white-space:nowrap}
}
/* mouse and keyboard */
[role=button]:focus-visible,button:focus-visible{outline:3px solid var(--accent)!important;outline-offset:2px}
@media(hover:hover) and (pointer:fine){
.b-row,.b-cell,.kgrid button,.exam-opt,.tp-tile{cursor:pointer}.b-box:has(.b-row:hover),.kgrid button:hover,.exam-opt:hover:not(:disabled),.tp-tile:hover{filter:brightness(.97)}
#studyScreen .exam-opts{counter-reset:o}#studyScreen .exam-opt{counter-increment:o}#studyScreen .exam-opt:not(:disabled)::before{content:counter(o);display:inline-grid;place-items:center;width:26px;height:26px;margin-right:12px;border:1px solid currentColor;border-radius:5px;font-size:14px;font-weight:700;opacity:.55;flex:none}
}`;
const on = () => Math.min(screen.width, screen.height) >= 600;
function css(d, id, t) { if (d.getElementById(id)) return false; const s = d.createElement("style"); s.id = id; s.textContent = t; d.documentElement.appendChild(s); return true; }

/* The plan chart is drawn for a phone and would grow like a photo. Redraw the same numbers at real size: 14px labels, thin lines. */
function chart(d) {
  const s = d.querySelector("#hub .sp-ch"); if (!s) return;
  if (!s.dataset.raw) s.dataset.raw = s.innerHTML; else s.innerHTML = s.dataset.raw;
  if (d.defaultView.innerWidth < 700) { s.setAttribute("viewBox", "0 0 310 102"); return; }
  const W = Math.round(s.clientWidth), H = s.clientHeight, L = 40, n = (e, a) => +e.getAttribute(a);
  const X = x => L + (x - 26) * (W - L - 6) / 280, Y = y => y <= 84 ? 16 + (y - 12) * (H - 52) / 72 : H - 36 + (y - 84) * 1.7;
  s.setAttribute("viewBox", `0 0 ${W} ${H}`);
  s.querySelectorAll("line").forEach(l => { ["x1", "x2"].forEach(a => l.setAttribute(a, X(n(l, a)))); ["y1", "y2"].forEach(a => l.setAttribute(a, Y(n(l, a)))); });
  s.querySelectorAll("path").forEach(p => p.setAttribute("d", p.getAttribute("d").replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (m, a, b) => X(+a) + " " + Y(+b))));
  const cs = [...s.querySelectorAll("circle")].map(c => { const o = { x: n(c, "cx"), y: n(c, "cy"), end: /card/.test(c.getAttribute("fill")) }; c.setAttribute("cx", X(o.x)); c.setAttribute("cy", Y(o.y)); c.setAttribute("r", 5); return o; });
  s.querySelectorAll("text").forEach(t => { const x = n(t, "x"), y = n(t, "y"), left = t.getAttribute("text-anchor") === "end";
    if (y > 95) { t.setAttribute("x", X(x)); t.setAttribute("y", H - 12); }                     // dates under the axis
    else if (t.classList.contains("sp-ax")) t.setAttribute("y", y < 50 ? 21 : H - 31);          // 0 and total
    else { const c = cs.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!c) return;   // the number beside its dot
      t.setAttribute("x", X(c.x) + (left ? -11 : c.end ? 11 : 17)); t.setAttribute("y", Y(c.y) + (c.end ? 5 : left ? -8 : 2)); } });
  const lg = d.querySelectorAll("#hub .sp-lg>span"); if (lg[2]) lg[2].hidden = !s.querySelector('path[stroke-dasharray="1.5 4"]');   // no pace line yet: no legend for it
}

/* vocabulary review: the word as big as fits on one line, never bigger than a kanji card's */
function fit(d) { const k = d.querySelector("#studyScreen.exam-mode .exam-kj:not(.rc-meaning)"); if (!k || !d.documentElement.classList.contains("w-voc")) return;
  const c = k.cloneNode(true); c.querySelectorAll("rt,button,svg").forEach(x => x.remove()); const w = d.defaultView, t = c.textContent.trim(), n = [...t].reduce((a, c) => a + (c.charCodeAt(0) < 256 ? .6 : 1), 0) || 1, done = d.querySelector("#card.w-done");
  const max = done ? 80 : w.innerWidth < 1000 ? 170 : w.innerHeight <= 760 ? 90 : 130; k.style.setProperty("--fit", Math.max(28, Math.min(max, Math.floor((d.getElementById("card").clientWidth - 130) / n))) + "px"); }

/* Keyboard. Review and quiz: 1-4 answer, Enter or Space = next. Card: arrows, Space shows the details.
   Grid: arrows move, Space flips, Enter or double-click opens. Esc = back. Off while typing or while a sheet is open. */
function key(e, deck) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || document.querySelector(".sheet:not([hidden]),#sheet:not([hidden])")) return;
  const d = deck(), w = d && d.defaultView; if (!d || /INPUT|TEXTAREA|SELECT/.test((d.activeElement || {}).tagName)) return;
  const st = d.getElementById("studyScreen"), rq = d.querySelector("#rqLayer.show"), box = rq || d.querySelector(".screen.active"), use = f => { e.preventDefault(); f(); };
  if (!box || !box.contains(d.elementFromPoint(w.innerWidth / 2, w.innerHeight * .6))) return;
  const opts = [...box.querySelectorAll(".exam-opt")];
  if (/^[1-9]$/.test(e.key) && opts[e.key - 1] && !opts[e.key - 1].disabled) return use(() => opts[e.key - 1].click());
  const go = e.key === "Enter" || e.key === " ";
  if (rq) return;
  if (e.key === "Escape") { const b = box.querySelector(".icon-back,.b-nav .b-ib"); return b && use(() => b.click()); }
  if (go && d.activeElement && d.activeElement.matches("[role=button]:not(button)")) return use(() => d.activeElement.click());   // tiles reached with Tab
  if (box !== st) { if (go && e.view !== w) e.preventDefault(); return; }
  if (st.classList.contains("exam-mode")) { const n = st.querySelector(".exam-next"); return go && n && use(() => n.click()); }
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: "u", ArrowDown: "d" }[e.key];
  if (!st.classList.contains("layout-grid")) return typeof step === "number" ? use(() => w.go(step)) : go ? use(() => w.toggleExplain()) : 0;
  const bs = [...d.querySelectorAll("#kgrid button")], i = Math.max(0, bs.findIndex(b => b.classList.contains("cur"))); if (!bs.length) return;
  if (step) return use(() => { const cols = bs.filter(b => b.offsetTop === bs[0].offsetTop).length, j = i + (step === "u" ? -cols : step === "d" ? cols : step); if (!bs[j]) return;
    bs[i].classList.remove("cur"); bs[j].classList.add("cur"); w.eval("pos=" + bs[j].dataset.gi); bs[j].scrollIntoView({ block: "nearest" }); });
  if (e.key === " ") return use(() => w.flipGridCard(+bs[i].dataset.gi, bs[i]));
  if (e.key === "Enter") return use(() => w.openFromGrid(+bs[i].dataset.gi));
}
/* do fn as soon as the frame's page is there (before it is first seen), then again never */
function when(f, id, fn) { let n = 0; (function look() { let d = null; try { d = f.contentDocument; } catch (e) {} if (d && d.body && d.getElementById(id)) return fn(d); if (f.isConnected && n++ < 900) requestAnimationFrame(look); })(); }
function deckReady(d, deck, voc) {
  if (!css(d, "wideCss", DECK)) return; const w = d.defaultView; if (voc) { d.documentElement.classList.add("w-voc"); w.addEventListener("resize", () => fit(d)); } w.addEventListener("keydown", e => key(e, deck));
  let mouse = false; d.addEventListener("pointerdown", e => { mouse = e.pointerType === "mouse"; }, true);
  d.addEventListener("dblclick", e => { const b = mouse && e.target.closest && e.target.closest("#kgrid button"); if (b) w.openFromGrid(+b.dataset.gi); });
  [["prev", "Previous (←)"], ["next", "Next (→)"]].forEach(([k, t]) => { const b = d.querySelector("#studyScreen .nav-edge." + k); if (b) b.title = t; });
  const c = d.getElementById("card"); if (c) new MutationObserver(() => { c.classList.toggle("w-done", !!c.querySelector(".exam-next")); fit(d); }).observe(c, { childList: true });
}
let top = null;                 // keys also work while the page around the hub has the focus
addEventListener("keydown", e => { try { if (top) key(e, top); } catch (x) {} });
window.WIDE = {
  /* call once per hub frame */
  attach(frame) {
    if (!on()) return;
    when(frame, "hub", d => {
      if (!css(d, "wideCss", HUB)) return; const w = d.defaultView, sp = d.getElementById("spWrap"), lay = d.getElementById("deckLayer");
      const voc = frame.title === "Vocabulary"; const deck = () => { const f = lay.classList.contains("show") && lay.querySelector("iframe.show"); return f && f.contentDocument; };
      top = () => frame.isConnected && frame.offsetWidth ? deck() : null;
      const draw = () => { try { chart(d); } catch (e) {} }; draw(); w.addEventListener("resize", draw); if (sp) new MutationObserver(draw).observe(sp, { childList: true });
      w.addEventListener("keydown", e => key(e, deck));
      const seen = () => lay.querySelectorAll("iframe").forEach(f => { if (f.dataset.wide) return; f.dataset.wide = 1; when(f, "homeScreen", x => deckReady(x, deck, voc)); });
      seen(); new MutationObserver(seen).observe(lay, { childList: true });
    });
  }
};
})();
