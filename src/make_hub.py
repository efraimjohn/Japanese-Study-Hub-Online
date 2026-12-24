"""Online hub files (kanji, vocab: N5, N4, N3 + study plan) for the sync site.
  python3 src/make_hub.py KANJI-HUB.html OUT.html      which hub it is comes from the file
  python3 src/make_hub.py VOCAB-HUB.html OUT.html --ids    also writes the card order to app/vocab-ids.js (after cards were added at the end)
Source: app/kanji-hub.html or app/vocab-hub.html of the private repo (only read, never changed). The result is private: never commit it to the public repo.
The decks are unchanged. Differences: no weekly backup prompt (the sync sheet has "Save a backup file"), back button goes through the page around it.
VERSION: raise it together with "ver" in index.html (HUB) when devices must get a new file; the site then asks for the upload once."""
import re, sys, json, pathlib
VERSION = {"kanji": 2, "vocab": 1}
APP = pathlib.Path(__file__).resolve().parents[1] / "app"
h = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
hub = "vocab" if 'localStorage.getItem("vocabhub_backup_week")' in h else "kanji"
def sub(old, new, n=1):
    global h
    assert h.count(old) == n, (h.count(old), old); h = h.replace(old, new)
sub(f'if (localStorage.getItem("{hub}hub_backup_week") !== khWeekKey()) khShowWeekPrompt();', "/* sync site: no weekly prompt */")
# the hub runs in a frame here, so the phone's back button has to go through the page around it
sub('history.pushState({ deck: k }, "")', 'parent.history.pushState({ deck: k }, "")')
sub("try { history.back(); }", "try { parent.history.back(); }")
sub('window.addEventListener("popstate", () => {', "parent.onpopstate = (() => {")
# card ids and their order must match the site's list, or review dates would land on the wrong card
def ids(k):
    a = h.index(f'id="src-{k}">'); d = h[a:h.index("</script>", a)]; i = re.search(r"const DECK ?= ?\[", d).start()
    return re.findall(r'(?:\[|\},? ?)\{"id":"([^"]+)"|\{id:"([^"]+)"', d[i:d.index("\n", i)])
have = {k: [x or y for x, y in ids(k)] for k in ("n5", "n4", "n3")}
if hub == "kanji":
    m = (APP / "merge.js").read_text(encoding="utf-8"); n4 = re.search(r"N4_IDS = \[([\d,]+)\]", m).group(1).split(",")
    want = {"n5": [f"n5-{i+1}" for i in range(103)], "n4": ["k-" + x for x in n4], "n3": [f"n3-{i+1}" for i in range(344)]}
else:
    f, pad = APP / "vocab-ids.js", {"n5": 3, "n4": 0, "n3": 4}
    long = lambda k, x: x if isinstance(x, str) else f"{k}-{x:0{pad[k]}d}"      # a number is short for "n4-12"; other ids are written out
    short = lambda k, x: next((int(m[1]) for m in [re.fullmatch(k + r"-(\d+)", x)] if m and long(k, int(m[1])) == x), x)
    read = lambda: {k: [long(k, x) for x in json.loads(re.search(rf"{k}: (\[.*?\])", f.read_text()).group(1))] for k in pad}
    if "--ids" in sys.argv:
        old = read() if f.exists() else {k: [] for k in pad}
        for k in pad: assert have[k][:len(old[k])] == old[k], f"{k}: cards were moved or removed, only adding at the end is safe"
        f.write_text("/* Order of the vocabulary cards (numbers of the card ids), made by src/make_hub.py --ids. Review dates are saved by place: only ever add at the end. */\nwindow.VOCAB_IDS = {\n" + ",\n".join(f"  {k}: " + json.dumps([short(k, x) for x in have[k]], separators=(",", ":")) for k in pad) + "\n};\n")
    want = read()
for k in want: assert have[k] == want[k] and len(set(have[k])) == len(have[k]), f"{k}: card ids or order changed ({len(have[k])} vs {len(want[k])}): update the list in app/ first"
h = h.replace("</head>", f"<!-- study-hub-file {hub} {VERSION[hub]} -->\n</head>", 1)   # the first one is the hub page's own
b = h.encode(); assert len(b) < 5242880, "too big for the storage (5 MB a file, see src/setup.sql)"
pathlib.Path(sys.argv[2]).write_bytes(b); print(hub, VERSION[hub], round(len(b) / 1e6, 2), "MB, cards:", {k: len(v) for k, v in have.items()})
