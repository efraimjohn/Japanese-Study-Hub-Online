# What's new

The one source for the release notes on the site (Settings > About, on the main page and in the kanji hub).

- Newest date first; the newest date is the version (2026-12-24 shows as 2026.12.24). A second update on the same day is `### 2026-12-24.2`.
- Plain words, one short line each, what the owner will notice. Public repo: no study content. Technical notes stay in `docs/STATUS.md`.
- After editing: `python3 tools/changelog.py` writes `app/about.js`. Raise the `?v=` numbers too (see `CONTRIBUTING.md`).

## site

### 2026-12-25.3
- Tapping the sync line shows only the sync status and Sync now
- Backup, import, About and Log out are in the main page's settings, the gear

### 2026-12-25.2
- If choosing a hub file goes wrong, the page now says what happened
- The main page is called JLPT Study Hub
- Log out moved to the bottom of the settings

### 2026-12-25
- Vocabulary is online: N5, N4 and N3 words with their own study plan, synced like the kanji
- Import works for backups of the vocabulary hub too
- The two hubs sit side by side on a tablet in landscape and on PC
- Syncing uses less mobile data

### 2026-12-24.2
- The kanji hub's Settings show the backup folder; tap it to choose another one
- The "Saved" message says which folder the backup went to
- If the backup folder is gone, the next export asks for a new one

### 2026-12-24
- Settings has an About section with the version and what's new
- References moved to About in each deck's settings

### 2026-12-23
- First version: log in, study, and your progress follows you between devices, also after studying offline
- N5, N4 and N3 kanji with the study plan
- Main page with all the hubs, and a new app icon
- Install it as an app
- Import a backup from the offline hub
- Layouts for tablet and PC, with keyboard shortcuts on PC
