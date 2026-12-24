<!--
README design rules (keep across chats/AIs), same pattern as the offline Japanese-Study-Hubs repo:
- Order broad → specific: what it is, screenshots, quick start, hubs, how sync works, credits, repo layout. Maintainer notes live in CONTRIBUTING.md, AI rules in AGENTS.md.
- Adding a hub or deck = add its table row and screenshot.
- Screenshots: docs/screenshots/<name>.jpg, phone 390x844 @2x, tablet 820x1180 and 1180x820, retake with tools/test_site.py --screenshots. Never show study content (this repo is public).
- No badges/license: personal repo. CHANGELOG.md = release notes shown on the site; docs/STATUS.md = technical log.
-->

# Japanese Study Hub Online

A phone-first Japanese study hubs as a website: log in, study, and your progress follows you from phone to tablet. Works offline after the first visit.

<p align="center">
<img src="docs/screenshots/login.jpg" width="150">
<img src="docs/screenshots/main-page.jpg" width="150">
<img src="docs/screenshots/kanji-hub.jpg" width="150">
<img src="docs/screenshots/vocab-hub.jpg" width="150">
<img src="docs/screenshots/n5-kanji.jpg" width="150">
<img src="docs/screenshots/tablet-portrait.jpg" width="225">
<img src="docs/screenshots/tablet-landscape.jpg" width="467">
</p>

> This repo is public, the study content isn't. It holds only the page around the hubs: login, sync and offline support. The decks and all progress sit in a private database that only the logged-in owner can read.

## Quick start

1. **Open the site** in your phone's browser: `https://efraimjohn.github.io/Japanese-Study-Hub-Online/`. Tap **Install app** to get it as an app with its own icon.
2. **Log in.** The first login on a device needs internet: it downloads the hub and your progress into the browser.
3. **Study.** Every change saves in the browser first and is sent a few seconds later. With no internet it stays in the browser and syncs by itself once you're back online.
4. **Check the sync line** at the top of the page. Tap it for **Sync now**, **Save a backup file** and **Log out**.

> Logging out removes the hub and your progress from that browser, after sending what's left. If something can't be sent, it asks first.

## Hubs

| Hub | Decks online | Status |
|---|---|---|
| Kanji | N5 (103), N4 (182), N3 (344) + study plan | Live |
| Vocabulary | N5 (627), N4 (630), N3 (1,598) + study plan | Live |
| Grammar | none yet | Stand-in tile |
| Reading | none yet | Stand-in tile |

## How sync works

| Situation | What happens |
|---|---|
| Studied on two devices, both offline | Both sets of reviews are kept |
| Same card changed on both | The newer review or star wins; a miss on either device still counts |
| The deck moved a date by itself | Never beats a real review |
| New or emptied device | Gets the saved progress; never wipes it |
| Database paused or down | Studying goes on in the browser and syncs later |

## Credits

Personal study project, not for redistribution. Each hub has its own References page with the exact sources, visible after login.

- **Supabase** ([supabase.com](https://supabase.com)): login, database and private file storage.
- **GitHub Pages**: hosting.

## Repo layout

| Path | What's there |
|---|---|
| [`index.html`](index.html), [`sw.js`](sw.js) | The site and its offline support. In the root because GitHub Pages serves it from there |
| [`app/`](app/) | Code the site loads: [`merge.js`](app/merge.js) (the sync rules), [`wide.js`](app/wide.js) (tablet and PC layouts, keyboard) and [`config.js`](app/config.js) (project URL + publishable key, both public by design), the app manifest and icons |
| [`docs/`](docs/) | [Project rules](docs/PROJECT_INSTRUCTIONS.md), [status and to-do](docs/STATUS.md), screenshots |
| [`src/`](src/) | Database setup and the script that prepares the private hub file, see [`src/README.md`](src/README.md) |
| [`tools/`](tools/) | Tests (`test_merge.mjs`, `test_site.py`) |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to change the site safely (workflow, checks) |
| [`AGENTS.md`](AGENTS.md) | Entry point for AI assistants (Claude, Grok, …) |
