"""Kanji hub with only the N5 deck, for the sync site. Usage: python3 src/make_hub.py KANJI-HUB.html OUT.html
Source: app/kanji-hub.html of the private repo (only read, never changed). The result is private (Kanji Study content): never commit it to the public repo.
The N5 deck itself is unchanged. The hub page loses N3 + N4, the study plan (it is about N3, so it switches itself off without it)
and the weekly backup prompt (the sync sheet has "Save a backup file")."""
import re, sys, pathlib
h = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
def sub(old, new, n=1):
    global h
    assert h.count(old) == n, (h.count(old), old); h = h.replace(old, new)
for k in ("n4", "n3"):
    h, n = re.subn(rf'<script type="text/plain" id="src-{k}">.*?</script>\n?', "", h, flags=re.S); assert n == 1
    h, n = re.subn(rf'  \{{ key: "{k}", name: .*\n', "", h); assert n == 1
sub("`${DECKS.filter(d => !d.empty).length} decks · ", "`1 deck · ")
sub('if (localStorage.getItem("kanjihub_backup_week") !== khWeekKey()) khShowWeekPrompt();', "/* sync site: no weekly prompt */")
# the hub runs in a frame here, so the phone's back button has to go through the page around it
sub('history.pushState({ deck: k }, "")', 'parent.history.pushState({ deck: k }, "")')
sub("try { history.back(); }", "try { parent.history.back(); }")
sub('window.addEventListener("popstate", () => {', "parent.onpopstate = (() => {")
ids = re.findall(r'"?id"?:\s*"(n5-\d+)"', h)
assert ids == [f"n5-{i+1}" for i in range(103)], "card ids or order changed: check merge.js"
assert "n4kanji_tags_v1" not in h and "n3kanji_tags_v1" not in h
pathlib.Path(sys.argv[2]).write_text(h, encoding="utf-8"); print(len(h), "chars,", len(ids), "cards")
