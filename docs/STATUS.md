# Status

Site: https://efraimjohn.github.io/Japanese-Study-Hub-Online/ (live since 2026-12-23). Read this file and `README.md` first.

## Change log

| Date | What | Note |
|---|---|---|
| 2026-12-23 | Import | A backup of the offline kanji hub (or of this site) can be imported from the hub's settings or the sync sheet: replace everything or combine. Before, the Import button did nothing |
| 2026-12-23 | Installable app | Logo A, the green 字 (owner's pick). "Install app" line on the main page + login page. The newest open window takes over, the older one stops |
| 2026-12-23 | Live | Owner made the login, turned sign-ups off, uploaded the hub file. Sync between phone and tablet works, also after studying offline (owner's report) |
| 2026-12-23 | Connected to Supabase | Seoul region; security rules tested on the real database |
| 2026-12-23 | First version | Login, logout, sync, offline; kanji hub main page with the N5 deck. Tested with a stand-in for Supabase, not yet with the real one |

## To do

- Owner: use N5 online for about a week (offline days, both devices), then decide on more decks. Agreed idea: one hub at a time, the offline repo stays the main source.
- Menu page for all four hubs (kanji, vocab, grammar, reading): option A picked (2026-12-23), not built yet; build it when the second hub goes online. Plan: one repo, one Supabase project, one address per hub (`/kanji`, `/vocab`, …), each hub keeps its own look.

## Known limits

- Supabase pauses a free project after about a week of low activity and the free plan has no backups. The site keeps working from the browser; resume the project on supabase.com.
- An import keeps a copy of the old progress in that browser (`sync_before_import`), but there is no undo button yet.
