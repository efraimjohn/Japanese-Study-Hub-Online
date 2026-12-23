"""Online kanji hub (N5, N4, N3 + study plan) for the sync site. Usage: python3 src/make_hub.py KANJI-HUB.html OUT.html
Source: app/kanji-hub.html of the private repo (only read, never changed). The result is private (Kanji Study content): never commit it to the public repo.
The decks are unchanged. Differences: no weekly backup prompt (the sync sheet has "Save a backup file"), back button goes through the page around it.
VERSION: raise it together with HUB_FILE in index.html when devices must get a new file; the site then asks for the upload once."""
import re, sys, pathlib
VERSION = 2
h = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
def sub(old, new, n=1):
    global h
    assert h.count(old) == n, (h.count(old), old); h = h.replace(old, new)
sub('if (localStorage.getItem("kanjihub_backup_week") !== khWeekKey()) khShowWeekPrompt();', "/* sync site: no weekly prompt */")
# the hub runs in a frame here, so the phone's back button has to go through the page around it
sub('history.pushState({ deck: k }, "")', 'parent.history.pushState({ deck: k }, "")')
sub("try { history.back(); }", "try { parent.history.back(); }")
sub('window.addEventListener("popstate", () => {', "parent.onpopstate = (() => {")
# card ids and their order must match app/merge.js, or review dates would land on the wrong card
src = {k: re.search(rf'<script type="text/plain" id="src-{k}">(.*?)</script>', h, re.S).group(1) for k in ("n5", "n4", "n3")}
m = (pathlib.Path(__file__).resolve().parents[1] / "app/merge.js").read_text(encoding="utf-8")
n4 = ["k-" + x for x in re.search(r"N4_IDS = \[([\d,]+)\]", m).group(1).split(",")]
for k, want, pat in (("n5", [f"n5-{i+1}" for i in range(103)], r"n5-\d+"), ("n3", [f"n3-{i+1}" for i in range(344)], r"n3-\d+"), ("n4", n4, r"k-\d+")):
    line = re.search(r"const DECK = (\[.*)", src[k]).group(1); ids = re.findall(rf'"?\bid"?:\s*"({pat})"', line)
    assert ids == want, f"{k}: card ids or order changed ({len(ids)} vs {len(want)}): update app/merge.js first"
h = h.replace("</head>", f"<!-- study-hub-file kanji {VERSION} -->\n</head>", 1)   # the first one is the hub page's own
pathlib.Path(sys.argv[2]).write_text(h, encoding="utf-8"); print(round(len(h.encode()) / 1e6, 2), "MB, cards:", len(n4) + 103 + 344)
