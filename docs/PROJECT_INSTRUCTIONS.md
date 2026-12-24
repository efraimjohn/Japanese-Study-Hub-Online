# Project instructions — Japanese Study Hub Online

Read this at the start of every chat. When a decision or rule changes, update this file in the same commit, then push.

## Rules

- Purpose: the study hubs as a live website with log in, log out and sync between devices. Simplest working version first, no extras.
- Free services only: GitHub Pages (site) and Supabase free plan (login, database, storage).
- This repo is public: only the page around the hubs. Hub files, decks and progress stay in private Supabase storage. Only the project URL and the publishable key may be here.
- Separate from the offline `Japanese-Study-Hubs` repo: none of this project's files, data or notes go there.
- Offline first: every change saves in the browser first, then syncs by itself when online. "Sync now" is there too.
- Main page = the menu. The kanji and vocab hubs have all decks (N5, N4, N3) and their own study plan, same as offline (vocab: owner, 2026-12-25; grammar and reading later).
- Sync status = one line at the top of the menu, each hub's page and the deck home, icon + word, never colour alone.
- Merging: item by item, newest wins; a real review or star beats a date the deck moved by itself; logs keep both devices' entries. Details in the comment at the top of `app/merge.js`.
- After new data arrives the hub reloads, only on the main page or a deck's home, never in the middle of a review.
- One database row per device; a device writes only its own.
- Each user can read and write only their own rows and files. New sign-ups are off.
- File name: `kanji-hub-online.html` (not `kanji-hub.html`, that is the offline original); same for `vocab-hub-online.html`.
- Follow the offline repo's structure, README pattern and look.
- More decks or hubs only with the owner's go-ahead.
- App logo: white 日本 (Nihon) on the hub green, `app/icons/`, flat like the hubs' own logos (2026-12-23; the red sun, navy and hanko versions were turned down as not our design). App name "Study Hub". "Install app" shows only while the browser can install it.
- Import: always ask "combine" or "replace" and show the known cards per deck, in the backup and here. Replace only touches decks that are in the backup and counts for all devices. The study plan comes along; its daily shares are worked out again.
- Card order: review dates are saved by place in the deck. When a deck in the offline hub gets or loses cards, update `app/merge.js` (ids, count) before making a new hub file; `src/make_hub.py` stops if they differ.
- N3 deck changes reach the N3 plan (owner, 2026-12-24). The offline `Japanese-Study-Hubs` repo is the source of truth for the decks, so change them there first. Any N3 change that affects the plan (totals, pace, dates, schedule, mocks) must also update `app/n3-plan.html` in that repo and the plan's artifact, in the same piece of work: follow "N3 deck change → N3 plan change" in its `docs/PROJECT_INSTRUCTIONS.md` and run its `tools/check_n3_plan.py`. If this online version ever becomes the source of truth, the same rule applies from here (`--kanji-hub FILE` checks an online hub file). The plan itself stays out of this public repo.
- New hub file for all devices: raise that hub's VERSION in `src/make_hub.py` and its `ver` in `HUB` (`index.html`).
- Vocab card order lives in `app/vocab-ids.js` (ids only, no words). Words added at the end of a deck: `src/make_hub.py --ids`, and the new total in `HUB`. A hub file may not be over 5 MB (storage limit in `src/setup.sql`); vocab is 4.6 MB.
- Syncing first asks only which device wrote when, then downloads just the changed rows. With a lot of progress it sends every 15 s instead of 3 s, and at once when the app is left.
- Menu page (owner's picks, 2026-12-23): copies the kanji hub's home exactly (font Zen Kaku Gothic New, 18px title, 18.4px names, cream tiles, green pill and dashed bar). Online hubs get a full tile; empty ones sit in one small "Coming later" box. Compare any new page side by side with the kanji home before showing it.
- Tablet and PC (owner's pick 2026-12-23, after two design audits plus Gemini and ChatGPT): same screens and order as the phone, every section a full-width row, equal tiles inside a row, the study plan alone on its row, decks 3 across in landscape and one column in portrait. No split grid/card view, no uneven columns. No side menu for now; look at it again for PC once a second hub is online. All of it lives in `app/wide.js` (rules at its top) and is added by the page, so the hub file and the phone layout stay as they are.
- Offline → online (owner, 2026-12-24): the offline hubs are the real version. Every update to a hub that is online (now: kanji, vocab) comes here in the same piece of work, with a line in `CHANGELOG.md`. Card or deck changes need a new hub file: make it, send it to the owner to upload, and say so until it is done.
- Online → offline: when a design or feature changes here, ask the owner whether he wants it in the offline version too. Never copy it by itself. Already decided: tablet/PC layouts, sync and import stay online only.
- About (owner, 2026-12-24): version + What's new in the main page's settings and the hub's Settings; References in each deck's settings. Nothing on the home page, nothing opens by itself. Notes: `CHANGELOG.md`, then `python3 tools/changelog.py`. `src/about-core.js` and `src/backup-folder.js` (backup folder row in the hub's Settings) are copies from the offline repo's `tools/`: change them there first.
- Raise the `?v=` of `vocab-ids.js`, `merge.js`, `wide.js` and `about.js` and `n5-shell-N` in `sw.js` together with every change.
- The layout that adapts to the screen (tablet and PC, `app/wide.js`) exists only in this online version. The offline hubs don't have it and don't need it: the owner uses them on the phone and the tablet separately, each already fits its screen (owner's decision, 2026-12-23). Don't port it or offer to.
- Main page title: "JLPT Study Hub"; the installed app stays "Study Hub" (owner, 2026-12-25). In the settings, Log out is the last item, right above Close.
- Never let a step fail silently: every failure says what happened, in its own box. The phone can close the page while a file browser is open.
- The sync line opens status + "Sync now" only. Backup, import, About and Log out are in the main page's settings (gear); each hub's own settings have export and import too (owner, 2026-12-25).
