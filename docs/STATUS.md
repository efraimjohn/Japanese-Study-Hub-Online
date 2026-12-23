# Status

Site: https://efraimjohn.github.io/Japanese-Study-Hub-Online/ (not switched on yet). Read this file and `README.md` first.

## Change log

| Date | What | Note |
|---|---|---|
| 2026-12-23 | First version | Login, logout, sync, offline; kanji hub main page with the N5 deck. Tested with a stand-in for Supabase, not yet with the real one |

## To do

Owner:

1. Supabase: account + project (Singapore region).
2. SQL Editor: run `src/setup.sql`.
3. Authentication → Users → Add user, auto-confirm.
4. Authentication → Sign In / Providers: turn off new sign-ups.
5. Send the project URL + publishable key (never the secret key or password).
6. GitHub: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

Then:

- Fill in `app/config.js`.
- First login: upload `kanji-hub-online.html` once.
- The 5 checks on phone + tablet: same login on both; 5 reviews + 1 star travel; both offline, no review lost; opens without internet; nothing visible without login.

## Known limits

- Supabase pauses a free project after about a week of low activity and the free plan has no backups. The site keeps working from the browser; resume the project on supabase.com.
- Restoring an older copy is not built: the site starts empty. Needed before real progress is brought in.
