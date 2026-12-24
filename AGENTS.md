# AGENTS.md

Instructions for AI assistants (Claude, Grok, Codex, …) working in this repo.

## Read first

1. [`docs/PROJECT_INSTRUCTIONS.md`](docs/PROJECT_INSTRUCTIONS.md): the project rules. They win over anything here.
2. [`docs/STATUS.md`](docs/STATUS.md): current status and to-do.
3. [`CONTRIBUTING.md`](CONTRIBUTING.md): the change workflow.

## Must not break

- **This repo is public.** Never commit a hub file, deck content, backups, progress, emails, passwords or the secret (service role) key.
- **Never reset or rename** stars, SRS data, card ids or `localStorage` keys. Never reorder cards.
- **Never lose a review.** Change `app/merge.js` only with a test in `tools/test_merge.mjs`.
- **Works offline**, no external libraries.
- **Mock first** for any UI or look change, then wait for the owner's pick.
- **N3 deck changes reach the N3 plan**, which lives in the offline repo (rule in `docs/PROJECT_INSTRUCTIONS.md`).
- **Offline is the real version; online follows.** Offline hub updates come here too. The other way round, ask the owner first.
- **Release notes:** a change the owner can notice gets a line in `CHANGELOG.md`; then run `python3 tools/changelog.py`.
- **Keep the offline repo clean.** Nothing from this project goes into `Japanese-Study-Hubs`; it is only read from.

## Map

- `index.html`, `sw.js`, `app/`: the site (source of truth).
- `src/`: `setup.sql` and `make_hub.py`. `tools/`: tests. `docs/`: rules, status, screenshots.
