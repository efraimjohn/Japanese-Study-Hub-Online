# Status

Site: https://efraimjohn.github.io/Japanese-Study-Hub-Online/ (live since 2026-12-23). Read this file and `README.md` first.

## Change log

| Date | What | Note |
|---|---|---|
| 2026-12-25 | Sync sheet and settings apart | Sync line (main page, hub, deck) = status + Sync now. Gear on the main page = backup, import, About, Log out. `?v=14` |
| 2026-12-25 | Upload: no more silent failures | Choosing the vocab file "did nothing" on the phone 4 times, then worked. Cause: Android closed the page while the file browser was open ("Unable to complete previous operation due to low memory"). The page now says so, and also when no file arrives; errors stand in their own red box with the time; no file type filter. Title "JLPT Study Hub", Log out below About (owner). `?v=13` |
| 2026-12-25 | Vocabulary hub | N5, N4, N3 words + study plan, same sync rules as kanji (`app/merge.js`), card order in `app/vocab-ids.js`; import takes vocab backups; two tiles side by side from 1000px; wide layouts fitted to words; lighter syncing. `?v=12`. Hub file uploaded by the owner; vocab backup imported, works (owner). Kanji needs no new file |
| 2026-12-24 | Backup folder | Row in the kanji hub's Settings, same as offline (`src/backup-folder.js`). No new hub file needed; `?v=11` |
| 2026-12-24 | About | Version + What's new (main page settings and hub Settings), References in each deck's settings. New `CHANGELOG.md`, `app/about.js`. No new hub file needed; `?v=10` |
| 2026-12-23 | Wide layouts: online only | Owner tried them on the tablet and likes them, landscape most. The offline hubs stay without them (rule in PROJECT_INSTRUCTIONS.md) |
| 2026-12-23 | Tablet and PC layouts | New `app/wide.js`: full-width rows, 3 decks across in landscape, bigger kanji, review fills the screen, all other screens on the same edges; keyboard on PC (1-4, Enter, Space, arrows, Esc) and double-click opens a card. Off on phones. Menu page: "Coming later" is a row of three. No new hub file needed |
| 2026-12-23 | Upload fix | Uploading a new hub file seemed to do nothing: the storage kept returning the old copy of an overwritten file. Now each version has its own file name in the storage, the uploading device uses the file directly, and every failure says why |
| 2026-12-23 | N4 + N3 kanji, study plan | All three decks sync with the same rules, one deck at a time. Import takes every deck in the backup. Owner's own N5 import worked. The hub file is version 2: uploaded once more, other devices fetch it by themselves |
| 2026-12-23 | Menu restyled | Same font, sizes, tiles, pill and bar as the kanji hub's home; empty hubs in one small "Coming later" box (option B) |
| 2026-12-23 | New app icon | 日本 (Nihon) on green, replaces 字; also the logo on the menu page |
| 2026-12-23 | Menu page | "Study Hub" with the four hubs (option A). Only kanji opens (`#kanji`); vocab, grammar and reading are stand-ins ("Coming later"). Back arrow from the kanji hub to the menu |
| 2026-12-23 | Import | A backup of the offline kanji hub (or of this site) can be imported from the hub's settings or the sync sheet: replace everything or combine. Before, the Import button did nothing |
| 2026-12-23 | Installable app | Logo A, the green 字 (owner's pick). "Install app" line on the main page + login page. The newest open window takes over, the older one stops |
| 2026-12-23 | Live | Owner made the login, turned sign-ups off, uploaded the hub file. Sync between phone and tablet works, also after studying offline (owner's report) |
| 2026-12-23 | Connected to Supabase | Seoul region; security rules tested on the real database |
| 2026-12-23 | First version | Login, logout, sync, offline; kanji hub main page with the N5 deck. Tested with a stand-in for Supabase, not yet with the real one |

## To do

- Idea, not agreed: reword "Today 25" in the study plan (it is the daily limit, the bar above it shows only what is planned).
- Grammar and reading hubs: stand-in tiles for now (owner, 2026-12-25: later). Each needs its own sync rules; one hub at a time.

## Known limits

- Difference from the offline hubs: the tablet and PC layouts and the PC keyboard shortcuts are only here.
- Supabase pauses a free project after about a week of low activity and the free plan has no backups. The site keeps working from the browser; resume the project on supabase.com.
- An import keeps a copy of the old progress in that browser (`sync_before_import`), but there is no undo button yet.
