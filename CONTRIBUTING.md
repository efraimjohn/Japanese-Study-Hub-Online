# Contributing

How to change the site without losing anything. This is for me and for the AIs that edit this repo (see [`AGENTS.md`](AGENTS.md)). The binding rules are in [`docs/PROJECT_INSTRUCTIONS.md`](docs/PROJECT_INSTRUCTIONS.md); this file is the step-by-step.

## Workflow

1. **Pull first.** Every change starts from the latest `main`. Pushing to `main` updates the live site.
2. **Mock UI changes first.** Show 2–4 options at real phone/tablet size and wait for a pick.
3. **Edit** `index.html`, `sw.js` or `app/`. Changed which files the site needs? Update the list in `sw.js`. With every change raise its version, and the `?v=` of `merge.js`, `wide.js` and `about.js` in `sw.js` and `index.html` with it.
   Add a line to `CHANGELOG.md` and run `python3 tools/changelog.py` (it writes `app/about.js`).
4. **Check:**

   ```bash
   node tools/test_merge.mjs               # sync rules, simulated devices
   python3 tools/test_site.py KANJI.html VOCAB.html     # the whole site in two browsers, with a stand-in for Supabase
   ```

5. **Look at what you're committing.** `git status` must show no hub file, backup or key other than the publishable one.
6. **Commit and push**, updating [`docs/STATUS.md`](docs/STATUS.md) in the same commit. If a rule changed, update `docs/PROJECT_INSTRUCTIONS.md` too.

## Changing the hub itself

Decks are edited in the offline repo, never here. Then build the private file and upload it to the site's storage:

```bash
python3 src/make_hub.py path/to/kanji-hub.html ../kanji-hub-online.html
python3 src/make_hub.py path/to/vocab-hub.html ../vocab-hub-online.html   # words added at the end of a deck: add --ids
```

Changed an N3 deck? The N3 plan in the offline repo must match: see the N3 plan rule in `docs/PROJECT_INSTRUCTIONS.md`.

## Screenshots

`python3 tools/test_site.py KANJI.html VOCAB.html --screenshots` retakes the README pictures. They must not show study content.
