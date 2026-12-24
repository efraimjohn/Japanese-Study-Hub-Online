"""End-to-end test: the real deck + site in two browser profiles against a stand-in for Supabase (same URLs, not the real service).
Usage: python3 tools/test_site.py KANJI.html VOCAB.html [--screenshots]   (the online hub files are private, kept outside this repo)
Screenshots go to /tmp; --screenshots also updates docs/screenshots for the README."""
import json, base64, time, sys, threading, http.server, pathlib, functools, urllib.parse
from playwright.sync_api import sync_playwright
DECK, VOCAB = sys.argv[1:3]; SITE = pathlib.Path(__file__).resolve().parents[1]; UID = "u-1"
DB = {"rows": {}, "files": {}, "down": False, "stale": {}}   # stale: a file that was overwritten keeps coming back in its old form, like a server cache
def tok():
    n = int(time.time()); b = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
    return {"access_token": b({"a": 1}) + "." + b({"iat": n, "sub": UID}) + ".x", "refresh_token": "r", "expires_in": 3600, "user": {"id": UID, "email": "t@t"}}
class Api(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def out(self, c, b=b"", t="application/json"):
        self.send_response(c); [self.send_header(*h) for h in (("Access-Control-Allow-Origin", "*"), ("Access-Control-Allow-Headers", "*, authorization, apikey, content-type, prefer, x-upsert"), ("Access-Control-Allow-Methods", "*"), ("Content-Type", t))]; self.end_headers()
        try: self.wfile.write(b)
        except OSError: pass
    def do_OPTIONS(self): self.out(200)
    def go(self):
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0)); p = self.path
        if DB["down"]: return self.out(503, b'{"message":"down"}')
        if p.startswith("/auth/v1/token"):
            d = json.loads(body); ok = "refresh_token" in d or d.get("password") == "right"
            return self.out(200, json.dumps(tok()).encode()) if ok else self.out(400, b'{"msg":"Invalid login credentials"}')
        if not self.headers.get("Authorization"): return self.out(401, b'{"message":"no"}')
        if p.startswith("/auth/v1/logout"): return self.out(204)
        if p.startswith("/rest/v1/sync_state"):
            if self.command == "GET":
                q = urllib.parse.parse_qs(p.split("?")[1]); cols = q["select"][0].split(","); only = q.get("device_id", ["in.(" + ",".join(DB["rows"]) + ")"])[0][4:-1].split(","); r = json.dumps([{c: v[c] for c in cols} for k, v in DB["rows"].items() if k in only]).encode(); DB["got"] = DB.get("got", 0) + len(r); return self.out(200, r)
            d = json.loads(body); DB["rows"][d["device_id"]] = d; return self.out(201)
        n = p.split("/decks/")[1].split("?")[0]
        if self.command == "POST": DB["stale"].setdefault(n, DB["files"].get(n, body)); DB["files"][n] = body; return self.out(200, b"{}")
        return self.out(200, DB["stale"].get(n, DB["files"][n]), "text/html") if n in DB["files"] else self.out(400, b'{"statusCode":"404","error":"not_found","message":"Object not found"}')
    do_GET = do_POST = go
class Web(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith("/app/config.js"):
            b = b'window.SYNC_CONFIG={url:"http://localhost:8802",key:"k"}'; self.send_response(200); self.send_header("Content-Type", "text/javascript"); self.end_headers(); self.wfile.write(b); return
        super().do_GET()
for port, h in ((8801, functools.partial(Web, directory=str(SITE))), (8802, Api)):
    threading.Thread(target=http.server.ThreadingHTTPServer(("localhost", port), h).serve_forever, daemon=True).start()
def ok(n, c): print(("ok  " if c else "FAIL"), n); FAIL.append(n) if not c else None
FAIL = []
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    def device(w, h):
        c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, service_workers="allow"); g = c.new_page()
        g.on("pageerror", lambda e: errs.append(str(e))); g.goto("http://localhost:8801/"); g.wait_for_selector("#form", state="visible"); return c, g
    def login(g, pw="right"): g.fill("#email", "t@t.co"); g.fill("#pw", pw); g.click("#go")
    inner = lambda g: g.frame_locator("#deck iframe").frame_locator("#deckLayer iframe.show")
    fr = lambda g: [f for f in g.frames if f.parent_frame and f.parent_frame != g.main_frame and f.evaluate("typeof DECK!=='undefined'&&DECK[0].id") == "n5-1"][-1]
    hub = lambda g: g.frame_locator("#deck iframe")
    def ready(g, shot=None):
        g.wait_for_function("!document.getElementById('menu').hidden || !document.getElementById('deck').hidden"); g.wait_for_timeout(300)
        if shot: g.screenshot(path="/tmp/menu.png")
        if g.is_visible("#menu"): g.click('[data-hub=kanji]')
        hub(g).locator("#syncLine").wait_for(); g.wait_for_timeout(1500)
        if shot: g.screenshot(path=shot)
        hub(g).locator(".tile.n5").click(); inner(g).locator("#syncLine").wait_for(); g.wait_for_timeout(500)
    text = lambda g: inner(g).locator("#syncLine").inner_text()
    ls = lambda g, k: g.evaluate("k=>JSON.parse(localStorage.getItem(k))", k)
    def review(g, idx, good=True):
        "Daily Review through the deck's own grading functions"
        fr(g).evaluate("([ii,ok])=>ii.forEach(i=>{srsReschedule(i,ok);markReviewed(i);})", [idx, good])
    C1, ph = device(390, 844); C2, tb = device(820, 1180)
    ok("not logged in: no deck, no data", ph.locator("iframe").count() == 0 and not DB["files"])
    ph.screenshot(path="/tmp/login.png")
    login(ph, "wrong"); ph.wait_for_function("document.getElementById('loginMsg').textContent"); ok("wrong password: " + ph.inner_text("#loginMsg"), True)
    login(ph); ph.wait_for_selector("#menu", state="visible"); ok("menu: 4 hubs, kanji and vocab open", ph.locator(".hub").count() == 4 and ph.locator("button.hub").count() == 2)
    ph.click("[data-hub=kanji]"); ph.wait_for_selector("#pick", state="visible")
    old = open(DECK).read().replace("study-hub-file kanji 2", ""); open("/tmp/old.html", "w").write(old); ph.set_input_files("#file", "/tmp/old.html"); ph.wait_for_timeout(500); ok("older hub file refused: " + ph.inner_text("#infoBad")[:70].replace("\n", " "), not DB["files"])
    with ph.expect_file_chooser(): ph.click("#pick")
    ph.reload(); ph.wait_for_selector("#infoBad", state="visible"); ok("page closed while choosing: it says so", "closed this page" in ph.inner_text("#infoBad"))
    with ph.expect_file_chooser(): ph.click("#pick")
    ph.evaluate("dispatchEvent(new Event('focus'))"); ph.wait_for_timeout(4500); ok("file browser gives nothing: it says so", "gave no file" in ph.inner_text("#infoBad")); ph.screenshot(path="/tmp/pick.png")
    ph.set_input_files("#file", DECK); hub(ph).locator(".tile.n5").click(); inner(ph).locator("#syncLine").wait_for(); ph.wait_for_timeout(500); ok("deck uploaded once and opened", len(DB["files"]) == 1)
    fr(ph).evaluate("()=>{for(let i=0;i<20;i++){tagState[i]='known';saveTags();logTagChange(i,'new','known','study')} for(let i=0;i<20;i++)srsReviewed[i]=srsAddDays(srsTodayStr(),-1); saveSrs()}"); ph.wait_for_timeout(5500)   # starred yesterday: the deck logs one entry per card per day
    ok("phone: " + text(ph).replace("\n", " "), "Synced" in text(ph)); ph.screenshot(path="/tmp/phone.png")
    login(tb); ready(tb); ok("tablet: deck + 20 stars arrive at login", len(ls(tb, "n5kanji_tags_v1")) == 20)
    review(ph, [0, 1, 2, 3, 4]); fr(ph).evaluate("()=>{tagState[50]='known';saveTags();logTagChange(50,'new','known','study')}"); ph.wait_for_timeout(5500)
    tb.reload(); ready(tb); tb.wait_for_timeout(1500)
    a, c = ls(ph, "n5kanji_srs_sched_v1"), ls(tb, "n5kanji_srs_sched_v1")
    ok("check 2: 5 reviews + 1 star on the phone show on the tablet", all(a[str(i)] == c[str(i)] for i in (0, 1, 2, 3, 4, 50)) and ls(tb, "n5kanji_tags_v1")["n5-51"] == "known")
    ok("tablet deck itself shows it", fr(tb).evaluate("tagOf(50)") == "known")
    C1.set_offline(True); C2.set_offline(True)
    ph.reload(); ready(ph); tb.reload(); ready(tb); ok("check 4: both open with no internet", "Offline" in text(ph) and "Offline" in text(tb))
    review(ph, [5, 6, 7]); review(tb, [8, 9, 10]); review(ph, [11], False); tb.wait_for_timeout(1200); review(tb, [11], True); ph.wait_for_timeout(1500)
    print("    phone says:", text(ph).replace("\n", " ")); ph.screenshot(path="/tmp/offline.png")
    # the tablet is in the middle of a screen when the data arrives
    fr(tb).evaluate("openStudy('all',null)"); C1.set_offline(False); ph.wait_for_timeout(5000); C2.set_offline(False); tb.wait_for_timeout(5000)
    ok("kanji page: 3 decks + study plan", hub(tb).locator("#hub .tile.n5, #hub .tile.n4, #hub .tile.n3").count() == 3 and hub(tb).locator("#spWrap *").count() > 0)
    ok("not reloaded in the middle of studying", fr(tb).evaluate("document.getElementById('studyScreen').classList.contains('active')"))
    fr(tb).evaluate("goHome()"); tb.wait_for_timeout(6000); ph.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); ph.wait_for_timeout(6000)
    h1, h2 = [[x for x in ls(g, "n5kanji_srs_history_v1") if x["src"] == "review"] for g in (ph, tb)]
    ok(f"check 3: all 13 reviews on both ({len(h1)}, {len(h2)})", len(h1) == len(h2) == 13)
    ok("same review dates on both", ls(ph, "n5kanji_srs_sched_v1") == ls(tb, "n5kanji_srs_sched_v1"))
    DB["down"] = True; review(ph, [12]); ph.wait_for_timeout(5500); ok("database down: " + text(ph).replace("\n", " "), "Can't sync" in text(ph) and len(ls(ph, "n5kanji_tags_v1")) == 21)
    inner(ph).locator("#syncLine").click(); ph.wait_for_timeout(300); ph.screenshot(path="/tmp/sheet.png"); DB["down"] = False
    ok("sync sheet: only sync", ph.evaluate("[...document.querySelectorAll('#sheet button')].map(b=>b.id).join()") == "shSync,shClose" and not ph.is_visible("#set"))
    ph.click("#shSync"); ph.wait_for_timeout(1500); ph.click("#shClose"); inner(ph).locator(".b-nav .b-ib").first.click(); ph.wait_for_timeout(600); hub(ph).locator("#syncLine").click(); a1 = ph.is_visible("#sheet") and not ph.is_visible("#shOut"); ph.click("#shClose"); hub(ph).locator("#toMenu").click(); ph.wait_for_selector("#menu", state="visible")
    ph.click("#mSync"); a1 = a1 and ph.is_visible("#sheet") and not ph.is_visible("#set"); ph.click("#shade", position={"x": 20, "y": 20}); ph.click("#gear"); ok("same from the hub and the main page; the rest is in Settings", a1 and ph.is_visible("#shBack") and ph.is_visible("#shImp") and not ph.is_visible("#shSync")); ph.click("#shOut"); ph.wait_for_selector("#form", state="visible")
    left = ph.evaluate("async()=>[Object.keys(localStorage).filter(k=>/n5kanji|unified|session|state/.test(k)).length,(await caches.keys()).includes('n5-deck')]")
    ok("log out removes deck + progress from the browser", left == [0, False] and not ph.evaluate("location.hash"))
    login(ph); ready(ph, "/tmp/hub.png"); ok("log in again: everything is back", len(ls(ph, "n5kanji_tags_v1")) == 21 and len([x for x in ls(ph, "n5kanji_srs_history_v1") if x["src"] == "review"]) == 14)
    ph.go_back(); ph.wait_for_timeout(500); ok("phone back button: deck to main page", hub(ph).locator(".tile.n5").is_visible() and not hub(ph).locator("#deckLayer.show").count())
    hub(ph).locator(".tile.n5").click(); ph.wait_for_timeout(500); inner(ph).locator(".b-nav .b-ib").first.click(); ph.wait_for_timeout(500); ok("back arrow: deck to main page", not hub(ph).locator("#deckLayer.show").count())
    review(tb, [13]); tb.wait_for_timeout(5500); ph.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); ph.wait_for_timeout(3000)
    ok("main page takes new data and stays the main page", ls(ph, "n5kanji_srs_sched_v1") == ls(tb, "n5kanji_srs_sched_v1") and not hub(ph).locator("#deckLayer.show").count())
    # import a backup of the offline hub: 60 known cards, one of them (13) reviewed longer ago than here
    import datetime
    dd = lambda n: (datetime.date.today() + datetime.timedelta(n)).isoformat()
    json.dump({"app": "kanji-hub", "v": 1, "exported": dd(-1) + "T10:00:00Z", "data": {"n5kanji_tags_v1": json.dumps({f"n5-{i+1}": "known" for i in range(60)}), "n5kanji_srs_sched_v1": json.dumps({i: {"s": 5, "d": dd(9)} for i in range(60)}),
        "n5kanji_srs_reviewed_v1": json.dumps({i: dd(-6) for i in range(60)}), **{P + k: json.dumps(v) for P, c in (("n4kanji", [f"k-{x}" for x in (2, 3, 5, 69)]), ("n3kanji", [f"n3-{i+1}" for i in range(30)])) for k, v in (("_tags_v1", {x: "known" for x in c}), ("_srs_sched_v1", {i: {"s": 3, "d": dd(-1)} for i in range(len(c))}), ("_srs_reviewed_v1", {i: dd(-17) for i in range(len(c))}))},
        "kanjihub_plan_v1": json.dumps({"start": dd(-9), "k0": 5, "on": True, "exam": "2027-12-05", "finish": "2027-04-30", "budget": None})}}, open("/tmp/backup.json", "w"))
    def bring(btn, shot=None):
        hub(ph).locator(".kh-gear").click(); ph.wait_for_timeout(300)
        with ph.expect_file_chooser() as fc: hub(ph).locator("#khSetImport").click()
        fc.value.set_files("/tmp/backup.json"); ph.wait_for_selector("#imp", state="visible"); ph.wait_for_timeout(200)
        if shot: ph.screenshot(path=shot)
        ph.click(btn); ph.wait_for_timeout(5500); tb.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); tb.wait_for_timeout(3500)
    keep13 = ls(ph, "n5kanji_srs_sched_v1")["13"]; bring("#imMix", "/tmp/import.png")
    sp, st = ls(ph, "n5kanji_srs_sched_v1"), ls(tb, "n5kanji_srs_sched_v1")
    ok("import from the hub's settings, combined: on both devices", len(ls(tb, "n5kanji_tags_v1")) == 60 and sp == st and st["30"]["s"] == 5 and sp["13"] == keep13 and all(len(ls(g, "n4kanji_tags_v1")) == 4 and len(ls(g, "n3kanji_tags_v1")) == 30 and ls(g, "kanjihub_plan_v1")["finish"] == "2027-04-30" for g in (ph, tb)))
    due = hub(ph).locator(".tile.n3").inner_text(); ok("due cards show the same day: " + due.replace("\n", " ")[:60], "due" in due)
    if hub(tb).locator("#deckLayer.show").count(): inner(tb).locator(".b-nav .b-ib").first.click(); tb.wait_for_timeout(700)
    hub(tb).locator(".tile.n4").click(); inner(tb).locator("#syncLine").wait_for(); tb.wait_for_timeout(1500)
    f4 = [f for f in tb.frames if f.parent_frame and f.parent_frame != tb.main_frame and f.evaluate("typeof DECK!=='undefined'&&DECK[0].id") == "k-2"][-1]
    f4.evaluate("()=>{srsReschedule(1,true);markReviewed(1)}"); tb.wait_for_timeout(5500); ph.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); ph.wait_for_timeout(3000)
    ok("N4 review on the tablet reaches the phone, right card", ls(ph, "n4kanji_srs_sched_v1")["1"]["s"] == 4 and ls(ph, "n4kanji_srs_sched_v1")["0"]["s"] == 3)
    tb.go_back(); tb.wait_for_timeout(700); hub(tb).locator(".tile.n5").click(); tb.wait_for_timeout(1500)
    bring("#imRep"); sp, st = ls(ph, "n5kanji_srs_sched_v1"), ls(tb, "n5kanji_srs_sched_v1")
    ok("import, replaced: both devices equal the backup", len(ls(tb, "n5kanji_tags_v1")) == 60 and sp == st and sp["13"]["s"] == 5 and "60 / 103" in hub(ph).locator(".tile.n5").inner_text())
    json.dump({"x": 1}, open("/tmp/bad.json", "w")); ph.set_input_files("#impFile", "/tmp/bad.json"); ph.wait_for_selector("#imp", state="visible"); ok("wrong file: " + ph.inner_text("#imT"), not ph.is_visible("#imRep")); ph.click("#imNo")
    ph.wait_for_timeout(3500); hub(ph).locator("#toMenu").click(); ph.wait_for_timeout(1200); ok("back arrow: hub to menu, 15% known", ph.is_visible("#menu") and "15%" in ph.inner_text("[data-hub=kanji]") and not ph.evaluate("location.hash"))
    ready(ph); ph.go_back(); ph.wait_for_timeout(500); a1 = ph.is_visible("#deck iframe"); ph.go_back(); ph.wait_for_timeout(500); ok("phone back button: deck, hub, menu", a1 and ph.is_visible("#menu"))
    ph.goto("about:blank"); ph.goto("http://localhost:8801/#kanji"); hub(ph).locator(".tile.n5").wait_for(); ok("own address: #kanji opens the hub", ph.is_visible("#deck iframe")); ph.go_back(); ph.wait_for_timeout(400); ok("...and back goes to the menu", ph.is_visible("#menu"))
    tb.goto("http://localhost:8801/"); tb.wait_for_selector("#menu", state="visible"); tb.wait_for_timeout(800); tb.screenshot(path="/tmp/menu-tablet.png"); ready(tb)
    t2 = C1.new_page(); t2.goto("http://localhost:8801/"); t2.wait_for_timeout(800); ready(t2); ok("a second window takes over, the first one stops", "another window" in ph.inner_text("#infoTxt") and ph.locator("iframe").count() == 0 and len(ls(t2, "n5kanji_tags_v1")) == 60)
    ph.click("#retry"); ready(ph); ok("...and can take it back", "another window" in t2.inner_text("#infoTxt"))
    # vocabulary hub: own file, own progress, same login
    menu = lambda g: (hub(g).locator("#deckLayer.show").count() and (inner(g).locator(".b-nav .b-ib").first.click(), g.wait_for_timeout(600)), hub(g).locator("#toMenu").click(), g.wait_for_selector("#menu", state="visible"), g.wait_for_timeout(300))
    front = lambda g: (g.evaluate("document.dispatchEvent(new Event('visibilitychange'))"), g.wait_for_timeout(3500))
    vf = lambda g, n=627: [f for f in g.frames if f.parent_frame and f.parent_frame != g.main_frame and f.evaluate("typeof DECK!=='undefined'&&DECK.length") == n][-1]
    kan = {k: v for k, v in ph.evaluate("Object.fromEntries(Object.entries(localStorage).filter(([k])=>/^n[345]kanji_(tags|srs_sched|srs_history)|^kanjihub_plan_v1/.test(k)))").items()}
    menu(ph); ph.click("[data-hub=vocab]"); ph.wait_for_selector("#pick", state="visible"); ph.set_input_files("#file", DECK); ph.wait_for_timeout(700); ok("kanji file refused for vocab: " + ph.inner_text("#infoBad")[70:150], "That's the kanji hub" in ph.inner_text("#infoBad") and len(DB["files"]) == 1)
    ph.set_input_files("#file", VOCAB); hub(ph).locator(".tile.n5").wait_for(); ph.wait_for_timeout(1200); ok("vocab uploaded once and opened, 3 decks + plan", len(DB["files"]) == 2 and hub(ph).locator("#hub .tile.n5, #hub .tile.n4, #hub .tile.n3").count() == 3 and hub(ph).locator("#spWrap *").count() > 0); ph.screenshot(path="/tmp/vocab.png")
    hub(ph).locator(".tile.n5").click(); inner(ph).locator("#syncLine").wait_for(); ph.wait_for_timeout(500)
    vf(ph).evaluate("()=>{for(let i=0;i<12;i++){tagState[i]='known';saveTags();logTagChange(i,'new','known','study');srsReviewed[i]=srsAddDays(srsTodayStr(),-1)} saveSrs();for(let i=0;i<4;i++){srsReschedule(i,i!=2);markReviewed(i)}}"); ph.wait_for_timeout(5500)
    if hub(tb).locator("#toMenu").count(): menu(tb)
    front(tb); tb.click("[data-hub=vocab]"); hub(tb).locator(".tile.n5").wait_for(); tb.wait_for_timeout(1500); hub(tb).locator(".tile.n5").click(); tb.wait_for_timeout(2000)
    ok("tablet: gets the vocab hub by itself, 12 words and 4 reviews", vf(tb).evaluate("[tagOf(11),DECK[11].id]") == ["known", "n5-016"] and ls(tb, "n5unified_srs_sched_v1") == ls(ph, "n5unified_srs_sched_v1") and len(ls(tb, "n5unified_srs_history_v1")) == len(ls(ph, "n5unified_srs_history_v1")))
    C1.set_offline(True); C2.set_offline(True); ph.reload(); hub(ph).locator(".tile.n5").wait_for(); ph.wait_for_timeout(1000); ok("refresh with no internet: stays in vocab", ph.evaluate("location.hash") == "#vocab" and "Vocabulary" in hub(ph).locator(".hub-title").inner_text()); hub(ph).locator(".tile.n5").click(); ph.wait_for_timeout(1800)
    vf(ph).evaluate("()=>{srsReschedule(5,true);markReviewed(5)}"); vf(tb).evaluate("()=>{srsReschedule(6,true);markReviewed(6);tagState[40]='known';saveTags();logTagChange(40,'new','known','study')}"); ph.wait_for_timeout(1500); C1.set_offline(False); ph.wait_for_timeout(4500); C2.set_offline(False); tb.wait_for_timeout(4500); front(ph); front(tb)
    a, c = ls(ph, "n5unified_srs_sched_v1"), ls(tb, "n5unified_srs_sched_v1"); ok("vocab studied offline on both: nothing lost", a == c and a["5"]["s"] == a["6"]["s"] == 3 and a["40"] and len(ls(ph, "n5unified_tags_v1")) == 13)
    DB["got"] = 0; front(ph); ok(f"nothing new: a sync downloads {DB['got']} bytes", DB["got"] < 1000)
    json.dump({"app": "vocab-hub", "v": 1, "exported": dd(-1) + "T10:00:00Z", "data": {"n4unified_tags_v1": json.dumps({"n4-334": "known", "g2-217": "known"}), "n4unified_srs_sched_v1": json.dumps({"0": {"s": 4, "d": dd(5)}}), "n4unified_srs_reviewed_v1": json.dumps({"0": dd(-6)}), "vocabhub_plan_v1": json.dumps({"start": dd(-9), "k0": 5, "on": True, "exam": "2027-12-05", "finish": "2027-06-30", "budget": None})}}, open("/tmp/backup.json", "w"))
    ph.go_back(); ph.wait_for_timeout(600); bring("#imMix", "/tmp/import-vocab.png"); t = ph.inner_text("#imD"); ok("vocab backup imported from its settings: " + t[:75], "Vocabulary N4 2" in t and "Kanji" not in t and all(len(ls(g, "n4unified_tags_v1")) == 2 and len(ls(g, "n5unified_tags_v1")) == 13 and ls(g, "vocabhub_plan_v1")["finish"] == "2027-06-30" for g in (ph, tb)))
    now_ = lambda g: g.evaluate("ks=>Object.fromEntries(ks.map(k=>[k,localStorage.getItem(k)]))", list(kan)); ok("kanji progress and plan untouched on both", all({k: json.loads(v) for k, v in now_(g).items()} == {k: json.loads(v) for k, v in kan.items()} for g in (ph, tb)))
    ph.wait_for_timeout(3000); menu(ph); ph.screenshot(path="/tmp/menu.png"); ph.click("[data-hub=kanji]"); hub(ph).locator(".tile.n5").wait_for(); ph.wait_for_timeout(800); a1 = "Kanji" in hub(ph).locator(".hub-title").inner_text(); hub(ph).locator(".tile.n5").click(); inner(ph).locator("#syncLine").wait_for(); ph.go_back(); ph.wait_for_timeout(600); a1 = a1 and not hub(ph).locator("#deckLayer.show").count(); ph.go_back(); ph.wait_for_timeout(600); a1 = a1 and ph.is_visible("#menu")
    ph.go_forward(); ph.wait_for_timeout(900); ok("switching hubs, phone back and forward buttons", a1 and hub(ph).locator(".tile.n5").is_visible() and "Kanji" in hub(ph).locator(".hub-title").inner_text()); ready(ph) if ph.is_visible("#menu") else (hub(ph).locator(".tile.n5").click(), inner(ph).locator("#syncLine").wait_for())
    menu(tb); ready(tb)
    # wide layouts (app/wide.js): off on phones, one column in portrait, equal columns in landscape and on PC, keyboard
    xs = lambda f, q: f.evaluate("q=>[...document.querySelectorAll(q)].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.width)]})", q)
    ok("phone: no wide styles at all", not hub(ph).locator("#wideCss").count() and not inner(ph).locator("#wideCss").count())
    if hub(tb).locator("#deckLayer.show").count(): tb.go_back(); tb.wait_for_timeout(600)
    hf = lambda g: [f for f in g.frames if f.parent_frame == g.main_frame][-1]
    ok("tablet portrait: decks in one column, 28px edges", xs(hf(tb), "#tiles .tile") == [[28, 764]] * 3 and xs(hf(tb), ".sp-tile") == [[28, 764]]); tb.screenshot(path="/tmp/tablet.png")
    tb.set_viewport_size({"width": 1180, "height": 820}); tb.wait_for_timeout(500); t = xs(hf(tb), "#tiles .tile"); pl = xs(hf(tb), ".sp-tile")[0]
    ok(f"turned to landscape: 3 equal decks under the plan {t}", len({w for _, w in t}) <= 2 and max(w for _, w in t) - min(w for _, w in t) <= 1 and t[0][0] == pl[0] == 28 and abs(t[2][0] + t[2][1] - 1152) <= 1 and hf(tb).evaluate("document.querySelector('.sp-ch').getAttribute('viewBox').split(' ')[2]*1 === Math.round(document.querySelector('.sp-ch').clientWidth)"))
    tb.screenshot(path="/tmp/tablet-land.png"); C3, pc = device(1440, 900); login(pc); ready(pc); f = fr(pc); pc.screenshot(path="/tmp/pc.png")
    pc.evaluate("document.activeElement.blur()"); f.evaluate("openStudy('all',null)"); K = lambda *k: [(pc.keyboard.press(x), pc.wait_for_timeout(80)) for x in k]
    K("ArrowRight", "ArrowDown", "Space"); i = f.evaluate("pos"); ok(f"keys in the grid: arrows and flip ({i})", i == 10 and f.evaluate("document.querySelectorAll('#kgrid .flipped').length") == 1)
    K("Enter"); a1 = f.evaluate("layoutMode"); K("ArrowRight", "Space"); ok("keys on a card: opened, next, details", a1 == "card" and f.evaluate("pos") == 11 and f.evaluate("document.getElementById('explain').classList.contains('show')"))
    K("Escape"); pc.wait_for_timeout(400); ok("Esc goes back", f.evaluate("document.getElementById('homeScreen').classList.contains('active')"))
    f.evaluate("()=>{for(let i=0;i<4;i++){tagState[i]='known';srsReviewed[i]=srsAddDays(srsTodayStr(),-1);srsSched[i]={s:0,d:srsTodayStr()}}srsQueue=[0,1,2,3];saveTags();saveSrs();activeReview=true;srsFinished=false;examAnswered=false;examOpts=[];srsSession={id:'t',label:'t',total:4,seen:new Set(),kind:'review'};visible=[0,1,2,3];pos=0;layoutMode='card';hideAllScreens();document.getElementById('studyScreen').classList.add('active');render()}"); pc.wait_for_timeout(500)
    ex = f.evaluate("!!document.querySelector('.exam-opt')"); K("2"); a1 = f.evaluate("examAnswered"); K("Enter"); pc.wait_for_timeout(300); ok("review by keyboard: 2 answers, Enter goes on", ex and a1 and f.evaluate("pos") == 1 and not f.evaluate("examAnswered"))
    # About: main page, hub settings, each deck
    if hub(ph).locator("#deckLayer.show").count(): ph.go_back(); ph.wait_for_timeout(600)
    V = ph.evaluate("ABOUT.version"); hub(ph).locator(".kh-gear").click(); ph.wait_for_timeout(300); a1 = V in hub(ph).locator(".ab").inner_text() and hub(ph).locator(".ab").count() == 1
    hub(ph).locator(".ab button").click(); ph.wait_for_timeout(300); ok("hub settings: version, What's new with the site's notes", a1 and "log in, study" in hub(ph).locator("#abSheet").inner_text()); ph.screenshot(path="/tmp/ab-hub.png")
    hub(ph).locator("#abSheet .kh-done").click(); hub(ph).locator("#khSheet .kh-done[data-kh=close]").last.click(); r = []
    for k in ("n3", "n4", "n5"):
        hub(ph).locator(".tile." + k).click(); inner(ph).locator("#syncLine").wait_for(); ph.wait_for_timeout(700); inner(ph).locator('[aria-label="Study settings"]:visible').first.click(); ph.wait_for_timeout(300)
        r += [not inner(ph).locator("#homeScreen .foot").count(), inner(ph).locator("#abRef").count() == 1, inner(ph).locator("#goalSheetBg .goal-sheet").evaluate("e=>e.lastElementChild.previousElementSibling.id") == "abDeck"]
        inner(ph).locator("#abRef").scroll_into_view_if_needed(); ph.screenshot(path="/tmp/ab-deck.png"); inner(ph).locator("#abRef").click(); r.append(inner(ph).locator("#refScreen.active").count() == 1); ph.go_back(); ph.wait_for_timeout(600)
    F = [f for f in ph.frames if f.parent_frame == ph.main_frame][-1]
    F.evaluate("()=>{window.alert=m=>window.msg=m;FileSystemHandle.prototype.queryPermission=FileSystemHandle.prototype.requestPermission=async()=>'granted';window.showDirectoryPicker=async()=>(await navigator.storage.getDirectory()).getDirectoryHandle(window.choose,{create:true})}")
    f2 = []
    for n in ("N4", "N3"):
        F.evaluate("n=>{window.choose=n}", n); hub(ph).locator(".kh-gear").click(); hub(ph).locator("#khDirName").click(); ph.wait_for_timeout(400); f2.append(hub(ph).locator("#khDirName").inner_text() == n)
        if n == "N3": ph.screenshot(path="/tmp/ab-folder.png")
        hub(ph).locator("#khSetExport").click(); ph.wait_for_timeout(600); f2.append(F.evaluate("window.msg||''").startswith("Saved\n" + n + "/"))
    ok(f"hub settings: backup folder can be changed {f2}", all(f2))
    ok(f"decks: References in the settings only {r}", all(r)); hub(ph).locator("#toMenu").click(); ph.wait_for_timeout(700)
    ph.click("#gear"); ph.wait_for_timeout(200); ph.screenshot(path="/tmp/ab-menu.png"); a1 = V == ph.inner_text("#abV"); ph.click("#abN"); ph.wait_for_timeout(200); ph.screenshot(path="/tmp/ab-news.png"); a1 = a1 and ph.is_visible("#news") and not ph.is_visible("#set")
    ph.click("#newsOk"); a1 = a1 and ph.is_visible("#set"); ph.click("#setClose"); ok("main page settings: About and back", a1 and not ph.is_visible("#set") and not ph.is_visible("#shade"))
    ok("no page errors " + str(errs[:3]), not errs)
print("FAILED:" if FAIL else "ALL OK", FAIL or "")
if "--screenshots" in sys.argv and not FAIL:
    from PIL import Image
    for a, z in (("login", "login"), ("menu", "main-page"), ("hub", "kanji-hub"), ("vocab", "vocab-hub"), ("phone", "n5-kanji"), ("tablet-land", "tablet-landscape"), ("tablet", "tablet-portrait"), ("pc", "pc-deck-home")):
        Image.open(f"/tmp/{a}.png").convert("RGB").save(SITE / "docs/screenshots" / (z + ".jpg"), quality=78)
