"""CHANGELOG.md + src/about-core.js + src/backup-folder.js + src/about-site.js -> app/about.js (never edit that one by hand).
  python3 tools/changelog.py [--check]
src/about-core.js and src/backup-folder.js are copies of tools/about.js and tools/backup-folder.js in the offline repo: change them there first."""
import re, sys, json, datetime, pathlib
R = pathlib.Path(__file__).resolve().parents[1]; notes = []
for n, l in enumerate((R/"CHANGELOG.md").read_text("utf8").split("## site\n")[1].splitlines(), 1):
    if l.startswith("### "):
        v = l[4:].strip(); assert re.fullmatch(r"\d{4}-\d\d-\d\d(\.\d+)?", v), v; datetime.date.fromisoformat(v[:10]); notes.append([v, []])
    elif l.startswith("- "): notes[-1][1].append(l[2:].strip())
ks = [(v[:10], int(v[11:] or 1)) for v, _ in notes]
assert ks == sorted(set(ks), reverse=True) and all(t for _, t in notes), "dates must be newest first, each with notes"
core = (R/"src/about-core.js").read_text("utf8").strip(); fold = (R/"src/backup-folder.js").read_text("utf8").strip(); site = (R/"src/about-site.js").read_text("utf8")
out = "/* Made by tools/changelog.py from CHANGELOG.md, src/about-core.js, src/backup-folder.js and src/about-site.js. Don't edit here. */\nwindow.ABOUT = {\nnotes: " + json.dumps(notes, ensure_ascii=False, indent=1) + ",\ncore: " + core[core.index("(function"):].strip()[1:-1] + ",\nfolder: " + fold[fold.index("(function"):].strip()[1:-1] + "\n};\n" + site
f = R/"app/about.js"; same = f.exists() and f.read_text("utf8") == out
if "--check" not in sys.argv: f.write_text(out, "utf8")
print("about.js", notes[0][0], "same" if same else "OUT OF DATE" if "--check" in sys.argv else "updated"); sys.exit("--check" in sys.argv and not same)
